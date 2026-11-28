// Dev-only stand-in for the Rust backend, so the UI can be built and reviewed in
// a plain browser (`npm run dev`) without Bluetooth or an iPhone. Loaded from
// main.ts only when Tauri isn't present; never included in `tauri build`.
//
//   http://localhost:1420/            connected iPhone with sample history (Settings › iPhone shows
//                                     the Connect panel's paired state)
//   http://localhost:1420/?setup      first run, nothing paired: the Feed is replaced by the
//                                     "Connect your iPhone" panel (scripted: pair, code, Allow, the
//                                     switches tick green, it yields to the Feed, optional switches
//                                     then arrive as the Feed nudge, first notification lands)
//   http://localhost:1420/?setup&slow    …at the pace of a real phone: seconds waiting for Pair to be
//                                     tapped, the second bond counting up, a slow connection and
//                                     first sync. For feeling (and tuning) what the waits look like.
//   http://localhost:1420/?leftover   fresh install, but Windows still has an iPhone paired from
//                                     before: the find step offers it as "paired before" with Use
//                                     and Remove (Remove unpairs it, then it reappears to pair fresh)
//   http://localhost:1420/?latephone  fresh install, no iPhone discoverable yet: it appears a rescan
//                                     later (the find step re-inquires every ~15 s)
//   http://localhost:1420/?forgotten  the iPhone forgot this PC while Windows still holds the bond:
//                                     "iPhone forgot this PC" in the sidebar and "Your iPhone forgot
//                                     this PC" with Pair again (back to the find step)
//   http://localhost:1420/?backup     Settings › Messages › Bring in your full history with made-up
//                                     backups (the encrypted one's password is "test"); &none, &imported,
//                                     &heif (see devMockBackup.ts)
//   http://localhost:1420/?nudge      connected, notifications on, but texts/contacts off: the Feed's
//                                     dismissible "Get more from tug" nudge
//   http://localhost:1420/?whatsnew   the "What's new" card on launch, previewing the newest entry in
//                                     whatsNew.ts with the one before it collapsed (last seen faked to
//                                     two releases back). Reopen it any time from Settings › About.
//   http://localhost:1420/?setup&btoff   …starting with Bluetooth off
//   http://localhost:1420/?pairing    PIN confirmation dialog open
//   http://localhost:1420/?call       a call rings 1.5 s after load (rings out after 30 s, as a missed call)
//   http://localhost:1420/?popupreply a text from Zoe pops up 1.5 s after load and is answered from the
//                                     Windows pop-up 2 s later, the way the backend reports it (the
//                                     reply's `message` events, then the press carrying the stored
//                                     reply). Add &missed to drop the `message` events, as if they never
//                                     reached the window: the reply must show in Zoe's conversation anyway
//   http://localhost:1420/?nodial     Settings › iPhone › Calls check fails, like a blocked hands-free link
//   http://localhost:1420/?norepeat   player doesn't list AdvanceRepeatMode: no loop button
//   http://localhost:1420/?repeatignored   player lists it but ignores it: the "didn't change" toast
//   http://localhost:1420/?model=iPhone12,8   the phone reports that model identifier (default iPhone16,2)
//   http://localhost:1420/?nomodel    the phone hasn't reported its model (generic picture, no model line)
//   http://localhost:1420/?away       the phone is out of range: disconnected, last known model kept
//   http://localhost:1420/?welcomeback   back at the PC after 1 h 20 min away: the Feed opens with its
//                                     "Welcome back" card summing up what arrived meanwhile (texts by
//                                     person, missed calls, a fresh and an old code, other apps)
//   http://localhost:1420/?tugboat    the Tugboat panel open with a phone connected: a video arriving,
//                                     saved files, a text from the phone, files on offer (?drop works too;
//                                     add &android for an Android phone)
//   http://localhost:1420/?tugboatwait   the Tugboat panel showing its QR code, no phone yet ("Can't
//                                     connect?" help appears after 30 s)
//   http://localhost:1420/?tugboatnonet  the Tugboat panel with no network a phone could use
//   http://localhost:1420/?tugboatclip   "Send clipboard to iPhone" with no phone yet: the code with its
//                                     clipboard hint, a phone scanning it 4 s later and taking the clipboard
//                                     (with ?tugboat, Ctrl+K "send clipboard" arrives in about a second)
//   http://localhost:1420/?game       Tugboat Run open, ready to start
//   http://localhost:1420/?gamephone  Tugboat Run with a phone controller: the code, a phone scanning
//                                     it, then the phone starting the run and steering
//   http://localhost:1420/?game2p     Tugboat Run, two players with two phones (add &p2drop: Player 2's
//                                     phone goes quiet mid-race). Any game URL takes &weather=rain,
//                                     snow, night, windy, storm or off for the daily challenge
//   http://localhost:1420/?harbor=night   the weather card's live harbor: day, dawn, dusk, night, rain,
//                                     showers, snow, fog, storm or gale (&south for the southern sky,
//                                     &battery=18 for "before you head out")
//   http://localhost:1420/?games      the games picker
//   http://localhost:1420/?stack      Harbor Stack open (?stackphone with a phone that drops every 1.6 s,
//                                     ?stack2p a stack-off with two phones, &p2drop, &weather= as above)
//   http://localhost:1420/?derby      Desk Derby open (?derbyphone with a phone that steers and drifts,
//                                     ?derby2p head to head with two phones, &p2drop; &night or &day
//                                     for the desk lamp on or off whatever the clock says)
//   http://localhost:1420/?devtools   Settings › Developer tools, switched on, with two connected tools
//   http://localhost:1420/?devconfirm the "wants to text" confirmation card an AI tool's send_text shows
//   http://localhost:1420/?codefill   code fill: a bank's code arrives 1.5 s after load (as a notification and
//                                     as a text) and is copied once (logged in the console), then the
//                                     type-the-code shortcut is "pressed" at 4 s (typed) and at 6 s (tug in
//                                     front). Add &hotkeybusy for Ctrl+Shift+V taken by another app
//                                     (Settings › Notifications offers the others)
//   http://localhost:1420/?quicktext  quick text: its shortcut (switched on, Ctrl+Shift+Y) is "pressed" 1.5 s
//                                     after load, as from another app, and the "Text someone" composer
//                                     opens. Pick someone, type, Enter: the phone takes it 0.7 s later, the
//                                     composer closes and the console says where the keyboard went back to.
//                                     Add &textsoff for texts not connected (the composer says so; Send stays
//                                     off), &quicktextbusy for Ctrl+Shift+Y taken by another app (Settings ›
//                                     Messages offers the others), &again to press it again 8 s later
//   http://localhost:1420/?heavy      a long history for performance work: ~2,000 texts in ~60 conversations,
//                                     ~500 notifications, 120 calls, Spotify playing, the weather card on
//   http://localhost:1420/?pcaudio    the iPhone's audio already playing on this PC (Now Playing says so,
//                                     with Stop). Without it, "Play on this PC" connects after ~1 s.
//   http://localhost:1420/?pcaudiofail   "Play on this PC" times out: the calm sentence and Try again
//   http://localhost:1420/?pcaudiodrop   it turns on, then the phone drops it 6 s later: Reconnect
//   http://localhost:1420/?pcaudioold    Windows too old for it: no button, Settings says so
//   http://localhost:1420/?sharing    the screen is being shared: the Feed and Messages blur texts and names under
//                                     the "Previews hidden" banner (Show anyway). &presenting for a slide show,
//                                     &stop to have sharing end after 10 s (the banner clears), &call for a call
//   http://localhost:1420/?focus      Focus mode on: a meeting starts 2 s in (pop-ups held), texts from Priya and
//                                     Chris, a missed call and a verification code arrive (only the code pops
//                                     up), and the meeting ends at 16 s: one "While you were focused" summary.
//                                     In the browser a pop-up shows as tug's note, with Open as its click
//                                     (the summary's opens the Feed). &reason=fullScreen or &reason=coding
//   http://localhost:1420/?update     a new version has downloaded: the Update button beside tug's name and its
//                                     "Restart tug to update?" confirm (&updatebusy: held, as during a call)
//   http://localhost:1420/?updatecheck   updates set up, nothing found yet: Settings › About › Check for updates
//                                     finds a version and downloads it
//   http://localhost:1420/?updateportable   the portable exe with a new version out: "Update available — Download"
//   (no flag)                         updates aren't set up for this build: Settings › About says so

import { mockIPC } from "@tauri-apps/api/mocks";
import { emit } from "@tauri-apps/api/event";
import { RELEASE_NOTES } from "./whatsNew";
import { backupMock, seedImported } from "./devMockBackup";
import type { CallRecord, CodeHotkeyStatus, VoiceStatus, Contact, DevToolsStatus, DeviceStatus, FocusState, PcAudioStatus, DiscoveredDevice, TugboatQr, TugboatStatus, NowPlaying, PhoneNotification, RepeatMode, ShareState, SetupStep, SmsMessage, SpotifyAlbum, SpotifyArtist, SpotifyDevice, SpotifyPlayer, SpotifyPlaylist, SpotifyStatus, SpotifyTrack, StepState, ToastSpec, UpdateStatus } from "../types/protocol";

const params = new URLSearchParams(location.search);
const setup = params.has("setup");
// ?slow: setup at a real phone's pace (the scripted one is several times faster than Bluetooth).
const slow = params.has("slow");
const pace = slow ? 3 : 1;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
/** A moment of setup, as the backend's `setup-progress` event reports it. */
const setupMoment = (step: SetupStep, state: StepState, count: number | null = null, of: number | null = null) =>
  void emit("setup-progress", { step, state, count, of });
const leftover = params.has("leftover");
const latephone = params.has("latephone");
const forgotten = params.has("forgotten");
// Every first-run-like state: nothing (yet) connected, so the Feed is the Connect panel.
const noPhone = setup || leftover || latephone;
const noRepeat = params.has("norepeat");
const repeatIgnored = params.has("repeatignored");
// The model identifier the mock phone reports over its Device Information Service.
const model = params.has("nomodel") ? null : params.get("model") || "iPhone16,2";
// The mock reports the newest What's new version as the app version, so Settings › About and the
// card read the release being built. ?whatsnew also fakes an older last-seen version (below).
const whatsNewPreview = params.has("whatsnew");
const appVersion = RELEASE_NOTES[0].version;
// ?quickaction=new-message (tugboat, copy-code, game, settings): tug was started from that taskbar
// jump-list task, so it's waiting when the UI first takes quick actions. &again repeats it 4 s
// later, as a click on the task while tug is running would.
const quickActionWaiting: string[] = params.get("quickaction") ? [String(params.get("quickaction"))] : [];
// ?quicktext: see the list above.
const quickText = params.has("quicktext");
const now = Date.now();
const min = 60_000;

const flags = (f: Partial<PhoneNotification["flags"]> = {}) => ({
  silent: false,
  important: false,
  preExisting: false,
  positiveAction: false,
  negativeAction: true,
  ...f,
});

let nextId = 100;
function n(appId: string, appName: string | null, title: string, message: string, agoMin: number, extra: Partial<PhoneNotification> = {}): PhoneNotification {
  return {
    id: nextId--,
    appId,
    appName,
    category: "social",
    title,
    subtitle: "",
    message,
    postedAt: null,
    receivedAt: now - agoMin * min,
    flags: flags(),
    positiveLabel: "",
    negativeLabel: "Clear",
    removedAt: null,
    live: true,
    fresh: false,
    ...extra,
  };
}

const history: PhoneNotification[] = noPhone
  ? []
  : [
      n("com.apple.mobilephone", "Phone", "Mum", "Missed Call", 3, { category: "missedCall", flags: flags({ positiveAction: true }), positiveLabel: "Dial" }),
      n("com.apple.MobileSMS", "Messages", "Zoe", "omw, 10 mins 🚗", 1),
      n("com.apple.MobileSMS", "Messages", "Zoe", "did you see the photos I sent?", 4),
      n("com.apple.MobileSMS", "Messages", "Jane Doe", "Are we still meeting at 5? I can grab a table if you're running late.", 2),
      n("com.google.Gmail", "Gmail", "Google", "G-591204 is your Google verification code.", 6, { category: "email" }),
      n("net.whatsapp.WhatsApp", "WhatsApp", "Sam Okafor", "Sent you the slides, have a look before the call", 9),
      n("com.apple.MobileSMS", "Messages", "Jane Doe", "Also bring the charger 🙏", 14),
      n("com.apple.mobilecal", "Calendar", "Design review", "In 15 minutes · Room 4", 18, { category: "schedule" }),
      // Smart actions (lib/smartActions): an address and a number in a text get Open in Maps and
      // Copy number; a delivery app's parcel number and link get Track parcel and Open link.
      n("com.apple.MobileSMS", "Messages", "Chris Smith", "New place is 88 Larkspur Lane, Austin, TX 78701. Buzz 4B or call 555-010-0111 if the door's stuck", 8),
      n("com.example.Parcels", "Parcels", "Out for delivery", "Your USPS package 9400 1000 0000 0000 0000 00 arrives today by 8 PM. Details: example.com/p/9400", 16, { category: "other" }),
      n("com.hammerandchisel.discord", "Discord", "#release", "ci passed on main, tagging v0.4 now", 41),
      // Other chat apps stay in the Feed (tug can't reply to them), even from a name that also
      // texts you: Teams' Jane Doe never joins her Messages conversation. A WhatsApp code still
      // gets its Copy code chip.
      n("com.microsoft.skype.teams", "Teams", "Jane Doe", "Can you share the deck before standup?", 5),
      n("com.tinyspeck.chatlyio", "Slack", "#design", "Priya: new mocks are up in the channel", 11),
      n("net.whatsapp.WhatsApp", "WhatsApp", "Acme", "Your WhatsApp code: 384-221. Don't share this code with others.", 13),
      n("com.apple.mobilemail", "Mail", "Netlify", "Deploy succeeded for example-site", 66, { category: "email", removedAt: now - 30 * min, live: false }),
      n("net.whatsapp.WhatsApp", "WhatsApp", "Sam Okafor", "Running 5 late", 180, { live: false }),
      n("com.apple.MobileSMS", "Messages", "Jane Doe", "Booked for Thursday", 60 * 26, { live: false }),
      n("com.apple.MobileSMS", "Messages", "Zoe", "lol yes that's exactly what I meant", 60 * 25, { live: false, removedAt: now - 60 * 24 * min }),
      n("com.apple.Health", null, "Stand", "Time to stand! Stand and move for a minute.", 60 * 27, { category: "healthAndFitness", live: false }),
      n("com.apple.MobileSMS", "Messages", "Bank", "Your code is 482913. Don't share it with anyone.", 60 * 50, { live: false }),
      // Unknown senders (iOS titles them with the number): they land under Messages › Unknown
      // senders, without a badge. The short code's text carries a code, so it would still pop up.
      n("com.apple.MobileSMS", "Messages", "‪+1 (555) 013-2244‬", "Congrats! You've been selected for a $500 gift card. Reply YES to claim before midnight.", 7),
      n("com.apple.MobileSMS", "Messages", "72975", "Your Acme verification code is 731904. It expires in 10 minutes.", 12),
    ];

