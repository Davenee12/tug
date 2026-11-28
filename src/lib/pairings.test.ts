import { describe, expect, it } from "vitest";
import {
  bondHint,
  hasDuplicateIphones,
  leftoverPhone,
  pairedPhones,
  pairingProblem,
  setupDeviceLists,
  startedOutsideTug,
  holdPhones,
  phonesInGrace,
  CANDIDATE_GRACE_MS,
  FORGET_ON_PHONE_BODY,
  PAIRING_UNFINISHED,
  awaitsPhoneTap,
  pairFailureText,
  type HeldPhone,
} from "./pairings";
import type { DeviceStatus, DiscoveredDevice } from "../types/protocol";

describe("the pairing dialog after the code is answered on this PC", () => {
  const code = { deviceName: "Jordan's iPhone", pin: "482 913", confirmOnPhone: false };

  it("stays up while Pair is still to be tapped on the iPhone", () => {
    expect(awaitsPhoneTap(code, true)).toBe(true);
    expect(awaitsPhoneTap({ ...code, pin: null }, true)).toBe(true);
  });

  it("goes away when the person cancelled, or there was nothing to answer", () => {
    expect(awaitsPhoneTap(code, false)).toBe(false);
    expect(awaitsPhoneTap(null, true)).toBe(false);
  });

  it("doesn't follow the prompt that already says to tap Pair on the iPhone", () => {
    expect(awaitsPhoneTap({ ...code, pin: null, confirmOnPhone: true }, true)).toBe(false);
  });
});

describe("what the find step says when pairing leaves no iPhone", () => {
  it("gives the backend's reason, which knows what went wrong and what to do next", () => {
    const halfDone = "Your iPhone only half paired, so tug undid it.";
    expect(pairFailureText(halfDone)).toBe(halfDone);
    expect(pairFailureText("  Pairing timed out  ")).toBe("Pairing timed out");
  });

  it("falls back to its own words when the failure came with none", () => {
    expect(pairFailureText(null)).toBe(PAIRING_UNFINISHED);
    expect(pairFailureText(undefined)).toBe(PAIRING_UNFINISHED);
    expect(pairFailureText("   ")).toBe(PAIRING_UNFINISHED);
  });

  it("never sends people to a Pair prompt on the iPhone, which only shows mid-pairing", () => {
    expect(PAIRING_UNFINISHED).not.toMatch(/tap Pair/i);
    expect(PAIRING_UNFINISHED).toMatch(/click Pair here/);
  });

  it("says where the iPhone's side of a removed pairing is cleared", () => {
    expect(FORGET_ON_PHONE_BODY).toMatch(/Settings › Bluetooth/);
    expect(FORGET_ON_PHONE_BODY).toMatch(/Forget This Device/);
  });
});

describe("holding a phone that blinks out of discovery", () => {
  const a = { id: "a" };
  const b = { id: "b" };
  const empty = new Map<string, HeldPhone<{ id: string }>>();

  it("keeps a phone for the grace from when it dropped out, not from when it was first seen", () => {
    // Seen at 0 and still listed at 60 s: the grace starts when it goes, at 61 s.
    let held = holdPhones(empty, [a], 0);
    held = holdPhones(held, [a], 60_000);
    held = holdPhones(held, [], 61_000);
    expect(phonesInGrace(held, 61_000)).toEqual([a]);
    expect(phonesInGrace(held, 61_000 + CANDIDATE_GRACE_MS - 1)).toEqual([a]);
    expect(phonesInGrace(held, 61_000 + CANDIDATE_GRACE_MS)).toEqual([]);
  });

  it("a listed phone is never counted as in grace, and comes back fresh", () => {
    let held = holdPhones(empty, [a, b], 0);
    held = holdPhones(held, [b], 1_000);
    expect(phonesInGrace(held, 2_000)).toEqual([a]);
    held = holdPhones(held, [a, b], 3_000);
    expect(phonesInGrace(held, 3_000)).toEqual([]);
  });

  it("lets go of a phone whose grace is over", () => {
    let held = holdPhones(empty, [a], 0);
    held = holdPhones(held, [], 1_000);
    held = holdPhones(held, [], 1_000 + CANDIDATE_GRACE_MS);
    expect(held.size).toBe(0);
  });

  it("doesn't change the map it was given", () => {
    const held = holdPhones(empty, [a], 0);
    holdPhones(held, [], 5_000);
    expect(held.get("a")?.goneAt).toBeNull();
  });
});

