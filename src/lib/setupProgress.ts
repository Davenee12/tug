// The setup checklist: what tug is doing while an iPhone is paired and first synced, as lines that
// tick off. Pure: the backend's `setup-progress` moments (Rust `setup_progress`) are folded into
// what's been heard, and the lines are read from that and from the device status. The status is
// the truth about what works; the moments add what's under way and how many, and never outrank it.

import type { DeviceStatus, SetupProgress, SetupStep } from "../types/protocol";

/** Every step, in the order they happen (the same list as Rust `SetupStep`). */
export const SETUP_STEPS: readonly SetupStep[] = [
  "pairing",
  "phoneConfirm",
  "securing",
  "linking",
  "allow",
  "media",
  "battery",
  "texts",
  "inbox",
  "contacts",
  "calls",
  "photos",
];

/** Steps that are tried again from the top: one starting over makes the later ones unheard. */
const PAIR_STEPS: readonly SetupStep[] = ["pairing", "phoneConfirm", "securing"];
const LINK_STEPS: readonly SetupStep[] = ["linking", "allow", "media", "battery"];

/** The latest moment heard for each step. */
export type Heard = Partial<Record<SetupStep, SetupProgress>>;

/**
 * Fold one moment in. A new pairing starts from nothing. A retry of the connection (linking
 * starting again) forgets the ticks of the attempt before it, so the list never shows Allow done
 * on a link that has since dropped. Sync steps keep what they brought: 35 people stay 35 people
 * while texts reconnect.
 */
export function hear(heard: Heard, p: SetupProgress): Heard {
  if (p.step === "pairing" && p.state === "started") return { pairing: p };
  const next: Heard = { ...heard, [p.step]: p };
  if (p.state === "started") {
    for (const phase of [PAIR_STEPS, LINK_STEPS]) {
      const at = phase.indexOf(p.step);
      if (at >= 0) for (const later of phase.slice(at + 1)) delete next[later];
    }
  }
  return next;
}

/**
 * - todo: not reached yet
 * - active: tug is doing it now
 * - you: waiting on the person (a tap on the iPhone)
 * - done / failed
 */
export type LineState = "todo" | "active" | "you" | "done" | "failed";

export interface SetupLine {
  key: SetupStep;
  state: LineState;
  label: string;
  /** A count or level beside the label ("7 of 15", "35 people", "76%"). */
  detail: string | null;
}

const line = (key: SetupStep, state: LineState, label: string, detail: string | null = null): SetupLine => ({
  key,
  state,
  label,
  detail,
});

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Pairing, from Pair being clicked to the iPhone being chosen. The code itself shows in the pairing
 * dialog; these lines say what's happening around it and after it closes.
 */
export function pairingLines(heard: Heard): SetupLine[] {
  const pairing = heard.pairing?.state;
  const phone = heard.phoneConfirm?.state;
  const securing = heard.securing;
  const paired = pairing === "done";
  const failed = pairing === "failed";

  const hello = line(
    "pairing",
    failed && !phone ? "failed" : paired || phone ? "done" : "active",
    "Saying hello to your iPhone",
  );
  const tap = line(
    "phoneConfirm",
    paired ? "done" : failed && phone ? "failed" : phone === "started" ? "you" : "todo",
    "Tap Pair on your iPhone",
  );
  const knotState: LineState =
    securing?.state === "done" ? "done" : securing?.state === "failed" ? "failed" : securing ? "active" : "todo";
  const tries =
    knotState === "active" && securing?.count != null && securing.of != null ? `${securing.count} of ${securing.of}` : null;
  return [hello, tap, line("securing", knotState, "Tying the knot", tries)];
}

/**
 * Connecting and the first sync, once an iPhone is chosen. The link's lines follow the status:
 * heard ticks only count while a connection is being made, so nothing stays ticked on a link that
 * dropped. Texts and Contacts are always listed (each has a switch on the iPhone); the rest
 * appear when tug has something to say about them.
 */