// ?welcomeback: back after 1 h 20 min away. The sample history's last hour (Zoe, Jane, Mum's missed
// call, a fresh and an old code, WhatsApp, Slack, Calendar...) plus a little more is what arrived
// meanwhile, so the Feed opens with the "Welcome back" card on top.
if (params.has("welcomeback") && !noPhone) {
  history.push(
    n("com.apple.MobileSMS", "Messages", "Priya", "Lunch tomorrow? The new place on Elm opens at 11:30", 47),
    n("com.apple.MobileSMS", "Messages", "Priya", "Or Friday works too", 46),
    n("com.apple.mobilephone", "Phone", "Chris Smith", "Missed Call", 58, { category: "missedCall", flags: flags({ positiveAction: true }), positiveLabel: "Dial" }),
    n("com.apple.Fitness", "Fitness", "Activity", "You're halfway to closing your Move ring.", 33, { category: "healthAndFitness" }),
  );
  // As if the person had just come back: once the history has loaded, the card for the last 80 min.
  const showCard = async (tries: number) => {
    const { useWelcomeBackStore } = await import("../stores/welcomeBack");
    const at = Date.now();
    if (!useWelcomeBackStore().cameBack({ since: at - 80 * min, until: at }) && tries > 0) setTimeout(() => void showCard(tries - 1), 300);
  };
  setTimeout(() => void showCard(10), 500);
}

// Mirrors the backend's reconnect sweep: anything no longer on the phone is cleared.
for (const x of history) if (!x.live && x.removedAt == null) x.removedAt = x.receivedAt + min;

const status: DeviceStatus = noPhone
  ? {
      radio: "on",
      peripheralSupported: true,
      advertising: "on",
      device: null,
      connection: "noDevice",
      battery: null,
      services: { notifications: false, media: false, battery: false, messages: false },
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
      textsPairing: "missing",
      textsDevice: null,
      liveTexts: "off",
    }
  : forgotten
  ? {
      // The bond lingers in Windows but the iPhone forgot this PC: disconnected, stale, no sharing.
      radio: "on",
      peripheralSupported: true,
      advertising: "on",
      device: { id: "mock", name: "Jordan's iPhone", model },
      connection: "disconnected",
      battery: null,
      services: { notifications: false, media: false, battery: false, messages: false },
      lastError: "iPhone is out of range or not connected",
      lastErrorAt: now - min,
      pairingStale: true,
      awaitingPhoneAllow: false,
      awaitingUnlock: false,
      reconnecting: false,
      // As seen on hardware: the link coming and going had already made it "away".
      away: true,
      messagesError: null,
      contactsError: null,
      contactsShared: false,
      contactsOff: false,
      textsPairing: "broken",
      textsDevice: "Jordan's iPhone",
      liveTexts: "off",
    }
  : {
      radio: "on",
      peripheralSupported: true,
      advertising: "on",
      device: { id: "mock", name: "Jordan's iPhone", model },
      connection: "connected",
      battery: params.has("battery") ? Number(params.get("battery")) : 76,
      // ?nudge: notifications work but the optional switches are off, so the Feed shows its
      // dismissible "Get more from tug" nudge (texts + names) without blocking the way in.
      services: { notifications: true, media: true, battery: true, messages: !params.has("nudge") },
      lastError: params.has("lasterror") ? "Couldn't advertise to the iPhone: the radio is busy" : null,
      lastErrorAt: params.has("lasterror") ? now - 4 * min : null,
      pairingStale: false,
      awaitingPhoneAllow: false,
      awaitingUnlock: false,
      reconnecting: false,
      messagesError: params.has("nudge") ? "the iPhone refused message access; turn on Show Notifications for this PC" : null,
      contactsError: params.has("nudge") ? "the iPhone refused contact access" : null,
      // Sharing contacts unless a scenario below says otherwise (?contactsoff, ?justpaired…).
      contactsShared: !params.has("nudge"),
      contactsOff: false,
      textsPairing: setup ? "missing" : params.has("textsbroken") ? "broken" : "ok",
      textsDevice: setup ? null : "Jordan's iPhone",
      liveTexts: params.has("livetexts") ? "active" : "off",
    };

// ?away: the phone is out of range. The sidebar keeps its name and last known model.
if (params.has("away") && status.device) {
  Object.assign(status, {
    connection: "disconnected",
    battery: null,
    services: { notifications: false, media: false, battery: false, messages: false },
    liveTexts: "off",
  } satisfies Partial<DeviceStatus>);
}

// Status-consistency scenarios: the switches card (Settings › iPhone), the health rows above it and
// the sidebar must all agree in each.
//   ?justpaired   texts just opened, Sync Contacts not answered yet: "Checking…" (≤ 60 s, then a
//                 plain "No answer yet"), never forever
//   ?contactsoff  re-paired: Sync Contacts off on the phone (empty phonebooks), names saved from
//                 before still show. ?contactsoff&flip: the next check ("Check again") finds it on
//   ?textsoff     Show Notifications off (the phone refused message access)
//   ?textsmissing no texts pairing made on this PC yet
//   ?radiooff     Bluetooth turned off in Windows while a relink was under way
if (status.device && !forgotten) {
  if (params.has("justpaired")) Object.assign(status, { contactsShared: false, contactsOff: false });
  if (params.has("contactsoff")) Object.assign(status, { contactsShared: false, contactsOff: true });
  if (params.has("textsoff")) {
    Object.assign(status, {
      services: { ...status.services, messages: false },
      messagesError: "the iPhone refused message access; turn on Show Notifications for this PC",
      contactsShared: false,
    });
  }
  if (params.has("textsmissing")) {
    Object.assign(status, { services: { ...status.services, messages: false }, textsPairing: "missing", textsDevice: null, contactsShared: false });
  }
  if (params.has("radiooff")) {
    Object.assign(status, {
      radio: "off",
      connection: "connecting",
      reconnecting: false,
      battery: null,
      services: { notifications: false, media: false, battery: false, messages: false },
      contactsShared: false,
    } satisfies Partial<DeviceStatus>);
  }
}

// ?applemusic swaps Spotify for Apple Music, which lists skip ±15 s and Like/Dislike over AMS
// (and no working repeat), so those controls can be reviewed in the browser.
// ?albumart plays Apple Music too, so the card's art comes from the catalog lookup (mocked below).
const albumArtTour = params.has("albumart");
const appleMusic = params.has("applemusic") || albumArtTour;
// ?speaker: Spotify on the phone is playing on a Spotify Connect speaker. The phone then reports the
// title as "Song • Artist" and the artist as "Listening on <speaker>" (seen on a real iPhone).
const onSpeaker = params.has("speaker") && !appleMusic;
// ?novolume: a player that doesn't report its volume, so the Now Playing volume bar stays hidden.
const noVolume = params.has("novolume");
const nowPlaying: NowPlaying = noPhone || forgotten
  ? { player: null, state: "unknown", rate: null, elapsed: null, elapsedAt: null, volume: null, title: null, artist: null, album: null, duration: null, repeat: null, available: [] }
  : {
      player: appleMusic ? "Apple Music" : "Spotify",
      state: "playing",
      rate: 1,
      elapsed: 74,
      elapsedAt: now,
      // On the phone's 1/16 grid, like the values a real iPhone reports ("0.625").
      volume: noVolume ? null : 0.625,
      title: onSpeaker ? "Teardrop • Massive Attack" : "Teardrop",
      artist: onSpeaker ? "Listening on Kitchen speaker" : "Massive Attack",
      album: onSpeaker ? null : "Mezzanine",
      duration: 330,
      repeat: "off",
      available: [
        "play",
        "pause",
        "togglePlayPause",
        "nextTrack",
        "previousTrack",
        "volumeUp",
        "volumeDown",
        // Both players offer skip ±15 s; Apple Music adds Like/Dislike.
        "skipForward",
        "skipBackward",
        ...(appleMusic ? (["likeTrack", "dislikeTrack"] as const) : []),
        ...(noRepeat ? [] : (["advanceRepeatMode"] as const)),
      ],
    };