const CONNECTED: DeviceStatus = {
  radio: "on",
  peripheralSupported: true,
  advertising: "on",
  device: { id: "x", name: "Jordan's iPhone", model: null },
  connection: "connected",
  battery: 76,
  services: { notifications: true, media: true, battery: true, messages: true },
  lastError: null,
  lastErrorAt: null,
  pairingStale: false,
  awaitingPhoneAllow: false,
  awaitingUnlock: false,
  reconnecting: false,
  messagesError: null,
  contactsError: null,
  contactsShared: false,
  contactsOff: false,
  textsPairing: "ok",
  textsDevice: "Jordan's iPhone",
  liveTexts: "off",
};
const status = (o: Partial<DeviceStatus>): DeviceStatus => ({ ...CONNECTED, ...o });

function dev(overrides: Partial<DiscoveredDevice>): DiscoveredDevice {
  return {
    id: "id",
    name: "Jordan's iPhone",
    transport: "le",
    paired: true,
    connected: false,
    canPair: false,
    kind: "phone",
    ...overrides,
  };
}

describe("pairedPhones", () => {
  it("keeps only paired, phone-kind devices", () => {
    const list = [
      dev({ id: "a" }),
      dev({ id: "b", paired: false }),
      dev({ id: "c", kind: "accessory", name: "Keychron" }),
      dev({ id: "d", kind: "unknown", name: "Unnamed device" }),
    ];
    expect(pairedPhones(list).map((d) => d.id)).toEqual(["a"]);
  });
});

describe("hasDuplicateIphones", () => {
  it("counts the LE and Classic sides of one phone as one", () => {
    const list = [
      dev({ id: "le", transport: "le", name: "Jordan's iPhone" }),
      dev({ id: "classic", transport: "classic", name: "Jordan's iPhone" }),
    ];
    expect(hasDuplicateIphones(list)).toBe(false);
  });

  it("flags two differently-named iPhones", () => {
    const list = [
      dev({ id: "old", name: "Old iPhone" }),
      dev({ id: "new", name: "Jordan's iPhone" }),
    ];
    expect(hasDuplicateIphones(list)).toBe(true);
  });

  it("ignores unnamed entries so a nameless just-connected phone doesn't count", () => {
    const list = [dev({ id: "a", name: "Jordan's iPhone" }), dev({ id: "b", name: "Unnamed device" })];
    expect(hasDuplicateIphones(list)).toBe(false);
  });
});

describe("pairingProblem", () => {
  it("is null when nothing is paired", () => {
    expect(pairingProblem([], "id")).toBeNull();
    expect(pairingProblem([dev({ paired: false })], "id")).toBeNull();
  });

  it("is null for one healthy remembered phone (both transports)", () => {
    const list = [dev({ id: "le" }), dev({ id: "classic", transport: "classic" })];
    expect(pairingProblem(list, "le")).toBeNull();
  });

  it("reports the remembered phone missing when a different one is paired", () => {
    const list = [dev({ id: "new", name: "Jordan's iPhone" })];
    expect(pairingProblem(list, "old-gone")).toBe("remembered-missing");
  });

  it("reports duplicates when two iPhones are paired and none is remembered", () => {
    const list = [dev({ id: "old", name: "Old iPhone" }), dev({ id: "new", name: "Jordan's iPhone" })];
    expect(pairingProblem(list, null)).toBe("duplicates");
  });

  it("prefers remembered-missing over duplicates", () => {
    const list = [dev({ id: "old", name: "Old iPhone" }), dev({ id: "new", name: "New iPhone" })];
    expect(pairingProblem(list, "gone")).toBe("remembered-missing");
  });

  it("does not trip when the remembered phone is simply away (nothing paired visible)", () => {
    expect(pairingProblem([dev({ paired: false, id: "x" })], "remembered")).toBeNull();
  });
});