export function connectLines(status: DeviceStatus, heard: Heard, contactsCount: number): SetupLine[] {
  const connected = status.connection === "connected";
  const connecting = status.connection === "connecting";
  /** Heard as done on the connection being made right now. */
  const ticked = (step: SetupStep) => connecting && heard[step]?.state === "done";
  const lines: SetupLine[] = [];

  const reached = connected || status.awaitingPhoneAllow || ticked("linking");
  const retrying = !reached && heard.linking?.state === "failed";
  lines.push(
    line(
      "linking",
      reached ? "done" : connecting || heard.linking?.state === "started" || retrying ? "active" : "todo",
      "Reaching your iPhone",
      retrying ? "trying again" : null,
    ),
  );

  const notifications = (connected && status.services.notifications) || ticked("allow");
  lines.push(
    notifications
      ? line("allow", "done", "Notifications")
      : status.awaitingPhoneAllow
        ? line("allow", "you", "Tap Allow on your iPhone")
        : allowWasMissed(status, heard)
          ? line("allow", "failed", "Allow wasn't tapped")
          : line("allow", "todo", "Notifications"),
  );

  const media = (connected && status.services.media) || ticked("media");
  lines.push(line("media", media ? "done" : "todo", "Music controls"));

  const battery = (connected && status.services.battery) || ticked("battery");
  lines.push(
    line("battery", battery ? "done" : "todo", "Battery", connected && status.battery != null ? `${status.battery}%` : null),
  );

  const texts = status.services.messages || heard.texts?.state === "done";
  lines.push(line("texts", texts ? "done" : heard.texts?.state === "started" ? "active" : "todo", "Texts"));

  const inbox = heard.inbox?.count;
  if (heard.inbox?.state === "done" && inbox != null) {
    lines.push(line("inbox", "done", "Recent texts", plural(inbox, "text", "texts")));
  }

  const people = heard.contacts?.state === "done" ? (heard.contacts.count ?? contactsCount) : contactsCount;
  const contacts = heard.contacts?.state === "done" || (status.contactsShared && contactsCount > 0);
  lines.push(line("contacts", contacts ? "done" : "todo", "Contacts", contacts ? plural(people, "person", "people") : null));

  const calls = heard.calls?.count;
  if (heard.calls?.state === "done" && calls != null) {
    lines.push(line("calls", "done", "Recent calls", plural(calls, "call", "calls")));
  }

  const photos = heard.photos;
  if (photos?.state === "started") lines.push(line("photos", "active", "Contact photos"));
  else if (photos?.state === "done" && photos.count != null) {
    lines.push(line("photos", "done", "Contact photos", plural(photos.count, "photo", "photos")));
  }

  return lines;
}

/**
 * The wait for Allow on the iPhone ran out, and nothing has connected since. tug asks again by
 * itself, but until now the panel said nothing, and after two such waits it said "Your iPhone
 * forgot this PC", which isn't what happened. Only from what was heard this run: a wait that ran
 * out before tug started can't be told from any other failed connection.
 */
export function allowWasMissed(status: DeviceStatus, heard: Heard): boolean {
  return heard.allow?.state === "failed" && status.connection !== "connected" && !status.awaitingPhoneAllow;
}

/** How far along, 0 to 1: the share of lines done. */
export function progressOf(lines: readonly SetupLine[]): number {
  if (lines.length === 0) return 0;
  return lines.filter((l) => l.state === "done").length / lines.length;
}

/** tug or the person is in the middle of something (the rope turns). */
export function isWorking(lines: readonly SetupLine[]): boolean {
  return lines.some((l) => l.state === "active" || l.state === "you");
}

/** The one line to read out as the headline: what's waiting on the person first, then what tug is doing. */
export function headline(lines: readonly SetupLine[]): SetupLine | null {
  return lines.find((l) => l.state === "you") ?? lines.find((l) => l.state === "active") ?? null;
}

/**
 * The card's one sentence. What's wanted from the person comes first, then what tug is doing; with
 * neither, it says where things stand without claiming work that isn't happening.
 */
export function summary(lines: readonly SetupLine[]): string {
  const now = headline(lines);
  if (now) return now.state === "you" ? now.label : `${now.label}…`;
  if (lines.length > 0 && lines.every((l) => l.state === "done")) return "All tied in";
  if (lines.some((l) => l.state === "failed")) return "That one slipped";
  // The phone is reached and tug has done its part: what's left is switched on from the iPhone.
  if (lines.some((l) => l.key === "linking" && l.state === "done")) return "Over to your iPhone: the switches below";
  return "Ready when your iPhone is";
}