// ?albumart: Next and Previous step through made-up albums whose covers (from the mocked catalog
// lookup below) are light, dark, vivid and grey, then one the catalog doesn't know (the placeholder).
const tourTracks = [
  { title: "Morning Paper", artist: "The Lanterns", album: "Paper Lanterns" },
  { title: "Undertow", artist: "Harbour Lights", album: "Night Swim" },
  { title: "Wildfire", artist: "Coral Avenue", album: "Ember (Deluxe Edition)" },
  { title: "Static", artist: "Grey Room", album: "Concrete" },
  { title: "Lost Song", artist: "Nobody Known", album: "Unreleased Demos" },
];
let tourAt = 0;
if (albumArtTour && nowPlaying.title) Object.assign(nowPlaying, tourTracks[0]);
function stepTour(by: number) {
  tourAt = (tourAt + by + tourTracks.length) % tourTracks.length;
  Object.assign(nowPlaying, tourTracks[tourAt], { elapsed: 0, elapsedAt: Date.now() });
}
/** A made-up 600 px cover: a diagonal gradient with a disc, as an SVG data URI. */
function mockCover(from: string, to: string, disc: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="380" cy="360" r="150" fill="${disc}"/><circle cx="380" cy="360" r="28" fill="${from}"/></svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
const mockCovers: Record<string, string | null> = {
  "paper lanterns": mockCover("#f6efd9", "#efe2bb", "#e0a83a"),
  "night swim": mockCover("#0d1b2e", "#13284a", "#2fb5a8"),
  "ember (deluxe edition)": mockCover("#c0261b", "#ef6a1f", "#ffd23f"),
  concrete: mockCover("#8a8a8a", "#5e5e5e", "#d0d0d0"),
  mezzanine: mockCover("#1c1426", "#3b2350", "#b04a7a"),
  "unreleased demos": null,
};

// A connected keyboard listed first: the Connect panel must still offer only iPhones. In ?setup the
// iPhone arrives nameless (shown as "iPhone" right away, named in place a moment later), alongside an
// old bond for another phone that belongs under "Paired before".
const discovered: DiscoveredDevice[] = setup
  ? [
      { id: "k", name: "Keychron K3", transport: "le", paired: true, connected: true, canPair: false, kind: "accessory" },
      { id: "a", name: "", transport: "classic", paired: false, connected: false, canPair: true, kind: "phone" },
      { id: "old", name: "Old iPhone", transport: "classic", paired: true, connected: false, canPair: false, kind: "phone" },
    ]
  : leftover
  ? // A fresh install with both bonds of a previous iPhone still paired in Windows (same name).
    [
      { id: "k", name: "Keychron K3", transport: "le", paired: true, connected: true, canPair: false, kind: "accessory" },
      { id: "le", name: "Jordan's iPhone", transport: "le", paired: true, connected: false, canPair: false, kind: "phone" },
      { id: "classic", name: "Jordan's iPhone", transport: "classic", paired: true, connected: false, canPair: false, kind: "phone" },
    ]
  : latephone
  ? // The iPhone isn't discoverable yet; it appears after a rescan (see rescan_discovery below).
    [{ id: "k", name: "Keychron K3", transport: "le", paired: true, connected: true, canPair: false, kind: "accessory" }]
  : [
      { id: "k", name: "Keychron K3", transport: "le", paired: true, connected: true, canPair: false, kind: "accessory" },
      { id: "a", name: "Jordan's iPhone", transport: "le", paired: false, connected: true, canPair: true, kind: "phone" },
      { id: "b", name: "WH-1000XM5", transport: "classic", paired: true, connected: false, canPair: false, kind: "accessory" },
      { id: "c", name: "LE-Bose Flex", transport: "le", paired: false, connected: false, canPair: true, kind: "accessory" },
    ];
// The same discovery list once the iPhone's name has filled in (emitted a couple of seconds later).
const namedLater: DiscoveredDevice[] | null = setup
  ? discovered.map((d) => (d.id === "a" ? { ...d, name: "Jordan's iPhone" } : d))
  : null;

// seenSince 0: everything still on the phone counts as new, so badges show in the preview.
// Message access (MAP): Zoe's texts, including ones read in the open chat that
// never became notifications, plus a reply sent from tug.
const ZOE = "+13025550142";
const contacts: Contact[] = noPhone
  ? []
  : [
      { address: ZOE, name: "Zoe" },
      { address: "+12145550199", name: "Priya" },
      { address: "+19725550111", name: "Chris Smith" },
    ];
let nextMsg = 1;
const sms = (
  direction: "in" | "out",
  body: string,
  agoMin: number,
  address = ZOE,
  contactName: string | null = "Zoe",
  msgType: string | null = "IM",
): SmsMessage => ({
  id: nextMsg++,
  source: "iphone-map",
  direction,
  address,
  contactName,
  body,
  sentAt: null,
  receivedAt: now - agoMin * min,
  status: direction === "in" ? "received" : "accepted",
  msgType,
  gapBefore: false,
});
const messages: SmsMessage[] = noPhone
  ? []
  : [
      // Zoe is on iMessage (IM → blue); the spammer and short code are plain texts (SMS → green),
      // so the dev view shows the blue/green tinting when the phone distinguishes them.
      sms("in", "are you coming tonight?", 40),
      sms("out", "yeah! leaving soon", 38),
      // Smart actions in a bubble (lib/smartActions): the parcel number tracks on UPS and the link
      // opens, inline in the text.
      sms("in", "sent you the shoes 👟 tracking 1Z999AA10123456784, should land Thu. receipt's at example.com/orders/1042", 20),
      // Photos arrive as words over MAP ("Attachment: 2 Photos"); the thread shows photo chips.
      sms("in", "Attachment: 2 Photos", 6),
      sms("in", "the view from up here\nAttachment: 1 Photo", 5),
      sms("in", "did you see the photos I sent?", 4),
      sms("in", "omw, 10 mins 🚗", 1),
      // The spammer's earlier text, read over MAP: same conversation as their notification.
      sms("in", "Final notice: your car warranty is about to expire. Call now.", 60 * 3, "+15550132244", null, "SMS_GSM"),
      // A code that arrived as a text with no notification (the iPhone showed no banner): it shows
      // in the Feed with Copy code, even though the short code is an unknown sender.
      sms("in", "480579 is your Amazon OTP. Do not share it with anyone.", 2, "98626", null, "SMS_GSM"),
    ];
// Full message history from an iPhone backup (devMockBackup.ts: ?backup, &imported, &none, &heif).
const backupCtx = { messages, nextId: () => nextMsg++, zoe: ZOE };
seedImported(backupCtx);

// Recents (PBAP call history): phone-local times, newest first, as the iPhone sends them.
const localIso = (agoMin: number) => {
  const d = new Date(now - agoMin * min);
  return new Date(d.getTime() - d.getTimezoneOffset() * min).toISOString().slice(0, 19);
};
const calls: CallRecord[] = noPhone
  ? []
  : [
      { direction: "missed", name: "Mum", number: "+19725550123", at: localIso(3) },
      { direction: "outgoing", name: "Zoe", number: ZOE, at: localIso(52) },
      { direction: "incoming", name: null, number: "+12145550199", at: localIso(130) },
      { direction: "missed", name: null, number: null, at: localIso(60 * 20) },
      { direction: "incoming", name: "Jane Doe", number: "+14695550188", at: localIso(60 * 26) },
      { direction: "outgoing", name: null, number: "+18005550100", at: localIso(60 * 50) },
    ];

const settings: Record<string, string> = {
  advertise: "true",
  "ui.toasts": "true",
  "ui.seenSince": "0",
  // Quiet hours, VIPs and a mute, so Settings › Notifications has something to show in the browser.
  "ui.quietHours": setup ? "" : JSON.stringify({ enabled: true, start: "22:00", end: "07:00", days: [0, 1, 2, 3, 4] }),
  "ui.vips": setup ? "" : JSON.stringify([ZOE]),
  "ui.mutedApps": setup ? "" : JSON.stringify(["com.burbn.instagram"]),
};
// ?whatsnew: an older last-seen version so the card greets you on launch (the newest entry + a collapsed one).
// Otherwise record the current version, as a returning user would have, so it doesn't pop every run.
if (whatsNewPreview) settings["ui.lastSeenVersion"] = RELEASE_NOTES[2]?.version ?? "0.0.0";
else if (!setup) settings["ui.lastSeenVersion"] = appVersion;
// ?quicktext: the owner switched quick text on (it's off by default).
if (quickText) settings["ui.quickTextHotkey"] = "true";
let autostart = false;
// ?focus: Focus mode switched on, and no quiet hours in the way of the summary at night.
const focusPreview = params.has("focus") && !noPhone;
if (focusPreview) {
  settings["ui.focus"] = JSON.stringify({ enabled: true, fullScreen: true, meetings: true, coding: false });
  settings["ui.quietHours"] = "";
}
/** What focus_mode/ last said (see the ?focus timeline below). */
const focusState: FocusState = { active: false, reason: null };

// Spotify connector: connected by default so its UI can be reviewed in the browser; ?spotifyoff
// starts it disconnected (to see Settings › Connectors and the empty states).
const spotifyState: SpotifyStatus = {
  connected: !noPhone && !params.has("spotifyoff"),
  account: !noPhone && !params.has("spotifyoff") ? "Jordan Lee" : null,
  // ?spotifyreconnect: connected before tug asked for the Your top / Recent / Add to playlist scopes.
  needsReconnect: params.has("spotifyreconnect"),
};
const artSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="6" fill="#1db954"/><circle cx="24" cy="44" r="7" fill="#0b2e18"/><rect x="29" y="18" width="6" height="26" fill="#0b2e18"/><path d="M35 18 L52 14 V22 L35 26 Z" fill="#0b2e18"/></svg>';
const spotifyPlayer: SpotifyPlayer = {
  isPlaying: true,
  shuffle: false,
  repeat: "off",
  saved: false,
  albumArt: `data:image/svg+xml;base64,${btoa(artSvg)}`,
  trackUri: "spotify:track:mock123",
  // The same song as the mock Now Playing, so the Like button and art show.
  trackName: "Teardrop",
  trackArtists: "Massive Attack",
  deviceId: onSpeaker ? "spk" : "phone",
  deviceName: onSpeaker ? "Kitchen speaker" : "Jordan's iPhone",
  deviceKind: onSpeaker ? "Speaker" : "Smartphone",
};
const img = (seed: string) => `https://i.scdn.co/mock/${encodeURIComponent(seed)}`;
const spotifyPlaylists: SpotifyPlaylist[] = [
  { uri: "spotify:playlist:1", id: "1", name: "Deep Focus", owner: "Spotify", trackCount: 120, imageUrl: img("Deep Focus"), owned: false },
  { uri: "spotify:playlist:2", id: "2", name: "Morning Run", owner: "Jordan", trackCount: 42, imageUrl: img("Morning Run"), owned: true },
  { uri: "spotify:playlist:3", id: "3", name: "Discover Weekly", owner: "Spotify", trackCount: 30, imageUrl: img("Discover Weekly"), owned: false },
  { uri: "spotify:playlist:4", id: "4", name: "Coding Flow", owner: "Jordan", trackCount: 88, imageUrl: img("Coding Flow"), owned: true },
  { uri: "spotify:playlist:5", id: "5", name: "Rainy Day Jazz", owner: "Jordan", trackCount: 61, imageUrl: img("Rainy Day Jazz"), owned: true },
];

// A small catalogue so every panel tab/view renders in the browser. Searching filters it by name.
const mockArtist = (id: string, name: string): SpotifyArtist => ({ uri: `spotify:artist:${id}`, id, name, imageUrl: img(`artist ${name}`) });
const mockAlbum = (id: string, name: string, artists: string, year: string, total: number): SpotifyAlbum => ({
  uri: `spotify:album:${id}`,
  id,
  name,
  artists,
  imageUrl: img(`album ${name}`),
  totalTracks: total,
  year,
});
const mockTrack = (id: string, name: string, artists: string, album: string, ms: number, albumId = id, artistId = id): SpotifyTrack => ({
  uri: `spotify:track:${id}`,
  name,
  artists,
  artistUri: `spotify:artist:${artistId}`,
  album,
  albumUri: `spotify:album:${albumId}`,
  imageUrl: img(`album ${album}`),
  durationMs: ms,
});

const catalogueTracks: SpotifyTrack[] = [
  mockTrack("t1", "Teardrop", "Massive Attack", "Mezzanine", 330000, "mz", "ma"),
  mockTrack("t2", "Angel", "Massive Attack", "Mezzanine", 379000, "mz", "ma"),
  mockTrack("t3", "Midnight City", "M83", "Hurry Up, We're Dreaming", 244000, "m83", "m83a"),
  mockTrack("t4", "Nightcall", "Kavinsky", "OutRun", 258000, "or", "kav"),
  mockTrack("t5", "Redbone", "Childish Gambino", "Awaken, My Love!", 327000, "aml", "cg"),
  mockTrack("t6", "Flume", "Bon Iver", "For Emma, Forever Ago", 199000, "fe", "bi"),
  mockTrack("t7", "Runaway", "Kanye West", "My Beautiful Dark Twisted Fantasy", 548000, "mbdtf", "kw"),
  mockTrack("t8", "Teardrops", "Bring Me The Horizon", "Post Human", 210000, "ph", "bmth"),
];
const catalogueAlbums: SpotifyAlbum[] = [
  mockAlbum("mz", "Mezzanine", "Massive Attack", "1998", 11),
  mockAlbum("m83", "Hurry Up, We're Dreaming", "M83", "2011", 22),
  mockAlbum("aml", "Awaken, My Love!", "Childish Gambino", "2016", 11),
];
const catalogueArtists: SpotifyArtist[] = [
  mockArtist("ma", "Massive Attack"),
  mockArtist("m83a", "M83"),
  mockArtist("cg", "Childish Gambino"),
];
const spotifyDevices: SpotifyDevice[] = [
  { id: "phone", name: "Jordan's iPhone", kind: "Smartphone", isActive: !onSpeaker },
  { id: "pc", name: "Spotify on this PC", kind: "Computer", isActive: false },
  { id: "spk", name: "Kitchen speaker", kind: "Speaker", isActive: onSpeaker },
];

// ?heavy: a phone with a long history, for performance work — ~2,000 texts across ~60
// conversations (33 of them saved contacts), ~500 notifications over the last week (a good share
// still on the phone), a long call list, Spotify playing and the weather card on. Made-up people
// and 555-01xx numbers only; the same data every load (a seeded generator), so runs compare.
if (params.has("heavy") && !noPhone) {
  let seed = 12345;
  const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const FIRST = ["Alex", "Bea", "Cal", "Dana", "Eli", "Fay", "Gus", "Hana", "Ivo", "Jo", "Kai", "Lena", "Max", "Nia", "Oli", "Pia", "Quin", "Rae", "Sol", "Tess", "Uma", "Vic", "Wren", "Xan", "Yara", "Zed", "Ana", "Ben", "Cleo", "Dev", "Ezra", "Finn", "Gia"];
  const LINES = [
    "are you around later?",
    "haha yes",
    "can you send me that link again",
    "running 10 late, sorry!",
    "did you see the game last night",
    "👍",
    "ok sounds good",
    "what time works for you tomorrow?",
    "I'll bring snacks",
    "thanks so much, really appreciate it",
    "lol",
    "call me when you get a sec",
    "on my way",
    "Can you pick up milk on the way home? And maybe some bread if they have the good kind.",
    "Happy birthday!! 🎉",
    "where did we park",
  ];
  const people = Array.from({ length: 60 }, (_, i) => ({
    // Area codes vary so every number stays in the 555-01xx range.
    address: `+1${["302", "214", "972", "469", "817", "512"][i % 6]}55501${String(10 + Math.floor(i / 6)).padStart(2, "0")}`,
    name: i < FIRST.length ? `${FIRST[i]} ${String.fromCharCode(65 + (i % 26))}.` : null,
  }));
  contacts.splice(0, contacts.length, ...people.flatMap((p) => (p.name ? [{ address: p.address, name: p.name }] : [])));
  // Texts: a few busy conversations and a long tail, spread over ~10 days, oldest first.
  const texts: SmsMessage[] = [];
  for (let i = 0; i < 2000; i++) {
    const p = people[Math.floor(rand() ** 2.2 * people.length)];
    texts.push(sms(rand() < 0.4 ? "out" : "in", pick(LINES), rand() * 60 * 24 * 10, p.address, p.name, "IM"));
  }
  texts.sort((a, b) => a.receivedAt - b.receivedAt);
  texts.forEach((m, i) => (m.id = 1000 + i));
  messages.splice(0, messages.length, ...texts);
  // Notifications: texts from the same people, plus the usual app noise. Ids rise with time.
  const APPS: Array<[string, string, string[]]> = [
    ["net.whatsapp.WhatsApp", "WhatsApp", ["Sent a photo", "voice message", "see you there"]],
    ["com.google.Gmail", "Gmail", ["Your receipt from Example Store", "Weekly digest", "Invitation: Planning sync"]],
    ["com.tinyspeck.chatlyio", "Slack", ["#general: standup in 5", "#dev: build is green", "DM: got a minute?"]],
    ["com.apple.mobilecal", "Calendar", ["In 15 minutes · Room 4", "Tomorrow · Dentist"]],
    ["com.burbn.instagram", "Instagram", ["liked your photo", "started following you"]],
    ["com.apple.news", "News", ["Top stories this morning", "Weather alert for your area"]],
  ];
  const notes: PhoneNotification[] = [];
  for (let i = 0; i < 500; i++) {
    const ago = rand() * 60 * 24 * 7;
    const isText = rand() < 0.45;
    const person = people[Math.floor(rand() ** 2 * people.length)];
    const [appId, appName, bodies] = isText ? ["com.apple.MobileSMS", "Messages", LINES] : pick(APPS);
    const title = isText ? (person.name ?? formatMockNumber(person.address)) : appId === "net.whatsapp.WhatsApp" ? pick(FIRST) : appName;
    const live = ago < 60 * 24 * 2 && rand() < 0.7;
    notes.push(n(appId, appName, title, pick(bodies), ago, { live, removedAt: live ? null : now - ago * min + min }));
  }
  notes.sort((a, b) => b.receivedAt - a.receivedAt);
  notes.forEach((x, i) => (x.id = 20000 - i));
  history.splice(0, history.length, ...notes);
  calls.splice(
    0,
    calls.length,
    ...Array.from({ length: 120 }, (_, i): CallRecord => {
      const p = pick(people);
      return { direction: pick(["incoming", "outgoing", "missed"] as const), name: p.name, number: p.address, at: localIso(i * 47 + 3) };
    }),
  );
  // The weather card on (Open-Meteo, fetched from the browser like the app does).
  settings["ui.weather"] = JSON.stringify({ name: "Dallas, Texas", latitude: 32.78, longitude: -96.8 });
}
/** "+13025550142" → "(302) 555-0142", the way iOS titles a sender it has no name for. */
function formatMockNumber(address: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(address);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : address;
}

// ?setup: a scripted first run, so onboarding can be walked end to end in a browser.
// Pair → PIN → connected → the iPhone's three switches come on one by one → a first
// notification arrives.
let finishPairing: ((ok: boolean) => void) | null = null;
function simulateConnect(id: string) {
  const name = (namedLater ?? discovered).find((d) => d.id === id)?.name || "Jordan's iPhone";
  const send = () => void emit("device-status", { ...status, services: { ...status.services } });
  // The model arrives a moment after connecting (read once the services are up).
  status.device = { id, name, model: null };
  status.connection = "connecting";
  // On a fresh bond iOS holds the ANCS subscribe open until "Allow" is tapped: the UI should
  // prompt to look at the phone during this window.
  // The phone has to be reached before it can ask for Allow.
  status.awaitingPhoneAllow = false;
  send();
  setupMoment("linking", "started");
  // Each step also says so as it happens (`setup-progress`), the way the backend does. `pace`
  // stretches it all to a real phone's speed under ?slow.
  const at = (ms: number, fn: () => void) => setTimeout(fn, ms * pace);
  at(450, () => {
    status.awaitingPhoneAllow = true;
    send();
    setupMoment("linking", "done");
    setupMoment("allow", "started");
  });
  // The real order: connected, Share System Notifications switched on, then the Texts step's
  // Windows pairing (the phone asks for its switch), Show Notifications, Sync Contacts.
  at(900, () => {
    setupMoment("allow", "done");
    setupMoment("media", "done");
    setupMoment("battery", "done");
    status.connection = "connected";
    status.awaitingPhoneAllow = false;
    status.battery = 76;
    status.services = { ...status.services, media: true, battery: true };
    send();
  });
  at(2400, () => {
    status.services = { ...status.services, notifications: true };
    if (status.device) status.device = { ...status.device, model };
    send();
  });
  at(8000, () => {
    status.messagesError = "the iPhone refused message access; turn on Show Notifications for this PC";
    status.textsPairing = "ok";
    status.textsDevice = "Jordan's iPhone";
    send();
    setupMoment("texts", "started");
    setupMoment("texts", "failed");
  });
  at(9700, () => setupMoment("texts", "started"));
  at(10500, () => {
    status.messagesError = null;
    status.services = { ...status.services, messages: true };
    send();
    setupMoment("texts", "done");
  });
  at(11000, () => setupMoment("inbox", "done", 10));
  at(12000, () => {
    contacts.push({ address: ZOE, name: "Zoe" }, { address: "+12145550199", name: "Priya" });
    void emit("contacts", [...contacts]);
    setupMoment("contacts", "done", contacts.length);
  });
  at(12600, () => {
    setupMoment("calls", "done", 3);
    setupMoment("photos", "started");
  });
  at(15000, () => setupMoment("photos", "done", 2));
  at(16000, () => {
    const first = n("com.apple.MobileSMS", "Messages", "Zoe", "hey! is this thing on? 👋", 0);
    first.id = 500;
    first.receivedAt = Date.now();
    history.unshift(first);
    void emit("notification", first);
  });
}

// --- Tugboat (?tugboat, ?tugboatwait, ?tugboatnonet; the older ?drop… names still work) ---
/** A QR-looking pattern (finder squares + scattered modules); the real one comes from Rust. */
function mockQr(size = 33): TugboatQr {
  const dark = (x: number, y: number) => {
    for (const [fx, fy] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
      const dx = x - fx;
      const dy = y - fy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
        const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        return ring !== 2;
      }
      if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) return false;
    }
    return ((x * 7919 + y * 104729 + x * y * 31) % 11) < 5;
  };
  let path = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (dark(x, y)) path += `M${x} ${y}h1v1h-1z`;
  return { size, path };
}
const dropFolder = "C:\\Users\\Dave\\Pictures\\Tugboat";
const dropOn = params.has("tugboat") || params.has("drop");
const dropWait = params.has("tugboatwait") || params.has("dropwait");
const dropNoNet = params.has("tugboatnonet") || params.has("dropnonet");
const dropClip = params.has("tugboatclip");
const dropState: TugboatStatus = {
  phase: "off",
  url: null,
  address: null,
  qr: null,
  guestUrl: null,
  guestQr: null,
  phone: null,
  phoneActive: false,
  folder: dropFolder,
  // `&cfa`: Windows Security's Controlled folder access refused Pictures (files go to Downloads).
  folderBlock: params.has("cfa") ? "fallback" : null,
  incoming: [],
  outgoing: [],
  texts: [],
  sentText: null,
  sending: false,
  receiving: false,
  ended: null,
  clip: null,
  held: null,
};
const sendDrop = () => void emit("tugboat-status", structuredClone(dropState));
function startDrop() {
  if (dropState.phase !== "off") return;
  const nonet = dropNoNet;
  Object.assign(dropState, {
    phase: nonet ? "noNetwork" : dropOn ? "connected" : "waiting",
    url: nonet ? null : "http://192.168.1.20:53211/#q8Z3xR0aLk2mVb7nTe4WcA",
    address: nonet ? null : "192.168.1.20:53211",
    qr: nonet ? null : mockQr(),
    ended: null,
  });
  if (!dropOn) return;
  Object.assign(dropState, {
    // &android: the same session from an Android phone (Chrome or Samsung Internet).
    phone: params.has("android") ? "Android phone" : "iPhone",
    phoneActive: true,
    texts: [{ id: 1, text: "https://maps.app.goo.gl/x7Qp — north entrance, 7:30", at: now - 2 * min }],
    outgoing: [
      { id: "o1", name: "Boarding pass.pdf", size: 184_320, downloads: 1 },
      { id: "o2", name: "Holiday slideshow.mp4", size: 412_000_000, downloads: 0 },
    ],
    incoming: [
      { id: "i3", name: "IMG_4023.MOV", size: 268_000_000, received: 0, done: false, path: null, at: now },
      { id: "i2", name: "IMG_4022.HEIC", size: 2_481_152, received: 2_481_152, done: true, path: `${dropFolder}\\IMG_4022.HEIC`, at: now - min },
      { id: "i1", name: "IMG_4021.HEIC", size: 3_102_200, received: 3_102_200, done: true, path: `${dropFolder}\\IMG_4021.HEIC`, at: now - min },
    ],
  });
  // The video arrives over ~20 s.
  const tick = window.setInterval(() => {
    const v = dropState.incoming[0];
    if (dropState.phase === "off" || !v) return window.clearInterval(tick);
    v.received = Math.min(v.size, v.received + 14_000_000);
    if (v.received >= v.size) {
      Object.assign(v, { done: true, path: `${dropFolder}\\${v.name}` });
      window.clearInterval(tick);
    }
    sendDrop();
  }, 1000);
}
/** "Send clipboard to iPhone": waits for the phone (one scans the code after 4 s if none is there),
 * which takes it a second later. Only then does it say the phone has it, like the real one. */