describe("setupDeviceLists", () => {
  it("offers a discoverable iPhone even when it isn't connected to the PC yet", () => {
    // The old LightBlue assumption required `connected`; the test phone was discoverable but not
    // connected, so the wizard's list was empty and the PC got tapped from the phone instead.
    const list = [dev({ id: "p", name: "Jordan's iPhone", paired: false, connected: false, kind: "phone" })];
    const { phones } = setupDeviceLists(list);
    expect(phones.map((d) => d.id)).toEqual(["p"]);
  });

  it("keeps an Echo Dot out of the phone offer", () => {
    const list = [
      dev({ id: "phone", name: "Jordan's iPhone", kind: "phone" }),
      dev({ id: "echo", name: "Echo Dot-5TF", kind: "unknown", paired: true }),
    ];
    const lists = setupDeviceLists(list);
    expect(lists.phones.map((d) => d.id)).toEqual(["phone"]);
    expect(lists.others.map((d) => d.id)).toEqual(["echo"]);
  });

  it("hides accessories and counts them", () => {
    const list = [
      dev({ id: "phone", kind: "phone" }),
      dev({ id: "kbd", name: "Keychron", kind: "accessory" }),
      dev({ id: "mouse", name: "MX Master", kind: "accessory" }),
    ];
    const lists = setupDeviceLists(list);
    expect(lists.phones.map((d) => d.id)).toEqual(["phone"]);
    expect(lists.hiddenAccessories).toBe(2);
    expect(lists.others).toEqual([]);
  });

  it("offers a discoverable Classic iPhone (the freshly-forgotten case)", () => {
    // A phone that forgot this PC is discoverable over Classic inquiry with its real name, but
    // unpaired; its LE adverts are anonymous. The wizard must still offer it.
    const list = [
      dev({ id: "classic", transport: "classic", name: "Jordan's iPhone", kind: "phone", paired: false, canPair: true }),
    ];
    expect(setupDeviceLists(list).phones.map((d) => d.id)).toEqual(["classic"]);
  });

  it("shows one row when a phone appears on both transports (LE wins)", () => {
    const list = [
      dev({ id: "le", transport: "le", name: "Jordan's iPhone", kind: "phone" }),
      dev({ id: "classic", transport: "classic", name: "Jordan's iPhone", kind: "phone" }),
    ];
    expect(setupDeviceLists(list).phones.map((d) => d.id)).toEqual(["le"]);
  });

  it("offers the Classic row for an unpaired iPhone seen on both transports", () => {
    // A fresh setup seen in testing: two "Jordan's iPhone" rows; the LE one failed to pair (status 19), the
    // Classic one paired and brought the LE bond with it.
    const list = [
      dev({ id: "le", transport: "le", name: "Jordan’s iPhone", kind: "phone", paired: false }),
      dev({ id: "classic", transport: "classic", name: "Jordan’s iPhone", kind: "phone", paired: false }),
    ];
    expect(setupDeviceLists(list).phones.map((d) => d.id)).toEqual(["classic"]);
  });

  it("hides an unrecognised LE entry that is the Classic phone's other side", () => {
    const list = [
      dev({ id: "le", transport: "le", name: "Jordan’s iPhone", kind: "unknown", paired: false }),
      dev({ id: "classic", transport: "classic", name: "Jordan’s iPhone", kind: "phone", paired: false }),
    ];
    const lists = setupDeviceLists(list);
    expect(lists.phones.map((d) => d.id)).toEqual(["classic"]);
    expect(lists.others).toEqual([]);
  });

  it("keeps the LE row when the phone connected over LE (LightBlue)", () => {
    const list = [
      dev({ id: "le", transport: "le", name: "Jordan’s iPhone", kind: "phone", paired: false, connected: true }),
      dev({ id: "classic", transport: "classic", name: "Jordan’s iPhone", kind: "phone", paired: false }),
    ];
    expect(setupDeviceLists(list).phones.map((d) => d.id)).toEqual(["le"]);
  });

  it("keeps a Classic phone with a different name alongside the LE one", () => {
    const list = [
      dev({ id: "le", transport: "le", name: "A iPhone", kind: "phone", connected: true }),
      dev({ id: "classic", transport: "classic", name: "B iPhone", kind: "phone" }),
    ];
    // Connected LE first, then the distinct Classic phone.
    expect(setupDeviceLists(list).phones.map((d) => d.id)).toEqual(["le", "classic"]);
  });

  it("hides Classic accessories and counts them", () => {
    const list = [
      dev({ id: "phone", transport: "classic", name: "Jordan's iPhone", kind: "phone", paired: false, canPair: true }),
      dev({ id: "airpods", transport: "classic", name: "AirPods", kind: "accessory", paired: true }),
    ];
    const lists = setupDeviceLists(list);
    expect(lists.phones.map((d) => d.id)).toEqual(["phone"]);
    expect(lists.hiddenAccessories).toBe(1);
  });

  it("puts a connected phone first", () => {
    const list = [
      dev({ id: "away", name: "B iPhone", connected: false, kind: "phone" }),
      dev({ id: "here", name: "A iPhone", connected: true, kind: "phone" }),
    ];
    expect(setupDeviceLists(list).phones.map((d) => d.id)).toEqual(["here", "away"]);
  });
});

