import { describe, expect, it } from "vitest";
import {
  SETUP_STEPS,
  allowWasMissed,
  connectLines,
  headline,
  hear,
  isWorking,
  pairingLines,
  progressOf,
  summary,
  type Heard,
} from "./setupProgress";
import type { DeviceStatus, SetupProgress, SetupStep, StepState } from "../types/protocol";

const moment = (step: SetupStep, state: StepState, count: number | null = null, of: number | null = null): SetupProgress => ({
  step,
  state,
  count,
  of,
});
const heardAll = (...moments: SetupProgress[]): Heard => moments.reduce(hear, {} as Heard);

// Only the fields the checklist reads; everything else is irrelevant to it.
const status = (over: Partial<DeviceStatus> = {}): DeviceStatus =>
  ({
    device: { id: "le-1", name: "Jordan's iPhone", model: null },
    connection: "disconnected",
    battery: null,
    services: { notifications: false, media: false, battery: false, messages: false },
    awaitingPhoneAllow: false,
    contactsShared: false,
    ...over,
  }) as DeviceStatus;
const stateOf = (lines: ReturnType<typeof connectLines>, key: SetupStep) => lines.find((l) => l.key === key)?.state;

describe("hearing setup moments", () => {
  it("lists the steps in the order the backend names them", () => {
    // The same order as Rust's `every_step_has_the_name_the_ui_knows_it_by`.
    expect(SETUP_STEPS).toEqual([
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
    ]);
  });

  it("starts a new pairing from nothing", () => {
    const before = heardAll(moment("pairing", "done"), moment("securing", "failed"), moment("contacts", "done", 35));
    expect(hear(before, moment("pairing", "started"))).toEqual({ pairing: moment("pairing", "started") });
  });

  it("forgets the last connection attempt's ticks when the connection is tried again", () => {
    const before = heardAll(moment("linking", "done"), moment("allow", "done"), moment("media", "done"));
    const after = hear(before, moment("linking", "started"));
    expect(after.allow).toBeUndefined();
    expect(after.media).toBeUndefined();
    expect(after.linking?.state).toBe("started");
  });

  it("keeps what a sync brought while another step runs again", () => {
    const before = heardAll(moment("contacts", "done", 35), moment("calls", "done", 2));
    const after = hear(before, moment("texts", "started"));
    expect(after.contacts?.count).toBe(35);
    expect(after.calls?.count).toBe(2);
  });
});

describe("the pairing lines", () => {
  it("say hello first, with the rest still to come", () => {
    const lines = pairingLines(heardAll(moment("pairing", "started")));
    expect(lines.map((l) => l.state)).toEqual(["active", "todo", "todo"]);
    expect(headline(lines)?.label).toBe("Saying hello to your iPhone");
  });

  it("wait on the person once this PC's side is answered", () => {
    const lines = pairingLines(heardAll(moment("pairing", "started"), moment("phoneConfirm", "started")));
    expect(lines.map((l) => l.state)).toEqual(["done", "you", "todo"]);
    expect(headline(lines)?.label).toBe("Tap Pair on your iPhone");
  });

  it("count the tries while the knot is tied, so the wait moves", () => {
    const lines = pairingLines(
      heardAll(moment("pairing", "started"), moment("phoneConfirm", "started"), moment("pairing", "done"), moment("securing", "started", 7, 15)),
    );
    expect(lines.map((l) => l.state)).toEqual(["done", "done", "active"]);
    expect(lines[2].detail).toBe("7 of 15");
    expect(progressOf(lines)).toBeCloseTo(2 / 3);
  });

  it("show a knot that never tied as failed, with no count left on it", () => {
    const lines = pairingLines(heardAll(moment("pairing", "done"), moment("securing", "started", 15, 15), moment("securing", "failed")));
    expect(lines[2]).toMatchObject({ state: "failed", detail: null });
    expect(isWorking(lines)).toBe(false);
  });

  it("mark the step that was under way when a pairing is refused", () => {
    expect(pairingLines(heardAll(moment("pairing", "started"), moment("pairing", "failed")))[0].state).toBe("failed");
    const refusedOnPhone = pairingLines(
      heardAll(moment("pairing", "started"), moment("phoneConfirm", "started"), moment("pairing", "failed")),
    );
    expect(refusedOnPhone.map((l) => l.state)).toEqual(["done", "failed", "todo"]);
  });
});

describe("a wait for Allow that ran out", () => {
  const missed = heardAll(moment("linking", "done"), moment("allow", "started"), moment("allow", "failed"));

  it("is said plainly, on the line and as a fact the panel can act on", () => {
    expect(allowWasMissed(status(), missed)).toBe(true);
    expect(connectLines(status(), missed, 0).find((l) => l.key === "allow")).toMatchObject({
      state: "failed",
      label: "Allow wasn't tapped",
    });
  });

  it("is over once tug is asking again, or has connected", () => {
    expect(allowWasMissed(status({ connection: "connecting", awaitingPhoneAllow: true }), missed)).toBe(false);
    expect(allowWasMissed(status({ connection: "connected" }), missed)).toBe(false);
    // The next attempt starting forgets the one before it.
    const retrying = hear(missed, moment("linking", "started"));
    expect(allowWasMissed(status({ connection: "connecting" }), retrying)).toBe(false);
  });

  it("isn't claimed when nothing was heard about Allow, or it went through", () => {
    expect(allowWasMissed(status(), {})).toBe(false);
    expect(allowWasMissed(status(), heardAll(moment("allow", "done")))).toBe(false);
    expect(allowWasMissed(status(), heardAll(moment("linking", "failed")))).toBe(false);
  });
});