let clipTimers: number[] = [];
function sendClipboardMock() {
  startDrop();
  clipTimers.forEach((t) => window.clearTimeout(t));
  clipTimers = [];
  const id = (dropState.clip?.id ?? 0) + 1;
  dropState.clip = { id, kind: "text", state: "waiting", expiresAt: Date.now() + 120_000 };
  const deliver = () => {
    if (dropState.clip?.id !== id || dropState.phase === "off") return;
    dropState.clip = { ...dropState.clip, state: "delivered" };
    sendDrop();
    void emit("tugboat-clip", { kind: "text", state: "delivered" });
  };
  if (dropState.phase === "connected" && dropState.phoneActive) clipTimers.push(window.setTimeout(deliver, 1200));
  else {
    clipTimers.push(
      window.setTimeout(() => {
        if (dropState.phase === "off") return;
        Object.assign(dropState, { phase: "connected", phone: "iPhone", phoneActive: true });
        sendDrop();
      }, 4000),
      window.setTimeout(deliver, 5000),
    );
  }
}
if (dropClip) {
  setTimeout(async () => {
    const { useTugboatStore } = await import("../stores/tugboat");
    void useTugboatStore().sendClipboard();
  }, 400);
}
if (dropOn || dropWait || dropNoNet) {
  setTimeout(async () => {
    const { useTugboatStore } = await import("../stores/tugboat");
    void useTugboatStore().show();
  }, 400);
}