describe("leftoverPhone", () => {
  it("surfaces an iPhone still paired from a previous install when nothing is remembered", () => {
    const list = [
      dev({ id: "le", transport: "le", name: "Jordan's iPhone" }),
      dev({ id: "classic", transport: "classic", name: "Jordan's iPhone" }),
    ];
    // The LE side is offered (notifications adopt the LE bond).
    expect(leftoverPhone(list, null)?.id).toBe("le");
  });

  it("returns the Classic side when that's the only paired bond", () => {
    const list = [dev({ id: "classic", transport: "classic", name: "Jordan's iPhone" })];
    expect(leftoverPhone(list, null)?.id).toBe("classic");
  });

  it("stays quiet once tug remembers a phone of its own", () => {
    const list = [dev({ id: "le", name: "Jordan's iPhone" })];
    expect(leftoverPhone(list, "le")).toBeNull();
  });

  it("is null when nothing is paired (only a fresh, unpaired phone to pair)", () => {
    const list = [dev({ id: "p", paired: false, name: "Jordan's iPhone" })];
    expect(leftoverPhone(list, null)).toBeNull();
  });

  it("ignores paired accessories", () => {
    const list = [dev({ id: "kbd", kind: "accessory", name: "Keychron" })];
    expect(leftoverPhone(list, null)).toBeNull();
  });
});

describe("startedOutsideTug", () => {
  it("flags an unpaired→paired flip that tug didn't start", () => {
    expect(startedOutsideTug(false, true, false)).toBe(true);
  });

  it("ignores a flip tug started itself", () => {
    expect(startedOutsideTug(false, true, true)).toBe(false);
  });

  it("ignores devices that were already paired or are still unpaired", () => {
    expect(startedOutsideTug(true, true, false)).toBe(false);
    expect(startedOutsideTug(false, false, false)).toBe(false);
    expect(startedOutsideTug(undefined, true, false)).toBe(false);
  });
});

describe("bondHint", () => {
  it("holds 'may have forgotten' back for a phone paired moments ago: a new pairing looks just like it", () => {
    // Not connected yet, notifications waiting on Allow, texts refused until Show Notifications is on.
    const fresh = status({
      connection: "connecting",
      services: { notifications: false, media: false, battery: false, messages: false },
      messagesError: "the iPhone refused message access",
    });
    expect(bondHint(fresh)).toBe("maybe");
    expect(bondHint(fresh, true)).toBeNull();
    // A definite verdict is never held back.
    expect(bondHint({ ...fresh, pairingStale: true }, true)).toBe("forgotten");
  });

  it("is null for a healthy connected phone", () => {
    expect(bondHint(CONNECTED)).toBeNull();
  });

  it("reports forgotten on a stale-bond signal", () => {
    expect(bondHint(status({ pairingStale: true, connection: "disconnected" }))).toBe("forgotten");
  });

  it("reports maybe when the bond exists but the phone rejects it (0xC3, no notifications)", () => {
    const s = status({
      connection: "disconnected",
      services: { notifications: false, media: false, battery: false, messages: false },
      messagesError: "the iPhone refused message access",
    });
    expect(bondHint(s)).toBe("maybe");
  });

  it("never suggests removing the pairing while the phone is locked or just restarted", () => {
    // 22:27 on the owner's PC: right after a restart, MAP "isn't offering this service" and no ANCS.
    const s = status({
      connection: "disconnected",
      awaitingUnlock: true,
      phoneRestarted: true,
      services: { notifications: false, media: false, battery: false, messages: false },
      messagesError: "the iPhone isn't offering this service",
    });
    expect(bondHint(s)).toBeNull();
  });

  it("does not cry forgotten when it's just Show Notifications off (LE fine)", () => {
    // Connected, notifications flowing, only the texts switch off: that's not a forgotten bond.
    const s = status({
      services: { notifications: true, media: true, battery: true, messages: false },
      messagesError: "turn on Show Notifications",
    });
    expect(bondHint(s)).toBeNull();
  });

  it("is null before a phone is adopted", () => {
    expect(bondHint(status({ device: null, connection: "noDevice" }))).toBeNull();
  });
});
