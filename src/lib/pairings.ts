// Spotting a messy pairing state so setup can offer "Start over" instead of looping. A test PC
// ended up with two iPhone bonds (an "Old iPhone" left from before and a new "My iPhone"), and
// once with a bond the phone had forgotten. These are pure decisions over the device list tug
// already has (each entry's `kind` comes from the Rust device_kind::classify), so they're
// unit-tested without a phone. We don't guess: a problem is only reported on clear evidence.

import type { DeviceStatus, DiscoveredDevice, PairingRequest } from "../types/protocol";

/** What's wrong with the current pairing, if anything. */
export type PairingProblem = "duplicates" | "remembered-missing" | null;

/** The discovered devices split into what setup should offer. */
export interface DeviceLists {
  /** iPhones to offer with a primary Pair/Use action, likeliest first. */
  phones: DiscoveredDevice[];
  /** Unknown devices (which could be a nameless just-connected iPhone): a quiet fallback list. */
  others: DiscoveredDevice[];
  /** How many accessories (keyboards, headphones) were hidden entirely. */
  hiddenAccessories: number;
}

/**
 * Split the discovered Bluetooth devices into what the setup step should show. A phone is offered
 * up front whenever Windows classifies it as one (named "… iPhone", or by LE Appearance / Classic
 * Class of Device) — it does NOT have to be connected to this PC first, which was the old LightBlue
 * assumption that left the wizard's list empty.
 *
 * Both transports are considered: a freshly-forgotten iPhone sitting on Settings › Bluetooth is
 * only discoverable over Classic (its LE adverts are anonymous and nameless), so Classic phones
 * must be offered too. When one phone shows on both transports, the LE entry wins and the Classic
 * duplicate is dropped, so the user sees one row. Pure, so the split is unit-tested without a phone.
 */
export function setupDeviceLists(discovered: DiscoveredDevice[]): DeviceLists {
  // Connected first, then by name, so a phone actively linked to the PC sits at the top.
  const order = (a: DiscoveredDevice, b: DiscoveredDevice) =>
    Number(b.connected) - Number(a.connected) || a.name.localeCompare(b.name);

  // One row per phone. An iPhone shows up on both transports with the same name; an unpaired
  // iPhone only accepts pairing over Classic (LE pairing fails with status 19 on the test iPhone,
  // and the LE bond then comes along via cross-transport keys). So when both are seen, the
  // Classic row wins unless the LE side is already paired or connected (the LightBlue path).
  const classicNames = new Set(
    discovered
      .filter((d) => d.transport === "classic" && d.kind === "phone")
      .map(realName)
      .filter((n): n is string => n !== null),
  );
  const leUsable = (d: DiscoveredDevice) => {
    const n = realName(d);
    return d.paired || d.connected || n === null || !classicNames.has(n);
  };
  const lePhones = discovered.filter((d) => d.transport === "le" && d.kind === "phone" && leUsable(d));
  const leNames = new Set(lePhones.map(realName).filter((n): n is string => n !== null));
  // Classic phones, minus any that are the same phone already offered over LE.
  const classicPhones = discovered.filter((d) => {
    if (d.transport !== "classic" || d.kind !== "phone") return false;
    const n = realName(d);
    return !(n !== null && leNames.has(n));
  });

  return {
    phones: [...lePhones, ...classicPhones].sort(order),
    // Unknowns (a nameless just-connected iPhone) stay LE-only: a nameless Classic device with no
    // phone signal is an accessory, not a maybe-iPhone, so it shouldn't masquerade as one. An LE
    // unknown named like a Classic phone is that phone's other side, already offered above.
    others: discovered.filter((d) => d.transport === "le" && d.kind === "unknown" && leUsable(d)).sort(order),
    hiddenAccessories: discovered.filter((d) => d.kind === "accessory").length,
  };
}

/** Lower-cased, trimmed name, or null when there isn't a real one yet ("Unnamed device"). */
function realName(d: DiscoveredDevice): string | null {
  const n = d.name.trim().toLowerCase();
  return n && n !== "unnamed device" ? n : null;
}