// --- Tugboat Run (?game, ?gamephone, ?game2p) ---
// ?game opens the game. ?gamephone also opens "Use your phone as a controller": Tugboat shows its
// code, a phone scans it 1.5 s later, its controller connects a second after that, presses Boost
// (which starts the run) and steers in slow S-bends until the game closes the channel.
// ?game2p opens Two players and adds phones: the first phone joins at 1.5 s, the second at 3 s,
// the first presses Boost (starting the race) and both steer; add &p2drop and the second phone goes
// quiet 10 s into the race ("Player 2 disconnected — waiting…").
// The daily challenge's weather: &weather=rain, snow, night, windy, storm or off (a made-up forecast
// for the preview only, so the start screen and the water can be checked without real weather).
// Harbor Stack has the same scenarios: ?stack, ?stackphone (the phone presses Drop every 1.6 s,
// which starts the game and then stacks; a nudge now and then), ?stack2p (&p2drop) for a
// stack-off. So does Desk Derby: ?derby, ?derbyphone (the phone holds Drift for a moment, which
// starts the race, then weaves with the slider and drifts now and then), ?derby2p (&p2drop) for
// head to head. ?games opens the games picker.
let padOpen = false;
let padPlayers = 1;
/** The game that opened the controller (each game hears only its own button, like the PC). */
let padGame = "tugboat-run";
const padScripts: number[] = [];
const padTimers: number[] = [];
const stackGame = params.has("stack") || params.has("stackphone") || params.has("stack2p");
const derbyGame = params.has("derby") || params.has("derbyphone") || params.has("derby2p");
const twoPhones = params.has("game2p") || params.has("stack2p") || params.has("derby2p");
const phoneParam = params.has("gamephone") || params.has("stackphone") || params.has("derbyphone");
function padEvent(seat: 1 | 2, connected: boolean, steer: number, pressed: boolean) {
  const stack = padGame === "harbor-stack";
  return { seat, connected, steer: connected ? steer : 0, boost: connected && !stack && pressed, drop: connected && stack && pressed };
}
function phoneScript(seat: 1 | 2, phase: number, boosts: boolean) {
  const t0 = performance.now();
  let tick = 0;
  padScripts.push(
    window.setInterval(() => {
      const t = (performance.now() - t0) / 1000;
      tick++;
      if (padGame === "harbor-stack") {
        // Drop every 1.6 s (the first one starts the game), and nudge the crane now and then.
        const drop = (tick + phase * 4) % 16 < 2;
        const nudge = Math.sin(t * 0.7 + phase) > 0.8 ? -0.6 : 0;
        void emit("game-pad", padEvent(seat, true, nudge, drop));
        return;
      }
      if (padGame === "desk-derby") {
        // Desk Derby's Drift is the held button (boost on the wire): held at the start (which
        // starts the race), then for a second every four while weaving.
        const drift = boosts ? tick < 3 || tick % 40 > 30 : tick % 40 > 30;
        void emit("game-pad", padEvent(seat, true, Math.round(Math.sin(t * 0.9 + phase) * 70) / 100, drift));
        return;
      }
      // Boost for a moment at the start (starts the run) and every few seconds after.
      const boost = boosts ? tick % 30 < 3 : tick % 40 === 20;
      void emit("game-pad", padEvent(seat, true, Math.round(Math.sin(t * 1.3 + phase) * 80) / 100, boost));
    }, 100),
  );
}
/** The Player 2 code, while a two-player game asks for a second phone (made-up guest secret). */
function showGuestCode(on: boolean) {
  const live = on && dropState.url !== null;
  Object.assign(dropState, {
    guestUrl: live ? "http://192.168.1.20:53211/#g.Vqxkt-aRKhZYKPCr8ybaRQ" : null,
    guestQr: live ? mockQr(29) : null,
  });
}
function gamePadOpen(players: number, game: string) {
  padPlayers = players;
  padGame = game;
  if (padOpen) {
    showGuestCode(players === 2);
    sendDrop();
    return;
  }
  padOpen = true;
  startDrop();
  showGuestCode(players === 2);
  sendDrop();
  if (!phoneParam && !twoPhones) return;
  padTimers.push(
    window.setTimeout(() => {
      Object.assign(dropState, { phase: "connected", phone: "iPhone", phoneActive: true });
      sendDrop();
    }, 1500),
    window.setTimeout(() => phoneScript(1, 0, !twoPhones), 2500),
  );
  if (!twoPhones) return;
  padTimers.push(
    window.setTimeout(() => {
      if (padPlayers === 2) phoneScript(2, 2, false);
    }, 3000),
    // The first phone starts the race once both are in.
    window.setTimeout(() => void emit("game-pad", padEvent(1, true, 0, true)), 4200),
  );
  if (params.has("p2drop")) {
    padTimers.push(
      window.setTimeout(() => {
        window.clearInterval(padScripts.pop());
        void emit("game-pad", padEvent(2, false, 0, false));
      }, 14_000),
    );
  }
}
function gamePadClose() {
  padOpen = false;
  showGuestCode(false);
  sendDrop();
  for (const t of padTimers.splice(0)) window.clearTimeout(t);
  for (const s of padScripts.splice(0)) window.clearInterval(s);
  void emit("game-pad", padEvent(1, false, 0, false));
  void emit("game-pad", padEvent(2, false, 0, false));
}
const mockWeather = params.get("weather");
if (mockWeather && mockWeather !== "off") {
  const place = { name: "Springfield", latitude: 44.05, longitude: -123.02 };
  settings["ui.weather"] = JSON.stringify(place);
  const kind: Record<string, { code: number; day: boolean; wind: number; windDir: number }> = {
    rain: { code: 63, day: true, wind: 19, windDir: 250 },
    storm: { code: 95, day: true, wind: 45, windDir: 230 },
    snow: { code: 73, day: true, wind: 8, windDir: 20 },
    night: { code: 1, day: false, wind: 6, windDir: 180 },
    windy: { code: 2, day: true, wind: 38, windDir: 270 },
  };
  const k = kind[mockWeather] ?? kind.rain;
  const hour = new Date().toISOString().slice(0, 13);
  const forecast = {
    fetchedAt: Date.now(),
    now: { time: `${hour}:00`, temp: 9, feels: 7, code: k.code, day: k.day, wind: k.wind, windDir: k.windDir, humidity: 80 },
    hours: [],
    days: [],
  };
  // The weather store paints from its cache and skips the download while it's fresh.
  localStorage.setItem("tug.weather.v1", JSON.stringify({ place, forecast }));
} else if (mockWeather === "off") {
  settings["ui.weather"] = "off";
}
// ?harbor=day, dawn, dusk, night, rain, showers, snow, fog, storm or gale: the weather card's live
// harbor in that weather (a made-up forecast at this PC's clock, so any time of day works). Add
// &south for a place south of the equator, &battery=18 for "before you head out".
const harborKind = params.get("harbor");
if (harborKind !== null) {
  const place = { name: params.has("south") ? "Wellington, New Zealand" : "Portland, Oregon", latitude: params.has("south") ? -41.29 : 45.52, longitude: params.has("south") ? 174.78 : -122.68 };
  settings["ui.weather"] = JSON.stringify(place);
  const H = 3_600_000;
  const pad = (n: number) => String(n).padStart(2, "0");
  const local = (ms: number) => {
    const d = new Date(ms);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const t = Date.now();
  // When the sun rises and sets around now, for each kind: [hours to sunrise, hours to sunset].
  const sunAt: Record<string, [number, number]> = {
    day: [-4, 6], dawn: [-0.25, 11], dusk: [-11, 0.25], night: [-15, -3],
    rain: [-3, 7], showers: [-8.7, 2.1], snow: [-2, 6], fog: [-1.5, 8], storm: [-16, -2], gale: [-6, 4],
  };
  const kinds: Record<string, { code: number; wind: number; gusts: number; windDir: number; clouds: number; precip: number; temp: number; feels: number; q: number[] }> = {
    day: { code: 1, wind: 14, gusts: 22, windDir: 250, clouds: 20, precip: 0, temp: 18, feels: 18, q: [] },
    dawn: { code: 2, wind: 6, gusts: 9, windDir: 90, clouds: 40, precip: 0, temp: 8, feels: 6, q: [] },
    dusk: { code: 1, wind: 9, gusts: 14, windDir: 300, clouds: 25, precip: 0, temp: 14, feels: 13, q: [] },
    night: { code: 0, wind: 4, gusts: 7, windDir: 180, clouds: 5, precip: 0, temp: 7, feels: 5, q: [] },
    rain: { code: 63, wind: 22, gusts: 38, windDir: 225, clouds: 100, precip: 0.6, temp: 11, feels: 8, q: [0.6, 0.5, 0.4, 0.2, 0, 0, 0, 0] },
    showers: { code: 2, wind: 16, gusts: 28, windDir: 240, clouds: 55, precip: 0, temp: 13, feels: 11, q: [0, 0, 0, 0.3, 0.8, 0.4, 0, 0] },
    snow: { code: 73, wind: 11, gusts: 18, windDir: 20, clouds: 100, precip: 0.3, temp: -3, feels: -8, q: [0.3, 0.3, 0.4, 0.4, 0.3, 0.3, 0.2, 0.2] },
    fog: { code: 45, wind: 3, gusts: 5, windDir: 160, clouds: 90, precip: 0, temp: 6, feels: 5, q: [] },
    storm: { code: 95, wind: 42, gusts: 70, windDir: 230, clouds: 100, precip: 1.4, temp: 16, feels: 15, q: [1.4, 2.2, 1.5, 0.6, 0.1, 0, 0, 0] },
    gale: { code: 3, wind: 66, gusts: 90, windDir: 270, clouds: 85, precip: 0, temp: 9, feels: 3, q: [] },
  };
  const k = kinds[harborKind] ?? kinds.day;
  const [toRise, toSet] = sunAt[harborKind] ?? sunAt.day;
  const nowLocal = local(t);
  const quarter = Math.floor(t / (15 * 60_000)) * 15 * 60_000;
  const day = (i: number) => ({
    date: local(t + i * 24 * H).slice(0, 10),
    code: k.code,
    high: k.temp + 4,
    low: k.temp - 5,
    rain: k.q.length ? 80 : 10,
    sunrise: local(t + (toRise + i * 24) * H),
    sunset: local(t + (toSet + i * 24) * H),
  });
  const isDay = toRise <= 0 && toSet > 0;
  const forecast = {
    fetchedAt: t,
    now: { time: nowLocal, temp: k.temp, feels: k.feels, code: k.code, day: isDay, wind: k.wind, windDir: k.windDir, humidity: 80, clouds: k.clouds, gusts: k.gusts, precip: k.precip },
    hours: Array.from({ length: 24 }, (_, i) => ({ time: `${local(t + i * H).slice(0, 13)}:00`, temp: k.temp, code: k.code, day: isDay, rain: k.q.length ? 70 : 5 })),
    days: Array.from({ length: 7 }, (_, i) => day(i)),
    quarters: k.q.length ? k.q.map((precip, i) => ({ time: local(quarter + i * 15 * 60_000), precip })) : undefined,
  };
  localStorage.setItem("tug.weather.v1", JSON.stringify({ place, forecast }));
}
if (params.has("game") || params.has("gamephone") || twoPhones || stackGame || derbyGame || params.has("games")) {
  setTimeout(async () => {
    const { useGameStore } = await import("../stores/game");
    await useGameStore().show(params.has("games") ? "picker" : stackGame ? "harbor-stack" : derbyGame ? "desk-derby" : "tugboat-run");
    if (!phoneParam && !twoPhones) return;
    const click = (text: string) => Array.from(document.querySelectorAll("button")).find((b) => b.textContent?.includes(text))?.click();
    setTimeout(() => {
      if (twoPhones) click(stackGame ? "Stack-off" : derbyGame ? "Head to head" : "Two players");
      setTimeout(() => click(twoPhones ? "Use phones as controllers" : "Use your phone as a controller"), 100);
    }, 300);
  }, 400);
}

// --- Developer tools (?devtools, ?devconfirm) ---
const DEV_LABELS: Array<[DevToolsStatus["permissions"][number]["key"], string, boolean]> = [
  ["codes", "Verification codes", false],
  ["search", "Search texts and notifications", true],
  ["dev_notifications", "Developer notifications", true],
  ["tugboat_files", "Files from Tugboat", true],
  ["phone_status", "Phone status", true],
  ["media", "Music controls", false],
  ["send_text", "Send texts", false],
  ["tugboat_send", "Send files to your iPhone", params.has("devconfirmfiles")],
];
const devState: DevToolsStatus = {
  enabled: params.has("devtools") || params.has("devconfirm") || params.has("devconfirmfiles"),
  permissions: DEV_LABELS.map(([key, label, on]) => ({ key, label, on })),
  textsWithoutAsking: false,
  browserTextsWithoutAsking: false,
  clients: params.has("devtools")
    ? [
        { name: "Claude Code", kind: "mcp", lastUsed: Date.now() - 4 * 60_000 },
        { name: "Browser extension", kind: "browser", lastUsed: Date.now() - 40 * 60_000 },
        { name: "tug command", kind: "cli", lastUsed: Date.now() - 3 * 3_600_000 },
      ]
    : [],
  cliPath: "C:\\Users\\Jordan\\AppData\\Local\\tug\\bin\\tug.exe",
  cliDir: "C:\\Users\\Jordan\\AppData\\Local\\tug\\bin",
  onPath: false,
  bridgeRunning: true,
  pending: null,
};
const sendDev = () => {
  const copy = structuredClone(devState);
  void emit("devtools-status", copy);
  return copy;
};
if (params.has("devtools")) {
  setTimeout(async () => {
    const { useTugStore } = await import("../stores/tug");
    useTugStore().openSettings("developer");
  }, 400);
}
if (params.has("devconfirm")) {
  setTimeout(() => {
    devState.pending = {
      id: 1,
      kind: "text",
      tool: "Claude Code (an AI tool)",
      toName: "Zoe",
      toAddress: ZOE,
      message: "Running 10 minutes late, start without me!",
      expiresAt: Date.now() + 120_000,
    };
    void emit("devtools-confirm", structuredClone(devState.pending));
  }, 900);
}

// `tug boat report.pdf notes.txt` from an AI tool (?devconfirmfiles): the file card, and on Send,
// Tugboat's code with the files waiting for the phone.
if (params.has("devconfirmfiles")) {
  setTimeout(() => {
    devState.pending = {
      id: 2,
      kind: "files",
      tool: "Claude Code (an AI tool)",
      files: [
        { name: "report.pdf", size: 2_202_010, folder: "C:\\Users\\Jordan\\Projects\\harbor\\docs" },
        { name: "notes.txt", size: 1_804, folder: null },
      ],
      expiresAt: Date.now() + 120_000,
    };
    void emit("devtools-confirm", structuredClone(devState.pending));
  }, 900);
}
function holdFilesMock() {
  startDrop();
  Object.assign(dropState, { phase: "waiting", phone: null, phoneActive: false });
  dropState.outgoing.push(
    { id: "held1", name: "report.pdf", size: 2_202_010, downloads: 0 },
    { id: "held2", name: "notes.txt", size: 1_804, downloads: 0 },
  );
  dropState.held = { names: ["report.pdf", "notes.txt"], expiresAt: Date.now() + 120_000 };
  sendDrop();
  void emit("tugboat-dropped", []);
}

// Play iPhone audio on this PC (?pcaudio, ?pcaudiofail, ?pcaudiodrop, ?pcaudioold).
const pcAudio: PcAudioStatus = {
  supported: !params.has("pcaudioold"),
  state: params.has("pcaudio") && !noPhone ? "on" : "off",
  problem: null,
  auto: false,
};
let pcAttempt = 0;
const sendPc = () => {
  const copy = { ...pcAudio };
  void emit("pc-audio", copy);
  return copy;
};
function setPcAudio(on: boolean): PcAudioStatus {
  if (!on) {
    pcAttempt++;
    Object.assign(pcAudio, { state: "off", problem: null });
    return sendPc();
  }
  if (!pcAudio.supported || pcAudio.state !== "off") return { ...pcAudio };
  const attempt = ++pcAttempt;
  Object.assign(pcAudio, { state: "connecting", problem: null });
  setTimeout(() => {
    if (attempt !== pcAttempt) return; // stopped meanwhile
    if (params.has("pcaudiofail")) Object.assign(pcAudio, { state: "off", problem: "timedOut" });
    else pcAudio.state = "on";
    sendPc();
    if (params.has("pcaudiodrop") && pcAudio.state === "on") {
      setTimeout(() => {
        if (attempt !== pcAttempt) return;
        Object.assign(pcAudio, { state: "off", problem: "dropped" });
        sendPc();
      }, 6000);
    }
  }, params.has("pcaudiofail") ? 1500 : 1100);
  return sendPc();
}
// The type-the-code shortcut as the backend registered it at startup (default on, Ctrl+Shift+V).
// ?sharing: what share_privacy reports while the screen is shared (or a slide show, &presenting).
const shareState: ShareState = params.has("sharing")
  ? { active: true, reason: params.has("presenting") ? "presenting" : "sharing" }
  : { active: false, reason: null };

const codeHotkey: CodeHotkeyStatus = { state: params.has("hotkeybusy") ? "inUse" : "on", keys: "ctrl+shift+v" };
const quickTextHotkey: CodeHotkeyStatus = {
  state: !quickText ? "off" : params.has("quicktextbusy") ? "inUse" : "on",
  keys: "ctrl+shift+y",
};
// Voice typing (voice/ in Rust): off by default; `/?voice` starts it on (`&micblocked`,
// `&nospeech` for a PC without a speech language, `&voicebusy` for a taken shortcut).
// `?voicefail`: turning it on fails and the switch goes back off with the reason.
// The speech models: not downloaded by default (turning voice typing on starts Accurate's
// download); `&model` Accurate's downloaded, `&mostmodel` Most accurate's too (and picked),
// `&modelpaused` a download paused at 40%, `&modelfail` downloads fail part way, `&noavx` a
// processor that can't run them, `&phonemic` a hands-free headset, `&accuratefail` (with `&model`)
// whisper.cpp failed to start on this PC, `&lowmem` (with `&mostmodel`) too little memory for Most
// accurate, so Accurate listened. `?voiceready` (voice typing off, never set up): the one-time
// "Get voice typing ready now?" card shows on the feed.
const voiceOn = params.has("voice");
const MODEL_BYTES = 81_781_811;
const MOST_MODEL_BYTES = 874_188_075;
let voiceDictionary = ["Zephyrine", "Kubernetes"];
const voiceLanguages = params.has("nospeech")
  ? []
  : [
      { id: "409", name: "English (US)" },
      { id: "809", name: "English (UK)" },
      { id: "407", name: "German (Germany)" },
    ];
const voice: VoiceStatus = {
  enabled: voiceOn,
  state: !voiceOn
    ? "off"
    : params.has("nospeech") && !(params.has("model") && !params.has("noavx"))
      ? "unavailable"
      : params.has("voicebusy")
        ? "inUse"
        : "on",
  keys: "ctrl+alt+space",
  language: voiceLanguages[0]?.id ?? null,
  languages: [],
  micBlocked: params.has("micblocked"),
  startError: null,
  engine: params.has("mostmodel") ? "mostAccurate" : "accurate",
  activeEngine: params.has("model") && !params.has("noavx") ? "accurate" : "basic",
  model: {
    state: params.has("model") ? "ready" : "missing",
    received: params.has("model") ? MODEL_BYTES : params.has("modelpaused") ? Math.round(MODEL_BYTES * 0.4) : 0,
    total: MODEL_BYTES,
    error: null,
  },
  mostAccurateModel: {
    state: params.has("mostmodel") ? "ready" : "missing",
    received: params.has("mostmodel") ? MOST_MODEL_BYTES : 0,
    total: MOST_MODEL_BYTES,
    error: null,
  },
  spokenLanguage: "auto",
  contactHints: true,
  accurateSupported: !params.has("noavx"),
  readyPrompt: params.has("voiceready"),
  phoneMic: params.has("phonemic"),
  accurateProblem: params.has("accuratefail") ? "failed" : params.has("lowmem") ? "lowMemoryUsedAccurate" : null,
};
/** What a hold would use, as `voice::engine::pick_engine` decides it. */
function voiceActive(): VoiceStatus["activeEngine"] {
  const english = !voice.language || (Number.parseInt(voice.language, 16) & 0x3ff) === 0x09;
  const ok = voice.accurateSupported && voice.accurateProblem !== "failed";
  const accurate = voice.model.state === "ready" && ok && english;
  const most = voice.mostAccurateModel.state === "ready" && ok;
  if (voice.engine === "mostAccurate" && most) return "mostAccurate";
  if (voice.engine === "mostAccurate" && voice.mostAccurateModel.state !== "ready" && accurate) return "accurate";
  if (voice.engine === "accurate" && accurate) return "accurate";
  return voice.language ? "basic" : null;
}
type MockModel = "accurate" | "mostAccurate";
function mockModelOf(id: MockModel) {
  return id === "accurate" ? voice.model : voice.mostAccurateModel;
}
function mockModelPatch(id: MockModel, m: VoiceStatus["model"]): Partial<VoiceStatus> {
  return id === "accurate" ? { model: m } : { mostAccurateModel: m };
}
voice.activeEngine = voiceActive();
function sendVoice(patch: Partial<VoiceStatus> = {}) {
  Object.assign(voice, patch);
  voice.activeEngine = voiceActive();
  // Like voice::resettle: on but nothing can listen is unavailable, and back on once something can.
  if (voice.enabled && voice.state !== "inUse") voice.state = voice.activeEngine ? "on" : "unavailable";
  void emit("voice-status", structuredClone(voice));
  return structuredClone(voice);
}
const voiceDownloads: Record<MockModel, ReturnType<typeof setInterval> | null> = { accurate: null, mostAccurate: null };
function stopMockDownload(id: MockModel) {
  const t = voiceDownloads[id];
  if (t) clearInterval(t);
  voiceDownloads[id] = null;
}
function mockModelDownload(id: MockModel) {
  if (voiceDownloads[id] || mockModelOf(id).state === "ready" || !voice.accurateSupported) return structuredClone(voice);
  const answer = sendVoice(mockModelPatch(id, { ...mockModelOf(id), state: "downloading", error: null }));
  voiceDownloads[id] = setInterval(() => {
    const m = mockModelOf(id);
    const received = Math.min(m.total, m.received + m.total / 25);
    if (params.has("modelfail") && received > m.total * 0.6) {
      stopMockDownload(id);
      sendVoice(
        mockModelPatch(id, {
          ...m,
          state: "missing",
          error: "The download stopped. Check your internet connection and try again; it picks up where it left off.",
        }),
      );
      return;
    }
    if (received < m.total) return void sendVoice(mockModelPatch(id, { ...m, received }));
    stopMockDownload(id);
    sendVoice(mockModelPatch(id, { state: "ready", received: m.total, total: m.total, error: null }));
  }, 250);
  return answer;
}
/** Like voice::auto_download: turning voice typing on, or picking an engine, fetches its model. */
function mockAutoDownload() {
  const id = voice.engine === "basic" ? null : voice.engine;
  if (id && voice.enabled && mockModelOf(id).state === "missing" && !mockModelOf(id).error) mockModelDownload(id);
}

// Automatic updates (updater/ in Rust). Without a flag the build isn't set up for updates, like a
// real build before the owner adds the key. ?update: a new version has downloaded (the Update
// button beside tug's name). &updatebusy: Restart now is held as if a call were ringing.
// ?updatecheck: set up, nothing found yet; Check for updates finds one and downloads it.
// ?updateportable: the portable exe, a new version out (the button opens the release page).
const updateNext = appVersion.replace(/(\d+)$/, (n) => String(Number(n) + 1));
const update: UpdateStatus = {
  rev: 1,
  phase: params.has("update") ? "ready" : params.has("updatecheck") ? "upToDate" : params.has("updateportable") ? "available" : "notConfigured",
  current: appVersion,
  version: params.has("update") || params.has("updateportable") ? updateNext : null,
  headline: params.has("update") ? "Automatic updates with an Update button, and a calmer tray." : null,
  progress: null,
  failure: null,
  portable: params.has("updateportable"),
  auto: true,
  checkedAt: null,
};
function sendUpdate(patch: Partial<UpdateStatus> = {}) {
  Object.assign(update, patch, { rev: (update.rev ?? 0) + 1 });
  void emit("update-status", { ...update });
  return { ...update };
}
function mockUpdateCheck() {
  const answer = sendUpdate({ phase: "checking", failure: null });
  setTimeout(() => {
    if (!params.has("updatecheck")) return void sendUpdate({ phase: "upToDate", checkedAt: Date.now() });
    sendUpdate({ phase: "downloading", version: updateNext, headline: "Automatic updates with an Update button.", progress: 0 });
    let p = 0;
    const tick = setInterval(() => {
      p += 20;
      if (p < 100) return void sendUpdate({ progress: p });
      clearInterval(tick);
      sendUpdate({ phase: "ready", progress: null, checkedAt: Date.now() });
    }, 400);
  }, 1200);
  return answer;
}

mockIPC(
  (cmd, args) => {
    const a = (args ?? {}) as Record<string, unknown>;
    switch (cmd) {
      case "update_status":
        return { ...update };
      case "update_check":
        return update.phase === "notConfigured" ? { ...update } : mockUpdateCheck();
      case "update_download":
        return sendUpdate({ phase: "ready" });
      case "update_set_auto":
        return sendUpdate({ auto: a.on === true });
      case "update_apply":
        if (params.has("updatebusy")) return { blocked: "call", status: { ...update } };
        sendUpdate({ phase: "applying" });
        console.info("[dev mock] the installer would run now; tug restarts on", a.resume);
        return { blocked: null, status: { ...update } };
      case "update_open_release_page":
        console.info("[dev mock] open the release page");
        return null;
      case "update_take_resume":
        return null;
      case "pc_audio_status":
        return { ...pcAudio };
      case "pc_audio_set":
        return setPcAudio(a.on === true);
      case "pc_audio_set_auto":
        if (!status.device) throw "Connect your iPhone first.";
        pcAudio.auto = a.on === true;
        return sendPc();
      // Pausing what plays on this PC for a ringing call: pretend one thing was playing.
      case "pc_media_pause":
        console.log("[devMock] pause music and videos on this PC for the call");
        return 1;
      case "pc_media_resume":
        console.log("[devMock] play them again");
        return 1;
      case "pc_media_release":
        return null;
      // getVersion() from @tauri-apps/api/app, so Settings › About and the "What's new" card read
      // a real version in the browser preview (unmocked, it rejects and both fall back to "dev").
      case "plugin:app|version":
        return appVersion;
      // ?focus: the preview's pop-ups need Windows' permission; say it's granted rather than ask the browser.
      case "plugin:notification|is_permission_granted":
        return focusPreview ? true : null;
      case "focus_state":
        return { ...focusState };
      // Sync Contacts is read by asking the phone: ?contactsoff&flip turns it on at the next check
      // ("Check again"), as if the switch had just been flipped.
      case "check_switches":
        if (status.contactsOff && params.has("flip")) {
          Object.assign(status, { contactsOff: false, contactsShared: true });
          void emit("device-status", { ...status, services: { ...status.services } });
        }
        return null;
      case "set_watching":
      case "set_switches_visible":
      case "warm_texts":
        return null;
      case "screen_share_watch":
        return settings["ui.hidePreviewsWhileSharing"] === "false" ? { active: false, reason: null } : { ...shareState };
      case "get_status":
        return status;
      case "get_now_playing":
        return nowPlaying;
      case "list_notifications": {
        const before = (a.beforeId as number | null) ?? Infinity;
        return history.filter((x) => x.id < before).slice(0, a.limit as number);
      }
      case "search_notifications": {
        const q = String(a.query).toLowerCase();
        return history.filter((x) => [x.title, x.message, x.appName ?? ""].some((s) => s.toLowerCase().includes(q)));
      }
      case "search_all": {
        const q = String(a.query).toLowerCase().trim();
        const words = q.split(/\s+/).filter(Boolean);
        const hit = (t: string) => words.every((w) => t.toLowerCase().split(/\W+/).some((x) => x.startsWith(w)));
        // Like store search_contacts: part of the name, or 3+ digits of the number ("0142" finds Zoe).
        // Recent calls aren't searched here: the window matches them itself (lib/commands matchCalls).
        const digits = q.replace(/\D/g, "");
        return {
          people: contacts.filter((c) => c.name.toLowerCase().includes(q) || (digits.length >= 3 && c.address.includes(digits))),
          messages: messages.filter((m) => hit(m.body)).reverse(),
          notifications: history.filter((x) => hit(`${x.title} ${x.message}`)),
        };
      }
      case "list_messages":
        return messages;
      case "get_calls":
        return calls;
      // Experimental hands-free dialing: works here, unless ?nodial shows the refusal.
      case "dial":
        return new Promise((resolve, reject) =>
          setTimeout(
            () =>
              params.has("nodial")
                ? reject("Windows won't share the iPhone's hands-free link with tug (Windows or Phone Link is probably using it)")
                : resolve(null),
            900,
          ),
        );
      case "get_contacts":
        return contacts;
      case "send_message": {
        const to = String(a.address ?? ZOE);
        const m: SmsMessage = { ...sms("out", String(a.text), 0, to, contacts.find((c) => c.address === to)?.name ?? null), status: "pending" };
        messages.push(m);
        // ?quicktext: answer once the phone took it, as the real backend does (quick text closes on "sent").
        if (quickText) {
          setTimeout(() => void emit("message", m), 0);
          return new Promise((resolve) =>
            setTimeout(() => {
              Object.assign(m, { status: "accepted" });
              void emit("message", { ...m });
              resolve({ ...m });
            }, 700),
          );
        }
        setTimeout(() => void emit("message", m), 0);
        setTimeout(() => void emit("message", { ...m, status: "accepted" }), 700);
        return m;
      }
      case "retry_message": {
        const m = messages.find((x) => x.id === Number(a.id));
        if (!m || m.status !== "failed") return Promise.reject("That message is already being sent");
        Object.assign(m, { status: "pending", receivedAt: Date.now() });
        setTimeout(() => void emit("message", { ...m }), 0);
        setTimeout(() => void emit("message", Object.assign(m, { status: "accepted" })), 700);
        return { ...m };
      }
      case "report_problem":
        console.log("[devMock] would open GitHub's bug report form", a.unclean ? "(didn't close normally)" : "");
        return null;
      // `?unclean` shows the "didn't close normally" notice at startup.
      case "unclean_exit":
        return params.has("unclean") ? appVersion : null;
      // A stand-in report so Settings › Copy diagnostics works in the browser. The real one is
      // built and redacted in Rust (src-tauri/src/diagnostics.rs).
      case "copy_diagnostics": {
        const report = [
          "tug diagnostics",
          "===============",
          "",
          `app version:     ${appVersion} (dev mock)`,
          "windows version: Microsoft Windows [Version 10.0.26200.0000]",
          `bluetooth:       ${status.radio === "on" ? "radio on" : "radio off"}, peripheral role supported`,
          "",
          "device status",
          "-------------",
          JSON.stringify({ ...status, device: status.device, textsDevice: status.textsDevice }, null, 2),
          "",
          "settings",
          "--------",
          ...Object.entries(settings).map(([k, v]) => `${k}: ${v}`),
          "",
          "recent log (2 lines)",
          "----------",
          "2026-10-05T10:11:12 [INFO] connected to [number]",
          "2026-10-05T10:11:13 [INFO] message from [number] to [email] saved",
        ].join("\n");
        void navigator.clipboard?.writeText(report).catch(() => undefined);
        return report;
      }
      case "open_logs_folder":
        return null;
      case "tugboat_start":
        startDrop();
        return structuredClone(dropState);
      case "tugboat_status":
        return structuredClone(dropState);
      case "tugboat_stop":
        Object.assign(dropState, { phase: "off", url: null, address: null, qr: null, guestUrl: null, guestQr: null, phone: null, phoneActive: false, incoming: [], outgoing: [], texts: [], sentText: null, clip: null, held: null });
        return null;
      case "tugboat_pick_files": {
        startDrop();
        dropState.outgoing.push({ id: `o${dropState.outgoing.length + 10}`, name: "Lease agreement.pdf", size: 1_250_000, downloads: 0 });
        sendDrop();
        return [];
      }
      case "tugboat_copy_link":
        // The real one is a private clipboard write in Rust (no history, no sync).
        console.log("[devMock] copy Tugboat link");
        return null;
      case "tugboat_remove_offer":
        dropState.outgoing = dropState.outgoing.filter((o) => o.id !== a.id);
        sendDrop();
        return null;
      case "tugboat_send_text":
        dropState.sentText = String(a.text ?? "") || null;
        sendDrop();
        return null;
      case "tugboat_send_clipboard":
        // The real one reads the Windows clipboard in Rust; the preview pretends it held some text.
        sendClipboardMock();
        sendDrop();
        return structuredClone(dropState);
      case "tugboat_open_folder":
        console.log("[devMock] open Tugboat folder", a.path ?? dropFolder);
        return null;
      case "game_pad_open":
        gamePadOpen(Number(a.players ?? 1), String(a.game ?? "tugboat-run"));
        return structuredClone(dropState);
      case "game_pad_close":
        gamePadClose();
        return null;
      case "game_pad_feedback":
        return null;
      case "devtools_status":
        return structuredClone(devState);
      case "devtools_set_enabled":
        devState.enabled = Boolean(a.enabled);
        return sendDev();
      case "devtools_set_permission": {
        const p = devState.permissions.find((x) => x.key === a.key);
        if (p) p.on = Boolean(a.on);
        return sendDev();
      }
      case "devtools_set_texts_without_asking":
        devState.textsWithoutAsking = Boolean(a.on);
        return sendDev();
      case "devtools_set_browser_texts_without_asking":
        devState.browserTextsWithoutAsking = Boolean(a.on);
        return sendDev();
      case "devtools_revoke":
        devState.clients = [];
        return sendDev();
      case "devtools_set_on_path":
        devState.onPath = Boolean(a.on);
        return sendDev();
      case "devtools_confirm":
        console.log("[devMock] confirmation answered:", a.send ? "Send" : "Don't send");
        if (a.send && devState.pending?.kind === "files") holdFilesMock();
        devState.pending = null;
        void emit("devtools-confirm", null);
        return null;
      case "get_settings":
        return settings;
      case "set_setting":
        settings[a.key as string] = a.value as string;
        return null;
      case "get_autostart":
        return autostart;
      case "set_autostart":
        autostart = a.enabled as boolean;
        return null;
      case "app_icon": {
        // Stand-in icons (the real ones come from the App Store): a coloured tile per app.
        const id = String(a.appId ?? "");
        const hue = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
        const letter = (id.split(".").pop() ?? "?")[0].toUpperCase();
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="hsl(${hue} 65% 52%)"/><text x="32" y="43" font-family="Segoe UI" font-size="30" font-weight="700" fill="white" text-anchor="middle">${letter}</text></svg>`;
        return `data:image/svg+xml;base64,${btoa(svg)}`;
      }
      case "media_command":
        if (a.command === "advanceRepeatMode" && !repeatIgnored) {
          nowPlaying.repeat = nowPlaying.repeat === "off" ? "all" : nowPlaying.repeat === "all" ? "one" : "off";
          void emit("now-playing", { ...nowPlaying });
        }
        if (albumArtTour && (a.command === "nextTrack" || a.command === "previousTrack")) {
          stepTour(a.command === "nextTrack" ? 1 : -1);
          void emit("now-playing", { ...nowPlaying });
        } else if (a.command === "previousTrack") {
          Object.assign(nowPlaying, { elapsed: 0, elapsedAt: Date.now() });
          void emit("now-playing", { ...nowPlaying });
        }
        // One AMS VolumeUp/VolumeDown is one phone step of 1/16 (as seen on a real iPhone), reported
        // a moment after the write, as the phone does. At an end nothing changes and nothing is
        // reported, so press-and-hold and the volume bar stop there as they would on hardware. A
        // player that doesn't report volume (?novolume) still takes the steps, silently.
        if ((a.command === "volumeUp" || a.command === "volumeDown") && nowPlaying.volume != null) {
          const step = (a.command === "volumeUp" ? 1 : -1) / 16;
          const next = Math.min(1, Math.max(0, nowPlaying.volume + step));
          if (next !== nowPlaying.volume) {
            nowPlaying.volume = next;
            const report = { ...nowPlaying };
            window.setTimeout(() => void emit("now-playing", report), 120);
          }
        }
        return null;
      case "open_url":
        // No browser launch in dev; just show what the real backend would open.
        console.log("[devMock] open_url", a.url);
        return null;
      case "app_website":
        return "https://www.example.com/";
      case "album_art": {
        // Stand-in covers (the real ones come from Apple's catalog, looked up in Rust): the made-up
        // albums of ?albumart, Mezzanine for ?applemusic, and a tinted tile for anything else. Off
        // in Settings: nothing, as the backend would answer.
        if (settings["ui.albumArt"] === "false") return null;
        const key = String(a.album ?? "").toLowerCase();
        const hue = [...key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
        const cover =
          key in mockCovers
            ? mockCovers[key]
            : mockCover(`hsl(${hue} 45% 30%)`, `hsl(${(hue + 40) % 360} 50% 18%)`, `hsl(${(hue + 180) % 360} 70% 60%)`);
        // A lookup takes a moment.
        return new Promise((resolve) => setTimeout(() => resolve(cover), 250));
      }
      case "contact_photo": {
        // Stand-in contact photos so the avatar path is visible without a phone: a couple of mock
        // people have one, the rest fall back to initials (as iOS contacts without a photo would).
        const key = String(a.key ?? "");
        const withPhoto = new Set([ZOE, "Zoe", "+19725550111", "Chris Smith", "+19725550123", "Mum"]);
        if (!withPhoto.has(key)) return null;
        const hue = [...key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
        const svg =
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
          `<rect width="64" height="64" fill="hsl(${hue} 55% 60%)"/>` +
          `<circle cx="32" cy="25" r="12" fill="hsl(${hue} 45% 88%)"/>` +
          `<path d="M12 60c0-13 9-20 20-20s20 7 20 20z" fill="hsl(${hue} 45% 88%)"/></svg>`;
        return `data:image/svg+xml;base64,${btoa(svg)}`;
      }
      case "place_lookup":
        return JSON.stringify({ city: "Dallas", principalSubdivision: "Texas", countryCode: "US" });
      case "locate":
        // A real fix takes a few seconds; long enough to see tug's "finding you" lines.
        return new Promise((resolve) => setTimeout(() => resolve({ latitude: 32.78, longitude: -96.8 }), 4500));
      case "start_discovery":
        setTimeout(() => void emit("discovered-devices", [...discovered]), 400);
        // The iPhone's name arrives a little after it's first seen; the row updates in place.
        if (namedLater) setTimeout(() => void emit("discovered-devices", namedLater), 2600);
        return null;
      case "stop_discovery":
        return null;
      case "rescan_discovery":
        // ?latephone: the iPhone becomes discoverable only on a later inquiry; surface it now.
        if (latephone && !discovered.some((d) => d.kind === "phone")) {
          discovered.push({ id: "late", name: "Jordan's iPhone", transport: "classic", paired: false, connected: false, canPair: true, kind: "phone" });
        }
        setTimeout(() => void emit("discovered-devices", [...discovered]), 200);
        return null;
      case "remove_pairing": {
        // Unpair both bonds (same name), then the phone reappears unpaired, ready to pair fresh.
        const name = discovered.find((d) => d.id === a.id)?.name;
        for (let i = discovered.length - 1; i >= 0; i--) {
          if (discovered[i].kind === "phone" && discovered[i].paired && discovered[i].name === name) discovered.splice(i, 1);
        }
        void emit("discovered-devices", [...discovered]);
        setTimeout(() => {
          discovered.push({ id: "fresh", name: name ?? "Jordan's iPhone", transport: "classic", paired: false, connected: false, canPair: true, kind: "phone" });
          void emit("discovered-devices", [...discovered]);
        }, 1200);
        return null;
      }
      case "forget_device":
        // Start over / Remove / Pair again: clear the device and drop back to the find step.
        status.device = null;
        status.connection = "noDevice";
        status.pairingStale = false;
        status.textsPairing = "missing";
        status.textsDevice = null;
        void emit("device-status", { ...status, services: { ...status.services } });
        // Forget lets go of the phone's audio and its automatic switch too.
        pcAttempt++;
        Object.assign(pcAudio, { state: "off", problem: null, auto: false });
        sendPc();
        return null;
      case "pair_device":
        // Like Windows: the PIN shows on both screens; the call returns once it's answered.
        setupMoment("pairing", "started");
        setTimeout(() => void emit("pairing-request", { deviceName: "Jordan's iPhone", pin: "482 913", confirmOnPhone: false }), 300 * pace);
        return new Promise<null>((resolve, reject) => {
          finishPairing = (ok) => (ok ? resolve(null) : reject("Pairing was cancelled"));
        }).then(
          async () => {
            // This PC's side is answered: Pair still has to be tapped on the iPhone, then the bond
            // notifications need follows the first one (a look a second, on a real phone).
            setupMoment("phoneConfirm", "started");
            await wait(slow ? 4000 : 900);
            setupMoment("pairing", "done");
            const tries = slow ? 6 : 3;
            for (let i = 1; i <= tries; i++) {
              setupMoment("securing", "started", i, 15);
              await wait(slow ? 1000 : 350);
            }
            setupMoment("securing", "done");
            simulateConnect(String(a.id));
            return null;
          },
          (e) => {
            setupMoment("pairing", "failed");
            throw e;
          },
        );
      case "pair_texts":
        // The texts (second) pairing made from inside tug: the code shows, and once it's answered
        // on both sides texts have their pairing and start connecting.
        setTimeout(() => void emit("pairing-request", { deviceName: "Jordan's iPhone", pin: "305 771", confirmOnPhone: false }), 300 * pace);
        return new Promise<null>((resolve, reject) => {
          finishPairing = (ok) => (ok ? resolve(null) : reject("Texts pairing was cancelled"));
        }).then(async () => {
          await wait(slow ? 4000 : 900);
          status.textsPairing = "ok";
          status.textsDevice = "Jordan's iPhone";
          void emit("device-status", { ...status, services: { ...status.services } });
          setTimeout(() => {
            status.services = { ...status.services, messages: true };
            void emit("device-status", { ...status, services: { ...status.services } });
          }, 1500 * pace);
          return null;
        });
      case "confirm_pairing":
        setTimeout(() => void emit("pairing-request-closed", null), 0);
        finishPairing?.(Boolean(a.accept));
        finishPairing = null;
        return null;
      case "use_device":
        simulateConnect(String(a.id));
        return null;
      case "perform_action": {
        // Like the iPhone: a negative action (Clear/Decline) removes the notification, and so
        // does answering a call (it stops ringing).
        const target = history.find((x) => x.id === a.id);
        if (!a.positive || target?.category === "incomingCall") {
          if (target) target.removedAt = Date.now();
          setTimeout(() => void emit("notification-removed", a.id), 150);
        }
        return null;
      }
      // Code fill (code_fill/ in Rust). The backend refuses anything but a 4–8 digit code.
      case "copy_code":
        if (!/^\d{4,8}$/.test(String(a.code))) return Promise.reject("That isn't a verification code");
        console.info("[devMock] code copied privately; cleared in 2 minutes if still there");
        return null;
      case "code_hotkey_status":
        return { ...codeHotkey };
      // Taskbar quick actions (quick_actions/ in Rust): taking them empties the queue.
      case "take_quick_actions":
        return quickActionWaiting.splice(0);
      // Quick text (quick_text/ in Rust): the shortcut, and giving the keyboard back.
      case "quick_text_hotkey_status":
        return { ...quickTextHotkey };
      case "set_quick_text_hotkey": {
        const keys = String(a.keys);
        const taken = params.has("quicktextbusy") && keys === "ctrl+shift+y";
        Object.assign(quickTextHotkey, { keys, state: !a.enabled ? "off" : taken ? "inUse" : "on" });
        return { ...quickTextHotkey };
      }
      case "quick_text_done":
        console.info(
          a.giveBack
            ? "[devMock] quick text closed: the keyboard goes back to the app it was pressed in, and tug to how it was"
            : "[devMock] quick text closed: tug stays in front to show the conversation",
        );
        return null;
      case "set_code_hotkey": {
        const keys = String(a.keys);
        const taken = params.has("hotkeybusy") && keys === "ctrl+shift+v";
        Object.assign(codeHotkey, { keys, state: !a.enabled ? "off" : taken ? "inUse" : "on" });
        return { ...codeHotkey };
      }
      case "voice_status":
        if (a.languages) voice.languages = voiceLanguages;
        return sendVoice();
      case "set_voice_engine": {
        const engine = a.engine === "basic" || a.engine === "mostAccurate" ? a.engine : "accurate";
        const answer = sendVoice({ engine, accurateProblem: null });
        mockAutoDownload();
        return engine === "basic" ? answer : structuredClone(voice);
      }
      case "voice_model_download":
        return mockModelDownload(a.model === "mostAccurate" ? "mostAccurate" : "accurate");
      case "voice_model_cancel": {
        const id: MockModel = a.model === "mostAccurate" ? "mostAccurate" : "accurate";
        stopMockDownload(id);
        return sendVoice(mockModelPatch(id, { state: "missing", received: 0, total: mockModelOf(id).total, error: null }));
      }
      case "voice_models_delete":
        stopMockDownload("accurate");
        stopMockDownload("mostAccurate");
        return sendVoice({
          model: { state: "missing", received: 0, total: MODEL_BYTES, error: null },
          mostAccurateModel: { state: "missing", received: 0, total: MOST_MODEL_BYTES, error: null },
        });
      case "set_voice_spoken_language":
        return sendVoice({ spokenLanguage: String(a.language) });
      case "set_voice_contact_hints":
        return sendVoice({ contactHints: Boolean(a.on) });
      case "voice_dictionary":
        return [...voiceDictionary];
      case "set_voice_dictionary":
        voiceDictionary = [...new Map((a.words as string[]).map((w) => [w.trim().toLowerCase(), w.trim()])).values()].filter(Boolean);
        return [...voiceDictionary];
      case "voice_ready_prompt_shown":
        return sendVoice({ readyPrompt: false });
      case "set_voice_typing": {
        const keys = String(a.keys);
        const lang = voiceLanguages.find((l) => l.id === a.language)?.id ?? voiceLanguages[0]?.id ?? null;
        const taken = params.has("voicebusy") && keys === "ctrl+alt+space";
        if (a.enabled && params.has("voicefail")) {
          const startError = "Voice typing couldn't start: Windows couldn't show the listening indicator.";
          return sendVoice({ enabled: false, keys, language: lang, languages: voiceLanguages, state: "off", startError });
        }
        voice.language = lang;
        const canListen = voiceActive() !== null;
        const state = !a.enabled ? "off" : !canListen ? "unavailable" : taken ? "inUse" : "on";
        const answer = sendVoice({ enabled: Boolean(a.enabled), keys, language: lang, languages: voiceLanguages, state, startError: null });
        if (a.enabled) mockAutoDownload();
        return a.enabled ? structuredClone(voice) : answer;
      }
      // Windows pop-ups don't exist in a browser; log what tug would have shown.
      case "show_toast":
        console.info("[devMock] pop-up", a.spec);
        if (focusPreview) void showMockPopup(a.spec as ToastSpec);
        return null;
      // --- Spotify connector ---
      // Return fresh copies (the real Rust commands serialize new objects each call), so Vue
      // refs see an identity change and re-render. Returning the shared object wouldn't.
      case "spotify_status":
        return { ...spotifyState };
      case "spotify_connect":
        return new Promise((resolve) =>
          setTimeout(() => {
            spotifyState.connected = true;
            spotifyState.account = "Jordan Lee";
            resolve({ ...spotifyState });
          }, 900),
        );
      case "spotify_disconnect":
        spotifyState.connected = false;
        spotifyState.account = null;
        return { ...spotifyState };
      case "spotify_playlists":
        return spotifyState.connected ? spotifyPlaylists.map((p) => ({ ...p })) : [];
      case "spotify_cover": {
        // Stand-in cover art (the real covers come from Spotify's CDN): a coloured tile per URL.
        const url = String(a.url ?? "");
        const hue = [...url].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="hsl(${hue} 55% 45%)"/><circle cx="32" cy="32" r="10" fill="hsl(${hue} 60% 80%)"/></svg>`;
        return `data:image/svg+xml;base64,${btoa(svg)}`;
      }
      case "spotify_play_context":
        console.log("[devMock] spotify play context", a.uri, "on", a.deviceId ?? "iPhone");
        return null;
      case "spotify_play_track":
        console.log("[devMock] spotify play track", a.uri, "in", a.contextUri, "on", a.deviceId ?? "iPhone");
        return null;
      case "spotify_player":
        return spotifyState.connected ? { ...spotifyPlayer } : null;
      case "spotify_set_repeat":
        spotifyPlayer.repeat = a.mode as RepeatMode;
        return null;
      case "spotify_set_shuffle":
        spotifyPlayer.shuffle = Boolean(a.on);
        return null;
      case "spotify_set_saved":
        spotifyPlayer.saved = Boolean(a.saved);
        return null;
      case "spotify_search": {
        const q = String(a.query ?? "").toLowerCase().trim();
        const kinds = (a.kinds as string[]) ?? [];
        const offset = Number(a.offset ?? 0);
        const want = (k: string) => kinds.length === 0 || kinds.includes(k);
        const hitT = (t: SpotifyTrack) => `${t.name} ${t.artists}`.toLowerCase().includes(q);
        const hitA = (al: SpotifyAlbum) => `${al.name} ${al.artists}`.toLowerCase().includes(q);
        const hitAr = (ar: SpotifyArtist) => ar.name.toLowerCase().includes(q);
        const hitP = (p: SpotifyPlaylist) => p.name.toLowerCase().includes(q);
        // Pad the track list so "Show more" can be exercised past the first page of 10.
        const allTracks = q ? [...catalogueTracks.filter(hitT), ...catalogueTracks.map((t, i) => ({ ...t, uri: `${t.uri}:${i}:${q}` }))] : [];
        const page = <T>(xs: T[]) => xs.slice(offset, offset + 10);
        const tracks = want("track") ? page(allTracks) : [];
        const albums = want("album") ? page(q ? catalogueAlbums.filter(hitA) : []) : [];
        const artists = want("artist") ? page(q ? catalogueArtists.filter(hitAr) : []) : [];
        const playlists = want("playlist") ? page(q ? spotifyPlaylists.filter(hitP) : []) : [];
        return {
          tracks,
          albums,
          artists,
          playlists,
          more: {
            tracks: want("track") && offset + 10 < allTracks.length,
            albums: false,
            artists: false,
            playlists: false,
          },
        };
      }
      case "spotify_queue":
        return { currentlyPlaying: catalogueTracks[0], queue: catalogueTracks.slice(1, 6) };
      case "spotify_add_to_queue":
        console.log("[devMock] spotify queue", a.uri);
        return null;
      case "spotify_recently_played":
        return catalogueTracks.slice(2, 8);
      case "spotify_top_tracks":
        return catalogueTracks.slice(0, 6);
      case "spotify_top_artists":
        return catalogueArtists;
      case "spotify_devices":
        return spotifyDevices;
      case "spotify_transfer":
        console.log("[devMock] spotify transfer to", a.deviceId);
        for (const d of spotifyDevices) d.isActive = d.id === a.deviceId;
        {
          const d = spotifyDevices.find((x) => x.id === a.deviceId);
          if (d) Object.assign(spotifyPlayer, { deviceId: d.id, deviceName: d.name, deviceKind: d.kind });
        }
        return null;
      case "spotify_seek":
        nowPlaying.elapsed = Math.round(Number(a.positionMs ?? 0) / 1000);
        nowPlaying.elapsedAt = Date.now();
        void emit("now-playing", { ...nowPlaying });
        return null;
      case "spotify_album": {
        const album = catalogueAlbums.find((al) => al.id === a.id) ?? mockAlbum(String(a.id), "Album", "Various", "2020", 3);
        return { album, tracks: catalogueTracks.slice(0, 4).map((t) => ({ ...t, albumUri: album.uri, album: album.name })) };
      }
      case "spotify_artist": {
        const artist = catalogueArtists.find((ar) => ar.id === a.id) ?? mockArtist(String(a.id), "Artist");
        return { artist, albums: catalogueAlbums };
      }
      case "spotify_playlist_items": {
        const p = spotifyPlaylists.find((x) => x.id === a.id);
        return p?.owned ? catalogueTracks.slice(0, 6) : [];
      }
      case "spotify_add_to_playlist":
        console.log("[devMock] spotify add to playlist", a.playlistId, a.trackUri);
        return null;
      default:
        return backupMock(cmd, a, backupCtx) ?? null;
    }
  },
  { shouldMockEvents: true },
);

// ?setup&btoff: Bluetooth starts off and comes on after a few seconds (setup's first check).
if (setup && params.has("btoff")) {
  status.radio = "off";
  status.advertising = "off";
  setTimeout(() => {
    status.radio = "on";
    status.advertising = "on";
    void emit("device-status", { ...status });
  }, 20000);
}

// ?focus: a pop-up shows as tug's own note (Windows' can't show in a browser); Open is the click.
async function showMockPopup(spec: ToastSpec) {
  const { useTugStore } = await import("../stores/tug");
  useTugStore().notify("info", `${spec.title}: ${spec.body}`, {
    label: "Open",
    run: () => void emit("toast-pressed", { kind: "open", id: spec.id, message: null }),
  });
}

// ?focus: a meeting (or &reason=fullScreen, coding) from 2 s to 16 s, as focus_mode/ reports it
// once its wait to start is over, with things arriving in between. Priya and Chris are contacts
// and not VIPs, so their texts are held; the code rings through; the missed call is held.
if (focusPreview) {
  const reason = params.get("reason") === "fullScreen" ? "fullScreen" : params.get("reason") === "coding" ? "coding" : "meeting";
  const setFocus = (active: boolean) => {
    Object.assign(focusState, { active, reason: active ? reason : null });
    void emit("focus-state", { ...focusState });
  };
  const arrive = (atMs: number, make: () => PhoneNotification) =>
    setTimeout(() => {
      const x = make();
      x.receivedAt = Date.now();
      history.unshift(x);
      void emit("notification", x);
    }, atMs);
  setTimeout(() => setFocus(true), 2000);
  arrive(4000, () => ({ ...n("com.apple.MobileSMS", "Messages", "Priya", "Lunch tomorrow? The new place on Elm opens at 11:30", 0), id: 640 }));
  arrive(5500, () => ({ ...n("com.apple.MobileSMS", "Messages", "Chris Smith", "Pushed the fix, can you have a look?", 0), id: 641 }));
  arrive(7000, () => ({ ...n("com.google.Gmail", "Gmail", "Google", "G-730215 is your Google verification code.", 0, { category: "email" }), id: 642 }));
  arrive(8500, () => ({ ...n("com.apple.MobileSMS", "Messages", "Priya", "Or Friday works too", 0), id: 643 }));
  arrive(10000, () => ({
    ...n("com.apple.mobilephone", "Phone", "Jane Doe", "Missed Call", 0, { category: "missedCall", flags: flags({ positiveAction: true }), positiveLabel: "Dial" }),
    id: 644,
  }));
  arrive(11500, () => ({ ...n("com.apple.MobileSMS", "Messages", "Chris Smith", "No rush, after your call is fine", 0), id: 645 }));
  setTimeout(() => setFocus(false), 16000);
}

// ?sharing&stop: sharing ends 10 s in, and the banner and blur must go with it.
if (params.has("sharing") && params.has("stop")) {
  setTimeout(() => {
    Object.assign(shareState, { active: false, reason: null });
    void emit("screen-share", { ...shareState });
  }, 10000);
}

if (params.has("pairing")) {
  setTimeout(() => void emit("pairing-request", { deviceName: "Jordan's iPhone", pin: "482 913", confirmOnPhone: false }), 600);
}

// ?popupreply: a text pops up and is answered from the pop-up, as toast/mod.rs reports it: the
// MAP worker's `message` events for the reply (pending, then accepted), then `toast-pressed` with
// kind "replied" carrying the stored reply. &missed leaves the `message` events out.
if (params.has("popupreply")) {
  const popped = n("com.apple.MobileSMS", "Messages", "Zoe", "are you still coming?", 0);
  popped.id = 610;
  const text = sms("in", "are you still coming? ", 0);
  setTimeout(() => {
    popped.receivedAt = text.receivedAt = Date.now();
    history.unshift(popped);
    messages.push(text);
    void emit("message", text);
    void emit("notification", popped);
  }, 1500);
  setTimeout(() => {
    const reply: SmsMessage = { ...sms("out", "yes, 10 minutes away", 0), receivedAt: Date.now(), status: "pending" };
    messages.push(reply);
    const accepted: SmsMessage = { ...reply, status: "accepted" };
    if (!params.has("missed")) {
      void emit("message", reply);
      void emit("message", accepted);
    }
    void emit("toast-pressed", { kind: "replied", id: popped.id, message: accepted });
  }, 3500);
}

// ?call: the phone rings. Answer or Decline takes it down (perform_action above); left alone,
// it rings out after 30 s and comes back as a missed call, the way iOS reports it over ANCS.
if (params.has("call")) {
  const ring = n("com.apple.mobilephone", "Phone", "Jane Doe", "Incoming Call", 0, {
    category: "incomingCall",
    subtitle: "mobile",
    flags: flags({ important: true, positiveAction: true }),
    positiveLabel: "Answer",
    negativeLabel: "Decline",
  });
  ring.id = 600;
  setTimeout(() => {
    ring.receivedAt = Date.now();
    history.unshift(ring);
    void emit("notification", ring);
  }, 1500);
  setTimeout(() => {
    if (ring.removedAt != null) return;
    ring.removedAt = Date.now();
    void emit("notification-removed", ring.id);
    const missed = n("com.apple.mobilephone", "Phone", "Jane Doe", "Missed Call", 0, { category: "missedCall", flags: flags({ positiveAction: true }), positiveLabel: "Dial" });
    missed.id = 601;
    missed.receivedAt = Date.now();
    history.unshift(missed);
    void emit("notification", missed);
  }, 31500);
}

if (params.get("quickaction") && params.has("again")) {
  setTimeout(() => {
    quickActionWaiting.push(String(params.get("quickaction")));
    void emit("quick-action", null);
  }, 4000);
}

// ?quicktext: the shortcut is pressed from "another app" (the real one queues a quick action and
// brings tug forward); &again presses it a second time later.
if (quickText) {
  const press = () => {
    quickActionWaiting.push("quick-text");
    void emit("quick-action", null);
  };
  setTimeout(press, 1500);
  if (params.has("again")) setTimeout(press, 8000);
}

// ?codefill: a verification code arrives as an ANCS notification and as a MAP text (as a bank's
// does); code fill copies it once. Then the shortcut is pressed twice, the way code_fill/win.rs
// reports presses: typed into another app, then refused because tug itself was in front.
if (params.has("codefill")) {
  const body = "Chase: Your one-time code is 482193. It expires in 10 minutes.";
  const note = n("com.apple.MobileSMS", "Messages", "Chase", body, 0);
  note.id = 620;
  const text = sms("in", body, 0, "24273", "Chase", null);
  setTimeout(() => {
    note.receivedAt = text.receivedAt = Date.now();
    history.unshift(note);
    messages.push(text);
    void emit("notification", note);
    void emit("message", text);
  }, 1500);
  setTimeout(() => void emit("code-filled", { outcome: "typed", from: "Chase" }), 4000);
  setTimeout(() => void emit("code-filled", { outcome: "noTarget", from: null }), 6000);
}