describe("the card's one sentence", () => {
  it("puts what's wanted from the person ahead of what tug is doing", () => {
    const lines = connectLines(
      status({ connection: "connecting", awaitingPhoneAllow: true }),
      heardAll(moment("texts", "started")),
      0,
    );
    expect(summary(lines)).toBe("Tap Allow on your iPhone");
  });

  it("says what tug is doing while it works", () => {
    expect(summary(pairingLines(heardAll(moment("pairing", "started"))))).toBe("Saying hello to your iPhone…");
  });

  it("celebrates only when every line is done", () => {
    const all = status({
      connection: "connected",
      battery: 80,
      services: { notifications: true, media: true, battery: true, messages: true },
      contactsShared: true,
    });
    expect(summary(connectLines(all, {}, 3))).toBe("All tied in");
    // Connected with a switch still off: the rest is the person's to turn on, and it says so.
    expect(summary(connectLines({ ...all, contactsShared: false }, {}, 0))).toBe("Over to your iPhone: the switches below");
  });

  it("never claims work when nothing is under way", () => {
    expect(summary(connectLines(status(), {}, 0))).toBe("Ready when your iPhone is");
    expect(summary(pairingLines(heardAll(moment("pairing", "started"), moment("pairing", "failed"))))).toBe("That one slipped");
    expect(summary([])).toBe("Ready when your iPhone is");
  });
});

describe("the connecting and first-sync lines", () => {
  it("show tug reaching the phone while the connection is being made", () => {
    const lines = connectLines(status({ connection: "connecting" }), heardAll(moment("linking", "started")), 0);
    expect(stateOf(lines, "linking")).toBe("active");
    expect(stateOf(lines, "allow")).toBe("todo");
  });

  it("ask for Allow on the iPhone, as the thing to do now", () => {
    const lines = connectLines(status({ connection: "connecting", awaitingPhoneAllow: true }), heardAll(moment("linking", "done"), moment("allow", "started")), 0);
    expect(stateOf(lines, "linking")).toBe("done");
    expect(lines.find((l) => l.key === "allow")).toMatchObject({ state: "you", label: "Tap Allow on your iPhone" });
    expect(headline(lines)?.key).toBe("allow");
  });

  it("tick each service as it's heard, before the status lands", () => {
    const lines = connectLines(status({ connection: "connecting" }), heardAll(moment("linking", "done"), moment("allow", "done"), moment("media", "done")), 0);
    expect(stateOf(lines, "allow")).toBe("done");
    expect(stateOf(lines, "media")).toBe("done");
    expect(stateOf(lines, "battery")).toBe("todo");
  });

  it("never leaves the link ticked from what was heard once the link has dropped", () => {
    const heard = heardAll(moment("linking", "done"), moment("allow", "done"), moment("media", "done"), moment("battery", "done"));
    const lines = connectLines(status({ connection: "disconnected" }), heard, 0);
    for (const key of ["linking", "allow", "media", "battery"] as const) expect(stateOf(lines, key)).toBe("todo");
  });

  it("says it is trying again after a failed attempt", () => {
    const lines = connectLines(status(), heardAll(moment("linking", "started"), moment("linking", "failed")), 0);
    expect(lines.find((l) => l.key === "linking")).toMatchObject({ state: "active", detail: "trying again" });
  });

  it("reads a connected phone from the status alone, with nothing heard (tug restarted mid-setup)", () => {
    const lines = connectLines(
      status({
        connection: "connected",
        battery: 76,
        services: { notifications: true, media: true, battery: true, messages: true },
        contactsShared: true,
      }),
      {},
      35,
    );
    expect(lines.map((l) => [l.key, l.state, l.detail])).toEqual([
      ["linking", "done", null],
      ["allow", "done", null],
      ["media", "done", null],
      ["battery", "done", "76%"],
      ["texts", "done", null],
      ["contacts", "done", "35 people"],
    ]);
    expect(progressOf(lines)).toBe(1);
    expect(headline(lines)).toBeNull();
  });

  it("adds what the first sync brought, with how many", () => {
    const connected = status({ connection: "connected", services: { notifications: true, media: true, battery: true, messages: true } });
    const heard = heardAll(
      moment("texts", "done"),
      moment("inbox", "done", 10),
      moment("contacts", "done", 1),
      moment("calls", "done", 2),
      moment("photos", "started"),
    );
    const lines = connectLines(connected, heard, 0);
    expect(lines.find((l) => l.key === "inbox")?.detail).toBe("10 texts");
    expect(lines.find((l) => l.key === "contacts")?.detail).toBe("1 person");
    expect(lines.find((l) => l.key === "calls")?.detail).toBe("2 calls");
    expect(lines.find((l) => l.key === "photos")).toMatchObject({ state: "active", detail: null });
    const done = connectLines(connected, hear(heard, moment("photos", "done", 27)), 0);
    expect(done.find((l) => l.key === "photos")).toMatchObject({ state: "done", detail: "27 photos" });
  });

  it("leaves out the extras it has heard nothing about", () => {
    const keys = connectLines(status({ connection: "connecting" }), {}, 0).map((l) => l.key);
    expect(keys).toEqual(["linking", "allow", "media", "battery", "texts", "contacts"]);
  });

  it("shows texts being opened, and not as done until they are", () => {
    expect(stateOf(connectLines(status({ connection: "connected" }), heardAll(moment("texts", "started")), 0), "texts")).toBe("active");
    expect(stateOf(connectLines(status({ connection: "connected" }), heardAll(moment("texts", "started"), moment("texts", "failed")), 0), "texts")).toBe("todo");
  });
});