/** Paired devices Windows classifies as a phone (either Bluetooth transport). */
export function pairedPhones(discovered: DiscoveredDevice[]): DiscoveredDevice[] {
  return discovered.filter((d) => d.paired && d.kind === "phone");
}

/**
 * Whether more than one distinct iPhone is paired in Windows. The LE and Classic sides of one
 * phone share a name, so we count distinct names rather than entries; an old bond the user
 * replaced carries a different name and tips this over.
 */
export function hasDuplicateIphones(discovered: DiscoveredDevice[]): boolean {
  const names = new Set<string>();
  for (const d of pairedPhones(discovered)) {
    const n = realName(d);
    if (n) names.add(n);
  }
  return names.size >= 2;
}

/**
 * The pairing problem to surface, if any, given the devices tug can see and the id it remembers
 * as the notifications phone.
 *
 * - "remembered-missing": a paired iPhone is present but none of them is the one tug remembers —
 *   the phone was replaced (or its bond removed) while a different one stayed paired.
 * - "duplicates": more than one iPhone is paired and none is clearly "ours".
 *
 * Nothing is reported until at least one paired iPhone is actually in the list, so an empty scan
 * (or a phone simply out of range) never trips it.
 */
export function pairingProblem(discovered: DiscoveredDevice[], rememberedId: string | null): PairingProblem {
  const phones = pairedPhones(discovered);
  if (phones.length === 0) return null;
  if (rememberedId && !discovered.some((d) => d.id === rememberedId)) return "remembered-missing";
  if (hasDuplicateIphones(discovered)) return "duplicates";
  return null;
}

/**
 * A pairing left behind from a previous install. On a fresh tug install nothing is remembered
 * (`rememberedId` null), yet Windows can still hold a bond for an iPhone from before — and if the
 * iPhone has since forgotten this PC, that bond is dead weight that stops a clean re-pair. When
 * one exists, return the phone to offer with Use (adopt the old bond — works if the phone still
 * trusts this PC) and Remove (unpair it and scan fresh). Returns null once tug remembers a phone
 * of its own (then `pairingProblem`/`bondHint` cover the messy cases), or when nothing is paired.
 *
 * The LE and Classic sides share a name; the LE side is returned (notifications adopt the LE bond),
 * and Remove unpairs both by name on the backend. Pure, so the classification is unit-tested.
 */
export function leftoverPhone(discovered: DiscoveredDevice[], rememberedId: string | null): DiscoveredDevice | null {
  if (rememberedId) return null;
  const paired = pairedPhones(discovered);
  if (paired.length === 0) return null;
  return paired.find((d) => d.transport === "le") ?? paired[0];
}

/**
 * A device went from unpaired to paired without tug starting the pairing — Windows' own system
 * dialog did it (phone-initiated, e.g. the user tapped this PC in the iPhone's Bluetooth list).
 * An unpackaged app can't intercept that, so the code shows in Windows, not in tug; the UI uses
 * this to point the user at Windows' prompt instead of leaving them hunting for a code.
 */
export function startedOutsideTug(
  wasPaired: boolean | undefined,
  nowPaired: boolean,
  tugInitiated: boolean,
): boolean {
  return wasPaired === false && nowPaired && !tugInitiated;
}

/**
 * Whether the iPhone looks to have forgotten this PC while Windows still holds the bond — in testing
 * the phone forgot the PC but both bonds stayed, so LightBlue kept dropping, LE connects
 * failed with stale-bond errors and MAP CONNECT was refused 0xC3.
 *
 * - "forgotten": the LE link reported the stale-bond HRESULT (pairingStale) — a definite signal.
 * - "maybe": the bond exists but the phone won't let the link connect and isn't sharing
 *   notifications, with a message refusal (0xC3) on top. That 0xC3 alone is ambiguous (it's also
 *   how "Show Notifications off" looks), so this is worded tentatively and covers both causes.
 */
export type BondHint = "forgotten" | "maybe" | null;

/**
 * How long after pairing "your iPhone may have forgotten this PC" is held back, unless it connects
 * sooner. The backend gives a freshly paired phone the same 90 s before calling it away.
 */
export const JUST_PAIRED_MS = 90_000;

export function bondHint(s: DeviceStatus, justPaired = false): BondHint {
  if (s.pairingStale) return "forgotten";
  // Just paired and still making its first connection. The "maybe" signs below are all true of a
  // healthy new pairing: it isn't connected yet, notifications wait on Allow, and texts are refused
  // until Show Notifications is switched on. Seen on a real phone: a pairing that had fully worked
  // was removed 21 s later, while this card was telling its owner to remove it.
  if (justPaired) return null;
  // Locked (or just restarted): the bond is fine, the phone only needs unlocking. Never suggest
  // removing the pairing then; a MAP error at that moment ("isn't offering this service") is the lock.
  if (s.awaitingUnlock) return null;
  if (s.device && s.connection !== "connected" && !s.services.notifications && !!s.messagesError) {
    return "maybe";
  }
  return null;
}

/**
 * What the find step says when Pair (or Use) left no iPhone chosen. The backend's own reason comes
 * first: it knows whether the pairing was cancelled, timed out or ended half-done, and each needs a
 * different next step. The fallback covers a failure that came with no words. It never says to tap
 * Pair on the iPhone: the phone only shows that while a pairing is under way, and by now none is.
 */
export const PAIRING_UNFINISHED =
  "Pairing didn't finish. Keep Settings › Bluetooth open on your iPhone, click Pair here again, and confirm the code on both screens.";

/**
 * The person just answered the code on this PC: does the pairing still wait on Pair being tapped on
 * the iPhone? Yes when they accepted a code prompt. Then the dialog stays up saying so, rather than
 * vanishing and leaving a spinner while the phone sits on its own prompt. Not when they cancelled,
 * and not for the prompt that already says "tap Pair on your iPhone" (confirmOnPhone).
 */
export function awaitsPhoneTap(request: PairingRequest | null, accepted: boolean): boolean {
  return accepted && request != null && !request.confirmOnPhone;
}

export function pairFailureText(reason: string | null | undefined): string {
  const said = reason?.trim();
  return said ? said : PAIRING_UNFINISHED;
}

/**
 * Removing a pairing here only removes this PC's side. The iPhone keeps its side until Forget This
 * Device is tapped there, and while it does a fresh pairing can end half-done (paired for calls,
 * never for notifications). Shown on the find step after tug removed a pairing.
 */
export const FORGET_ON_PHONE_TITLE = "First, on your iPhone";
export const FORGET_ON_PHONE_BODY =
  "Open Settings › Bluetooth, tap ⓘ next to this PC and choose Forget This Device. Your iPhone keeps the old pairing until you do, and a new one may not finish. If this PC isn't listed there, you're set.";

/**
 * Windows can drop an unpaired link nobody holds within seconds, which made a just-appeared iPhone
 * vanish before it could be clicked. Setup holds a phone it has seen for a short grace after it
 * drops out of discovery, so a blip doesn't pull the row out from under the cursor.
 */
export const CANDIDATE_GRACE_MS = 10_000;

/** A phone setup has seen: `goneAt` is when it dropped out of discovery (null while it's there). */
export interface HeldPhone<D> {
  device: D;
  goneAt: number | null;
}

/**
 * The held phones after discovery reported `live`: those listed are held afresh, those that just
 * dropped out start their grace now, and those whose grace is over are let go.
 */
export function holdPhones<D extends { id: string }>(
  held: ReadonlyMap<string, HeldPhone<D>>,
  live: readonly D[],
  now: number,
  graceMs = CANDIDATE_GRACE_MS,
): Map<string, HeldPhone<D>> {
  const next = new Map<string, HeldPhone<D>>();
  for (const d of live) next.set(d.id, { device: d, goneAt: null });
  for (const [id, h] of held) {
    if (next.has(id)) continue;
    const goneAt = h.goneAt ?? now;
    if (now - goneAt < graceMs) next.set(id, { device: h.device, goneAt });
  }
  return next;
}

/** Phones that dropped out of discovery but are still within their grace at `now`. */
export function phonesInGrace<D>(held: ReadonlyMap<string, HeldPhone<D>>, now: number, graceMs = CANDIDATE_GRACE_MS): D[] {
  return [...held.values()].filter((h) => h.goneAt != null && now - h.goneAt < graceMs).map((h) => h.device);
}
