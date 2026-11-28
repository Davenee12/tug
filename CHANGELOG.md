# Changelog

## Unreleased

On main, for the next release.

### New
- **Setup shows what tug is doing, as it happens.** Pairing and the first connection used to sit
  on a small spinner for up to a minute. Now a checklist ticks off each real step: saying hello to
  your iPhone, waiting for you to tap Pair, tying the knot (counting its tries), reaching the
  phone, Allow, music, battery, then texts, contacts, recent calls and contact photos, with how
  many of each arrived. A rope is hauled across as steps finish.
- **tug's own spinner:** a loop of the logo's rope, turning, in place of the stock one in setup.
  It stays still if Windows is set to reduce motion.

### Fixed
- **A pairing that ends half-done no longer leaves you stuck.** If your iPhone paired for calls but
  the part tug needs for notifications never followed, tug kept the half pairing and told you to
  "tap Pair again" on the iPhone, where there was nothing to tap. tug now undoes the half pairing,
  so your iPhone shows up ready to pair again, and says what to do: choose **Forget This Device**
  for this PC under Settings › Bluetooth on the iPhone, then click Pair.
- After **Start over**, **Remove** or **Pair again**, the Connect panel now says up front to choose
  Forget This Device on the iPhone before pairing again. It used to be a footnote that disappeared
  once you pressed Start over.
- **The pairing code stays on screen until your iPhone is tapped.** After you clicked Pair on the
  PC the dialog used to vanish, leaving a spinner while the iPhone sat on its own prompt. It now
  says "Now tap Pair on your iPhone", keeps the code up to compare, and closes by itself.
- **Pair for texts, inside tug.** When texts need their second pairing, the switch and Settings ›
  iPhone now have a **Pair for texts** button, with the code in tug's own dialog. Before, tug
  said "Set up texts in Settings › iPhone" on that very screen and sent you to Windows' Add device.
- If the wait for **Allow** on the iPhone runs out, tug says so and what to do, instead of nothing
  and then "Your iPhone forgot this PC".
- A Pair button that can't be pressed yet says why.
- **Pairing ends half done far less often.** While the Connect screen looked for your iPhone, tug
  restarted its scan every 15 seconds and kept doing so through a pairing. That scan uses the same
  radio the new link is being made on, and the pairing could come out with calls and texts paired
  but not notifications. The scan now stays quiet from the moment you click Pair until the
  pairing is settled.
- Right after a successful pairing, tug no longer suggests that your iPhone "may have forgotten
  this PC" and offers to remove it. A new pairing is still connecting, and texts are refused
  until you switch on Show Notifications; that is not a sign anything is wrong.
- When pairing fails, the Connect panel shows the actual reason instead of one fixed line.
- A pairing your iPhone turns down no longer shows a code like "DevicePairingResultStatus(9)".
  tug says what happened and what to do: click Pair again (a second try can go through), and if
  it's turned down again, choose Forget This Device for this PC on the iPhone.

## v0.5.25 — 2026-11-26

tug's side of a browser extension for Chrome and Edge, and updates that always bring the tug
command along. From #186 and #189. It arrives through automatic updates.

### New
- **A browser extension for Chrome and Edge** (in `extension/`; coming to the Chrome Web Store, for
  now Load unpacked from that folder). Right-click a sign-in page's code box and choose **Fill code
  from iPhone**, or press Alt+Shift+C, and the newest verification code goes straight in. The
  toolbar button shows the code with a Copy button, searches your texts and notifications, controls
  your iPhone's music (play and pause flip at once), and sends a text: New text, or reply from a
  search result, with To picking from your contacts (people you've texted lately first). It talks
  only to tug on your PC, through the switches in Settings › Developer tools, and shows as "Browser
  extension" in Connected tools. The installer registers it with Chrome and Edge.
- **Settings › Developer tools › Send texts from the browser extension without asking** (off by
  default): the extension's own Send is the confirmation, so tug sends straight away instead of
  showing its card, unless the name is only a loose match for a contact. AI tools are always asked.

### Fixed
- Updating tug while an AI tool had `tug mcp` running (or the browser extension was connected)
  could leave the old tug command in place while the installer said it had worked. The installer
  now closes a tug command running from its own folder first, and stops with a message (exit code 2
  under `/S`) rather than keep the old one.

### Under the hood
- Security: rmcp 3.9.0 for RUSTSEC-2026-0462, and three more RustSec advisories cleared in
  Cargo.lock. rusqlite 0.41.1.
- The release build finds whisper.cpp's build in Cargo's new build layout.

## v0.5.24 — 2026-11-02

A third game, Desk Derby, and emoji shortcuts in your texts. It arrives through automatic updates.

### New
- **Desk Derby**, a racing game seen from above (Play in the sidebar, or Ctrl+K "race"). A tiny RC
  car races three laps round a track laid across a messy desk: over the keyboard, through a coffee
  spill, round the mug and off the stapler. The car drives itself; you steer, and hold Drift
  (Shift or Space) to slide through a corner. Hold a drift long enough and it charges a boost that
  fires when you let go. Sticky notes are the checkpoints, paper clips give a little boost, and
  driving off the edge costs 2 seconds.
  - **Daily:** the same track for everyone that day, against a ghost of your best run.
  - **Free play:** four tracks (Inbox Loop, Coffee Run, Deadline Esses, Edge Case), each with its
    own best time and ghost.
  - **Head to head:** two cars on one desk, on one keyboard or with your phone as a controller.
- **Emoji shortcuts.** In Messages and Quick text, :) becomes 🙂, <3 becomes ❤️ and :fire: becomes
  🔥 as you type (about 75 names, like :thumbsup:, :joy: and :tada:). Backspace straight after puts
  back what you typed, and links and times like 10:30 are left alone. Settings › Messages › Emoji
  shortcuts.

### Fixed
- Focus mode stops checking your screen while Windows pop-ups are off, since there's nothing to
  hold then.
- Quick text no longer sends you back to an app from long ago if tug's window reloaded while it was
  open.
- A music or video app that stops answering Windows can no longer slow tug's Bluetooth.

## v0.5.23 — 2026-10-30

Quick text from any app, Focus mode, calls that pause your PC's music, Rain soon pop-ups and voice
typing's Most accurate engine. It arrives through automatic updates, and is the first release to
roll out gradually (to 10% of PCs first).

### New
- **Quick text from any app.** Turn it on in Settings › Messages, then press Ctrl+Shift+Y wherever
  you are (or Ctrl+Shift+U or H) to text someone through your iPhone without opening tug. Pick a
  person, type, press Enter, and you're right back where you were. Esc closes it.
- **Focus mode** (Settings › Notifications, off until you turn it on). While you're presenting,
  gaming, in a meeting (another app is using your microphone or camera) or, if you choose, coding,
  tug holds its pop-ups. When you're done, one pop-up sums up what came ("4 texts from 2 people,
  1 missed call") and opens the Feed. Calls, verification codes and VIPs still come through.
- **Pause for calls.** When your iPhone rings, tug pauses music and videos playing on your PC
  (Spotify, a YouTube tab, a video player). Miss or decline the call and they carry on; after a call
  you answered, tug offers Resume. It never restarts something you paused or changed yourself. On
  by default in Settings › iPhone › Calls.
- **Rain soon** (Settings › Weather, off until you turn it on): a pop-up about 15 minutes before
  rain or snow starts at your weather place, with your phone's battery when it's low.
- **AI tools named on the card.** The "send this?" card names the app that's asking more often,
  like "Cursor (an AI tool)", even when the tool doesn't introduce itself. "(an AI tool)" is always
  there, so you always know an AI is asking.
- **Voice typing: Most accurate.** An opt-in engine for names and other languages (Whisper
  large-v3-turbo, an 834 MB one-time download). It's much slower than Accurate, which stays the
  default. It has its own language setting.
- **Your own words:** a personal dictionary in Settings, and the names of the people you text most,
  help voice typing spell them. All on your PC; it can be switched off.
- **App-aware voice typing:** in code editors and terminals it expects code words, in chat and mail
  names and everyday phrases.
- Voice typing's model downloads by itself, once, when you turn it on or pick an engine, with
  progress and Cancel in Settings. **Delete downloaded models** frees the space.
- **Support tug** (Settings › About and the README): sponsor tug on GitHub.
- tug has a **website**: davenee12.github.io/tug.

### Fixed
- After the iPhone comes back, texts reconnect within seconds instead of up to 5 minutes when the
  phone's message access isn't ready at first.
- After a brief Bluetooth drop, notifications (calls included) come back within seconds; they could
  stay dead for about 15 s.

### Under the hood
- Updated tokio, plist, rmcp, the Tauri CLI, vite, vitest and the GitHub Actions tug's checks use.
- A release now stops in its first minute, with what to do, if its tag's workflow files differ
  from main's (v0.5.22's draft had to be made by hand).

## v0.5.22 — 2026-10-27

A live harbor on the weather card, Send later, Remind me, one-click links and addresses in texts, a
Welcome back summary, music from the terminal, Report a problem and gradual updates. From #165. It
arrives through automatic updates.

### New
- **The weather card opens on a live harbor** of the weather where you are: the sun and moon where
  they really are between the place's sunrise and sunset, the moon in its real phase (lit the right
  way for your hemisphere), clouds from the cloud cover, rain or snow as hard as it's falling, fog,
  storms that flash, and waves from the wind's Beaufort force, with tug's own tugboat riding them,
  its pennant and smoke going the way the real wind blows. A caption gives the sunset by day, the
  moon and the next sunrise by night, and the sea state ("Force 4 · moderate breeze from the
  southwest"). It moves only while you can see it, and holds still with reduced motion.
- **The harbor shows your phone too:** new texts float by as messages in bottles (click them to
  open the newest), a missed call sets the lighthouse blinking coral (click it for your calls), and
  music playing on your iPhone drifts up from the tug as notes. Counts only, never names or words.
- **Daylight and the golden hour:** the caption marks the last hour of sunlight, and the card's
  details say how long the day is, how tomorrow compares, and when the golden hour starts.
- **Rain to the quarter-hour:** "Rain from about 5:45 PM, for about 30 minutes", with a small strip
  for the next two hours, in place of the 12-hour outlook when the forecast has it.
- **Before you head out:** with rain or snow due in the next two hours, or a freezing feels-like,
  and your iPhone at 30% or less, the weather card puts the two together: "Your phone's at 18%.
  Charge it before the rain at 5:45 PM."
- **Send later:** the clock beside Send schedules a text (in 20 minutes up to tomorrow morning). It
  waits above the box with Send now and Cancel and goes through your iPhone when it's due. A text
  more than 30 minutes late (tug was closed, the phone was away) is never sent by itself: it's held
  for you to Send now or Discard.
- **Remind me:** the alarm clock on a Feed row brings a text or notification back later (20
  minutes up to tomorrow morning) as a Windows pop-up with its own buttons. Reminders survive a
  restart.
- **Links, numbers, addresses and parcels are one click** in texts and notifications: Open link,
  Copy number or email, Open in Maps, Track parcel. Web links are one click only in texts from your
  contacts or numbers you've texted; from strangers and in other apps they stay plain text.
- **Welcome back:** after 20 minutes or more away from your PC, a card at the top of the Feed sums
  up what arrived meanwhile: texts by person, missed calls, a fresh code, other apps.
- **Calls in Ctrl+K:** search recent calls by name or number. A result never places a call by
  itself.
- **Music from the terminal:** `tug next`, `tug previous`, `tug play`, `tug pause` and `tug now`
  (what's playing), with Music controls and Phone status on in Developer tools.
- **Pickups saved** (Settings › About): a gentle count of the times tug spared you picking up the
  phone (a code copied, a reply sent, a call answered, a song skipped).
- **Report a problem** (Settings › About) opens GitHub's bug report form with tug's version and
  your Windows version filled in, and puts the diagnostics (phone numbers, names and message
  contents removed) on the clipboard for you to read through and paste. tug sends nothing itself.
- **"tug didn't close normally last time."** If this version of tug ended some other way than
  closing (a crash, but also a power cut or End task), it offers that report once.
- **Updates roll out gradually**, starting with the next one: each copy of tug keeps a random number
  from 0 to 99 to itself and takes a new version once its rollout reaches that number, so a problem
  in a release reaches a few PCs first and can be paused. **Check for updates** always takes the
  newest version at once. The number is never sent anywhere.

### Fixed
- Unlocking an encrypted iPhone backup again right after a wrong password could say "tug is already
  reading a backup."

### For maintainers
- `node scripts/rollout.mjs status | set | demand`: a release's rollout, downloads and reported
  problems; widening, pausing or finishing a rollout; and the demand goals. See docs/RELEASING.md.
- The README opens with a demo of the app, a download button and why the download is safe.

## v0.5.21 — 2026-10-27

Texts from the terminal without a click, and fixes from a review of voice typing. From #162 and
the release review. It arrives through automatic updates.

### New
- **Send `tug text` without asking** (Settings › Developer tools › The tug command, off until you
  turn it on, and only while Send texts is on). `tug text Sam "On my way"` typed in a terminal
  sends straight away instead of waiting for Send on tug's card, and says "Sending…" then who it
  went to. AI tools connected to tug, `tug text` run by a script with no terminal, and a name
  that only *contains* what you typed ("ann" for Joanne) still get the card; the start of a
  name ("tay" for Taylor) or a number is fine. It goes off by itself when Send texts, Let AI tools
  use tug or Revoke access turns things off. Anything that can type in your terminals, including
  AI agents that run commands in a real terminal window, looks like you to it. (#162)

### Fixed
- **Accurate voice typing no longer types made-up words after a cough or mumble.** On a hold it
  couldn't make out, the speech engine tried again up to five more times with random guesses and
  typed the last one, slowly. It now types nothing ("Didn't catch that").
- Words between two stars (`x * y * z`, `a ** b`) are no longer removed as if they were a sound
  note like `*coughs*`.
- On a PC where Windows' speech languages can't be listed, voice typing no longer switches itself
  off when the speech model can listen on its own.
- Turning voice typing off while the speech model is just arriving no longer leaves its shortcut
  working (Settings, a finished download and startup now take turns).
- Clicking Resume right as a download ends no longer shows it as paused while it runs.
- A download site that redirects somewhere tug won't follow now says the site is unavailable,
  not "check your internet connection".
- Voice typing with no window in front says "Click where the text should go" instead of "The
  window changed".
- In Settings, a voice typing change that fails no longer leaves the control showing it, and
  Ctrl+K no longer says "Voice typing is off" right after an error.
- `tug text` and `tug boat` only say "Check tug: Send or Don't send" once tug's card is really up,
  not before a "tug is already asking you about something else".
- Security: `ctutils` updated to 0.4.6 for a RustSec advisory (a constant-time comparison could
  compile to a branch on secret values). It's used through the hashing in tug's local connections.

## v0.5.20 — 2026-10-18

A bug-fix release (every fifth version is fixes only). It arrives through automatic updates.

### Fixed
- **Voice typing's accurate engine is now about 12× faster.** In v0.5.19 it took about 3 seconds
  to type a short phrase; it now takes about a quarter of a second, with the same accuracy. The
  v0.5.19 download had its speech engine built without its speed settings, and every release is
  now checked for them.
- **Ctrl+Shift+V (type the code) no longer types while you're still holding Ctrl, Alt or Shift.**
  Typed under a held key, the digits turned into shortcuts in the app. tug now waits for you to
  let go, and if a key is still down it types nothing and says "Let go of the keys".
- Apps the App Store has no icon for are asked about once a week again, rather than on every
  notification once the first week had passed.
- Deleting a conversation, and undoing it, is now noted in tug's log, with counts only (how many
  texts and notifications), never who or what.
- The `tug` command no longer crashes when another program hands it an unusual argument; it shows
  its usage instead.
- Routine updates to the libraries tug is built on (Tauri, Vue and others; minor and patch
  versions only).

## v0.5.19 — 2026-10-18

Accurate voice typing that still runs entirely on your PC. From #153, plus #152 and the fixes from
the release review. The first release delivered by the automatic updater.

### New
- **Accurate voice typing (Whisper), on your PC.** Settings › General › Voice typing › Speech
  engine: **Accurate** uses whisper.cpp with an English speech model, a **one-time 78 MB download**
  you start yourself (progress, Cancel, and an interrupted download picks up where it left off).
  It's far better with short commands and code words ("check logs", "camel case user id"): on the
  test phrases it typed 23 of 24 exactly right, against 7 of 24 for Windows' recognizer, in about
  a quarter of a second on a recent laptop. Your voice never leaves the PC; the download is the
  only thing that goes online, and it's checked against a fixed fingerprint before it's used.
  **Basic** (Windows' own recognizer, no download) listens until the model is there, for other
  languages, and on processors that can't run Accurate. (#153)
- Settings says when your microphone is a Bluetooth headset in phone-call mode, which lowers
  accuracy. (#153)

### Fixed
- **Turning voice typing on no longer closes tug.** (#152)
- **From the release review:** (#153)
  - tug.exe links the C and C++ runtimes in again, so it starts on a PC without the Visual C++
    redistributable; the release build now fails if the exe needs any DLL that isn't part of
    Windows.
  - On a PC with no Windows speech language, voice typing turns on by itself once the model has
    downloaded, and says so (and lets go of its shortcut) when nothing is left to listen, for
    example after picking Basic.
  - A speech model that fails its check is deleted and downloaded again; one that just won't start
    on this PC is kept, Settings says so, and Basic listens without retrying on every hold.
  - With too little free memory, a hold uses Basic and Settings says why.
  - Whisper playing its own prompt back on a cough is no longer typed.
  - The model downloads only from Hugging Face's servers, and a download site that refuses says so
    instead of promising to resume.

### Known limits
- **Accurate is English only.** Other languages use Basic.
- Building tug locally now needs **CMake and LLVM** (libclang) as well as Visual Studio's C++
  tools; see CONTRIBUTING.md. Releases are built in GitHub Actions.
- Accurate needs a processor with AVX2 (every Intel CPU since 2013 and every AMD Ryzen) and about
  250 MB of memory while voice typing is on.

## v0.5.18 — 2026-10-17

Your whole message history, album art, automatic updates, files to your iPhone from the command
line and a new game. Merged as one release from #141, #142, #143, #144, #145 and #146, plus fixes
from the release review.

### New
- **Bring in your full history** (Settings › Messages): from a backup of your iPhone on this PC
  (made with the Apple Devices app or iTunes, encrypted or not), tug brings in your conversations
  with each person, the texts you sent from the iPhone included, with their photos and videos.
  It all stays on your PC, texts tug already had aren't added twice, and **Remove imported
  history** takes it out again. (#146)
- **Album art and colours on the music card,** looked up in Apple's music catalog by artist and
  album when Spotify isn't the one playing. On by default; **Show album art** in Settings ›
  General turns it off. (#142)
- **Automatic updates:** once they're set up for tug's releases, new versions download quietly and
  an **Update** button appears; tug restarts only when you click it (or quit). The portable app
  points you to the download instead. Settings › About shows whether this copy can update. (#143)
- **tug boat:** send files to your iPhone from the command line (`tug boat report.pdf`) or from AI
  coding tools (`send_file_to_phone`). Every send stops at tug's card until you click **Send**,
  waits for your phone to download it, and says honestly how it went. Off until you turn on
  **Send files to your iPhone** in Settings › Developer tools. (#144)
- **Harbor Stack:** a new stacking game. Drop containers onto a swaying boat, with a daily stack in
  your real weather and a two-player stack-off. Your iPhone works as a sideways, gamepad-style
  controller for both games. (#145)

### Better
- **Messages holds only texts you can reply to.** WhatsApp, Teams, Slack and other chat apps stay
  in the Feed, one stack per app, with no reply box tug couldn't send from. (#141)
- **Play a game** (the Play button, Ctrl+K or the taskbar) opens a picker for Tugboat Run and
  Harbor Stack. (#145)
- **From the release review:**
  - Group chats aren't brought in from a backup, so Messages keeps only conversations tug can
    reply to; the import says how many group texts stay on your iPhone. (#146)
  - Album art asks Apple at most 20 times a minute, stops straight away when you switch it off,
    and refuses images far bigger than a cover. (#142)
  - iPhone photos: tug says which free Microsoft extension is missing, HEIF Image Extensions or
    HEVC Video Extensions. (#146)
  - The phone controller's log stays short during long games. (#145)

### Fixed
- **From the release review:**
  - **Bring in your full history:** two different texts with the same words a few hours apart
    (an "ok", say) are no longer merged, and a new text from your iPhone is never dropped as
    "already in the backup". A Bluetooth copy tug does recognise is kept hidden behind the
    backup's, and comes back if you remove imported history. (#146)
  - Reading a big encrypted backup no longer loads its whole manifest into memory and Cancel
    answers at once; Clear history no longer freezes the window; photos are copied whole or not at
    all; a backup that stops being readable halfway (a drive unplugged) stops the import instead
    of reporting photos as "not in the backup"; a damaged backup can't hold the unlock forever.
    (#146)
  - **tug boat** never touches files on another computer (network shares, mapped drives, or links
    to them), so asking can't make Windows sign in to someone else's server; it never sends a
    file's hidden data stream; piped input is read only from the command's own copy, which is
    deleted even if the command is killed; turning sending off withdraws files still on offer,
    `--no-wait` ones included; and the card shows a file's folder without hidden direction tricks.
    (#144)
  - **Album art** only ever comes from Apple's image servers, checked properly and without
    following redirects, and an old lookup can't trigger a duplicate one. (#142)
  - **Games:** the taskbar's Play a game during a game no longer throws the game away; two quick
    taps on the phone's Drop are two drops; a press held up by a Wi-Fi blip never fires late.
    (#145)
  - **Updates:** if the installer can't start, tug comes back instead of staying hidden; an update
    restart doesn't repeat a taskbar task; updates download only from tug's own GitHub releases;
    and the release signing key is used only in a separate, owner-approved job that never runs
    npm or cargo. (#143)
  - Chat-app stacks in the Feed don't all show as new after upgrading. (#141)

### Known limits
- **Automatic updates need a one-time setup by the owner** (the signing key and GitHub's release
  environment, see docs/RELEASING.md), and they can't reach v0.5.17 or older, which don't have the
  updater: install v0.5.18 by hand once. A build without the key says so in Settings › About and
  never checks.
- Group chats aren't brought in from a backup.
- Texts you send from the iPhone itself appear in tug only through **Bring in your full history**,
  as of the backup's date; iOS doesn't share them over Bluetooth.
- iPhone photos (HEIC) need Microsoft's free **HEIF Image Extensions** and **HEVC Video Extensions
  from Device Manufacturer** to show in tug; without them they open in Photos.
- **Going back to v0.5.17** after this version: v0.5.17 sees a newer database and leaves it as it
  is. Texts brought in from a backup show there as ordinary texts without their photos, Remove
  imported history isn't there, and its Clear history leaves the copied photos on disk. Coming
  back to v0.5.18 or later puts it all right.
- The installer isn't code-signed yet, so Windows SmartScreen still warns about it.
- Nothing in this release was tried against a real iPhone or a real iPhone backup before release:
  please report anything that looks wrong.

## v0.5.17 — 2026-10-17

Texts that send right away, a shared clipboard, smart replies and privacy while you share your
screen, plus a full round of fixes. Merged as one release from #126, #127, #128, #129, #130, #131,
#132, #133, #134, #135, #136, #137, #138 and #139, plus fixes from the release review.

### New
- **Smart replies:** a text gets up to three one-tap replies, on its Windows pop-up and above the
  composer in Messages ("Calling you now", "On my way", "Yes / No / Let me check"…). Picked on
  your PC, never for codes or automated senders. On by default; turn it off or change your own
  three in Settings › Notifications. (#127)
- **Previews stay hidden while you share your screen or present:** during a Teams, Zoom or browser
  screen share, a PowerPoint slide show, a full-screen app or a duplicated display, pop-ups say
  only "Messages · New message", and texts and names in tug's window are blurred until you press
  Show anyway. On by default (Settings › Notifications). (#129)
- **Shared clipboard:** "Send clipboard to iPhone" (tray, Ctrl+K or the Tugboat panel) puts your
  PC's text or picture on your phone over Tugboat's encrypted Wi-Fi link, and "Paste to PC" on the
  phone does the reverse. Nothing says "sent" until your phone has it. (#130)
- **Voice typing:** hold Ctrl+Alt+Space, talk, let go, and tug types what you said into the app
  you're in, code-aware ("open paren", "camel case"…). Recognized on your PC by Windows; nothing is
  sent or saved. Off until you turn it on in Settings › General. (#131)
- **Taskbar quick actions:** right-click tug on the taskbar for New message, Tugboat, Copy latest
  code, Play Tugboat Run and Settings. (#128)
- **Tugboat Run:** a daily course sailed in your real weather (with a streak), and two-player
  races side by side, on the keyboard or one phone each. Player 2 scans their own code, which can
  only steer. (#135)
- **"iPhone forgot this PC":** when you tap Forget This Device on the iPhone, tug now says so and
  offers **Pair again**, instead of "iPhone away" forever. (#126)

### Better
- **Texts send immediately:** a send jumps ahead of whatever tug was doing with your phone
  (syncing, contacts, marking read), and an open connection goes straight to sending. (#133)
- **Lighter contacts checks:** tug asks the iPhone whether contacts changed (every 10 minutes, or
  sooner when something suggests it) instead of downloading them every minute, and stops checking
  on window focus. (#139)
- **Photos look like photos:** a photo text shows "📷 Photo · Open it on your iPhone" instead of
  "Attachment: 1 Photo", and texts in other encodings no longer turn into "�". (#138)
- **Statuses never go stale:** every status update is ordered, so tug can't get stuck on
  "Connecting…" after it connected, and a slow start retries by itself instead of holding back
  pop-ups. (#132)
- **Spotify, toggles and the Feed tell the truth:** switches go back if a change couldn't be saved,
  Shuffle and Repeat don't flip back, "You're all caught up" only shows when it's true, the seek
  bar works from the keyboard, and the sidebar fits at 125% and 150% zoom. (#134)
- **Tugboat on more PCs:** works with Windows Security's Controlled folder access (files go to
  Downloads\Tugboat) and with Hyper-V network adapters. Start with Windows only uses your own
  account's settings, and tug no longer delays Windows shutdown. (#136)
- Copying a code by hand (Ctrl+Shift+C, the code chip, a pop-up's Copy code) is now private too:
  kept out of clipboard history and cleared after 2 minutes. Ctrl+Shift+V still types the latest
  code. (#137)

### Fixed
- **Calls:** typing Space or Enter while a call rings can't answer it, on the call card or in the
  Feed. (#137)
- **Texts:** a send report can no longer mark the wrong text sent or failed; when tug can't tell
  which of two texts failed, both say "May have sent" instead of "Sent". A reply or call-back never
  goes to a guess between two people with the same name: the pop-up offers "Open in tug". (#137)
- Clear history never reuses old notification numbers and only says "History cleared" when it
  worked; the low-battery alert doesn't repeat after a restart; names are learned much faster on
  a long history. (#137)
- Start over fully resets texts and contacts, cancelling a PIN prompt no longer breaks the next
  pairing, and Bluetooth calls that hang can't freeze tug. (#139)
- **From the release review:**
  - Two-player Tugboat Run: Player 2 scans its own code, which can only steer and can never reach
    your files, texts or clipboard, or keep Tugboat open by itself. (#135)
  - Hiding previews fails safe: if tug can't check your screen in time, the pop-up is hidden
    rather than shown, pop-ups already on screen are taken back when hiding starts, the window
    doesn't flash unblurred, and Ctrl+K results are blurred too. (#129)
  - Voice typing types a line break only in Notepad, Word, Outlook, OneNote, Teams, Slack and
    Discord (a space elsewhere, never Enter), and types nothing while Ctrl, Alt or Shift is still
    held. (#131)
  - "iPhone forgot this PC" no longer fires on a working connection that blips, or on refused
    requests alone (for example with Share System Notifications off). (#126)
  - Texts: a send report is only matched to texts already sent when it arrived; Start over drops
    the old phone's queued mark-reads and texts device; half an emoji shows as one "�"; a text
    re-listed after the update isn't shown twice. (#133, #137, #138, #139)
  - Switches only go back for the newest press, the first pop-ups after a restart are never
    swept away with the last run's, Start with Windows never moves another account's entry, and
    Copy diagnostics also hides the short and web forms of your user folder. (#134, #136)

### Known limits
- Texts you send from the iPhone itself don't appear in tug (iOS doesn't share them with
  accessories); texts you send from tug do.
- iOS shares only about the 10 newest incoming texts, and no attachments: photos say to open them
  on your iPhone.
- Nothing in this release was tried against a real iPhone or a real screen share before release:
  please report anything that looks wrong.

## v0.5.16 — 2026-10-10

Play, listen and sign in faster. Merged as #116, #117, #118 and #119, together with v0.5.15's security work (#107).

### New
- **Tugboat Run:** a quick harbor game. Steer a tugboat past buoys, logs and boats, collect
  coins, and beat your best score. Play with the keyboard, or scan the code and **use your
  iPhone as the controller** (slide to steer, tap Boost to hop). Open it with the Play button
  next to tug's name, or search "game" in Ctrl+K. Settings › General can hide games.
- **Play iPhone audio on this PC:** a speaker button on the music card turns your PC into a
  Bluetooth speaker for your iPhone; Stop hands the sound back. Optional: turn on automatically
  when your iPhone connects.
- **Phone volume bar** on the music card: click, drag, scroll or use the arrow keys; tug steps
  your iPhone's volume one notch at a time.
- **Code fill:** new verification codes copy themselves (kept out of clipboard history and
  cleared after 2 minutes), and Ctrl+Shift+V types the latest code into the box you're in.
  Both can be turned off, and the shortcut changed, in Settings › Notifications.

## v0.5.15 — security (not released on its own; included in v0.5.16)

- Automatic dependency, licence and code scanning (cargo-deny, npm audit, CodeQL) on every
  change; weekly dependency updates.
- The window can only use the permissions it needs, under a stricter content security policy.
  docs/SECURITY-MODEL.md explains what tug protects against.

## v0.5.14 — 2026-10-10

A little more life in tug. Merged as #106.

### New
- **A greeting that matches the moment** at the top of the Feed: the time of day plus your
  weather and a light suggestion ("Good morning ☀️ 84° and sunny. Pool weather.").
- **The rope logo gives a little tug** whenever your iPhone connects or reconnects.
- A couple of small surprises for the curious. Animations play once and skip entirely when
  Windows' reduce-motion setting is on, so tug stays just as light on your PC.

## v0.5.13 — 2026-10-09

A faster, steadier tug that works on more people's PCs. Merged as #103 and #104.

### Improved
- **Much lighter on your PC.** tug's window used about a fifth of a CPU core just sitting there
  while music played; now it's close to nothing, and nothing at all while tug is in the tray.
  Switching tabs, opening conversations and typing feel quicker.
- **Steadier reconnects.** If your iPhone restarts, tug says "Your iPhone restarted. Unlock it and
  tug reconnects by itself" instead of suggesting you pair again. A freshly paired phone isn't
  called "away" after one slow first connect, and tug checks less often when your phone has been
  gone for hours. Texts reconnect within seconds after the phone drops them, and say "Reconnecting
  to your texts…" instead of a setup message.
- **`tug boat` finds the file you meant** anywhere on your PC (via Windows Search), and asks when
  several files match.
- **iPhones set to other languages:** Clear, music details and verification codes work beyond
  English; Clear never acts on a call's Decline or End button.

### Fixed
- Notification times are right when your phone and PC are in different time zones.
- Clear history deletes texts for good (they don't come back from your phone), clears recent
  calls, and says exactly what it does.
- Tugboat's help explains Public vs Private networks and the firewall prompt on non-admin accounts.
- An Android phone gets a clear "This doesn't look like an iPhone" message.
- "Mute calls" describes what it really does.
- The `tug` command and AI tools work on Windows' built-in Administrator account.

## v0.5.12 — 2026-10-07

tug for developers: your AI tools and your terminal can use your phone through tug, always with
you in charge. Plus a reliability release: a steadier connection, texts and notifications that
don't go missing, and screens that tell the truth. Merged as #93–#101. tug is now open source
under the MIT licence. The connection and texting fixes are built and unit-tested but haven't all
been tried on a phone yet.

### New
- **Developer tools** (Settings › Developer tools, **off until you turn it on**): tug runs a local
  MCP server for AI tools such as **Claude Code, Codex, Cursor and VS Code**, with copy-paste setup
  for each. Once on, AI tools can find the newest verification code, search your texts and
  notifications, read GitHub, Slack, Linear, Jira, Sentry, PagerDuty, Vercel and Netlify
  notifications, look at files you sent with Tugboat, see your phone's battery and what's playing,
  control music and ask to send a text. Each of these has its own switch; **verification codes,
  music controls and texts start off**.
- **Texts are always your call:** when an AI tool (or `tug text`) wants to send a text, tug shows a
  card with who it's to and the exact message. Nothing is sent unless you click **Send** within
  2 minutes; focus starts on Don't send, Esc means Don't send, and Send only works once the card
  has been up a moment and tug's window is in front.
- **The `tug` command:** `tug code` (the newest code, `--copy` to put it on the clipboard),
  `tug boat <file>` (send files to your phone with Tugboat), `tug text <name> "<message>"`,
  `tug status`, and `tug mcp` (the MCP server). **Add tug to PATH** in Settings puts it in any new
  terminal, only for your Windows account, and **Remove from PATH** undoes it.
- **Connected tools and Revoke access:** Settings lists which tools have used tug and when, and
  Revoke access disconnects all of them at once.
- **Pop-up sound** switch in Settings › General, for when the iPhone's own chime is enough.
- **A warning when Windows is blocking tug's pop-ups**, with a button straight to the right Windows
  setting.

### Improved
- **Steadier "iPhone away":** when the phone is out of range or locked, tug shows one calm status
  instead of flickering between Connecting and Disconnected, and stays responsive to clicks while
  it waits.
- **Faster recovery after a Bluetooth blip:** notifications come back within a moment instead of
  being dead for about 15 seconds.
- **Waking the PC keeps a healthy connection** instead of always reconnecting from scratch, and
  rebuilds one that didn't survive the sleep right away.
- **Sync Contacts tells the truth:** it shows Off when the iPhone isn't sharing contacts (instead of
  "Checking…" forever), and tug notices it being turned on or off within seconds while the
  switches are on screen.
- **Every status agrees:** the sidebar, Settings › iPhone, the connection panel and the health rows
  use the same wording for the same state.
- **Spotify on a speaker:** Now Playing shows the real song, artist and the device it's playing on,
  and Play on marks the device that's actually playing.
- **Spotify search shows each song once**, instead of one row per album or edition.
- **Recent calls are kept** across restarts, and still load when texts can't connect.
- **Names on texts:** a contact saved as "+44 …" now matches a text from "07…", and people who
  text from an email address get their name too.
- **Skip buttons only say 15** when the jump really is 15 seconds (podcasts and audiobooks skip
  their own amount).
- **A photo with no caption** reads "Photo or attachment — open it on your iPhone" instead of
  "(no preview)".
- Many wording fixes so what tug says matches what it does: Data & privacy lists Spotify and
  Tugboat under what goes online, the Connect panel only says it's looking while it is, a tray
  **Settings…** item and a Settings button on the Connect panel, Mute calls lives under Quiet hours,
  and Tugboat asks before closing when the phone hasn't saved files yet.

### Fixed
- **One press, one music command:** a press made while the phone was slow to answer could go out
  twice (two Plays cancel out, two Previous skip two songs).
- **Pop-up replies always show in the conversation.** If the window missed the reply while hidden
  in the tray, tug adds it when you press the pop-up or come back to the window (this fixes the
  known issue in v0.5.11).
- **Texts that arrive while the iPhone reconnects pop up** instead of being treated as old news;
  more than three at once become one summary pop-up.
- **Unread counts stay right while tug is hidden,** and the tray icon shows a dot when there are
  unread texts.
- **Deleted conversations stay deleted,** including their older texts and notifications, and Undo
  brings back exactly what was deleted.
- **Retry doesn't send a second copy:** it resends the same message to the same number.
- **No more stuck "Sending…":** a send shows straight away even when tug is busy, a send cut off by
  quitting is marked failed with Retry, and a send that may have reached the phone says "May have
  sent — check your iPhone" rather than risking a double text.
- **Texts read in tug are marked read on the iPhone** even if it was out of reach at the time.
- **One slow text can't hold up every newer one.**
- **A quick reply sorts after the text it answers.**
- **An honest note when texts may be missing:** after time away, if the iPhone only shared its last
  10 texts, the conversation says earlier ones may only be on the phone.
- **Weather:** changing place can't be overwritten by the old place's forecast, and "Today" moves on
  at midnight even offline.
- **The low-battery alert fires at launch** when the phone is already low.
- **Pop-ups follow your settings from the first second** (muted apps, quiet hours, VIPs), and turning
  tug's notifications back on in Windows works without a restart.
- A failed reply from a pop-up says it wasn't sent and points to Retry.
- Group texts can no longer teach tug the wrong name for a person.
- The sidebar no longer shows "Connecting…" next to "Bluetooth is off".

### Developer
- **Developer bridge:** `crates/tug-bridge` (named pipe with a protected DACL and explicit owner,
  versioned JSON lines, HMAC token proof over fresh nonces so the token never crosses the pipe;
  clients refuse a pipe not owned by the user at medium integrity or above and never show
  pre-auth text; token file labelled medium/no-read-up) and `crates/tug-cli` (the `tug` command
  and an `rmcp` stdio MCP server, shipped as `bin\tug.exe`). App side in `src-tauri/src/devtools/`:
  switches, per-tool rate limits, the confirmation state machine (`confirm.rs`), PATH (HKCU only),
  content-free tool logging. Results carrying other people's words are wrapped as untrusted data.
  Independent security review: the block and all should-fixes applied. See docs/DEVELOPERS.md.
- Verification codes have a Rust port tested against the same `src/lib/codes.cases.json` as the
  TypeScript.
- Connection decisions are pure functions in `link_policy.rs` (blip recovery via `on_closed`, the
  sticky `away` status, wake keep-or-relink); the radio is re-read every 45 s while not On;
  advertising retries every failure with backoff.
- `ams::CommandGate` in the Bluetooth actor drops a duplicate media command pressed before the
  previous one finished or within 300 ms (volume exempt).
- `map/contacts_watch.rs` decides when an empty phonebook means Sync Contacts is off
  (`DeviceStatus.contactsOff`) and the pull schedule; `src/lib/phoneSwitches.ts` and
  `connectionStatus.ts` are the one source for switch and link wording.
- Texts: the pending row is saved before the MAP worker gets it (`MapCommand::Deliver`), a new
  `unconfirmed` status, `after_push_failure`, a queued mark-read list, per-text fetch timeouts.
  Schema v9 (`messages.gap_before`), v10 (drop group-like aliases), v11 (`contacts.match_key`).
- Notifications: `upsert_notification` reports `fresh`; reconnect-gap pop-ups
  (`src/lib/reconnectPopups.ts`); unread marking waits for `canSee` (`src/lib/attention.ts`);
  conversation delete by key with a delete stamp; pop-up decisions wait for settings.
- Dev mock: `?devtools`, `?devconfirm`, `?speaker`, `?popupreply` (`&missed`).
- Open-source foundation: MIT licence, README, CONTRIBUTING.md, SECURITY.md, CODE_OF_CONDUCT.md,
  issue and PR templates, docs/FEATURES.md and docs/ARCHITECTURE.md. Agent notes (CLAUDE.md,
  `.claude/`) are no longer tracked.

## v0.5.11 — 2026-10-07

Tugboat: send photos, files and text between your phone and PC over Wi-Fi, with no app on the
phone. Plus your exact iPhone in the sidebar and a round of fixes. Merged as #83–#90. Tugboat was tried both ways on a real iPhone over home Wi-Fi.

### New
- **Tugboat** (button under your phone in the sidebar, or Ctrl+K "tugboat"): scan the QR code with
  your phone's camera and a tug page opens in Safari or Chrome. Send photos, videos, files and
  pasted text to the PC (files land in Pictures\Tugboat, text on the clipboard), and drag files onto
  tug to send them to the phone. Works on your Wi-Fi only, every transfer is encrypted, and it turns
  off when you close it or after 10 idle minutes. Received files carry Windows' "downloaded"
  mark, so a disguised program triggers the usual warning before it runs.
- **Your exact iPhone** in the sidebar and Settings › iPhone: tug reads the model over Bluetooth
  and shows its name ("iPhone 15 Pro Max") with tug's own drawing of that design.

### Fixed
- **One conversation per person:** WhatsApp and Snapchat sometimes hide an invisible mark in the
  sender's name, which split one person into two conversations (one without their photo).
- **Spotify back/forward 15 s** jump to the exact time instead of restarting the song.
- **Weather updates on its own** every 15 minutes, when you come back to tug, and "now" follows
  the clock between updates.
- **A stalled Bluetooth adapter** no longer looks like the PC waking from sleep: tug pauses,
  reconnects cleanly, says "Reconnecting…", and keeps the iPhone able to find the PC.

### Known issues
- A reply typed in the Windows pop-up is sent, but sometimes didn't appear in the conversation.
  Fixed in v0.5.12.

### Developer
- `tugboat/` (axum on the LAN IPv4 only, HKDF + XChaCha20-Poly1305 per chunk, MAC-authenticated
  requests, first phone binds the session, resumable uploads, own hyper accept loop with header
  timeout and a 32-connection cap), phone page in `src/tugboat-page/` (bundled @noble/ciphers);
  independent security review: no blocks, all should-fixes applied.
- Bluetooth inventory (`bt_inventory/`): one privacy-safe `bt-inventory:` log line per app run
  and 15 minutes later; findings feed v0.5.13.
- Wake detection compares sleep-inclusive and awake-only clocks on its own thread; GATT
  operations run on bounded helper threads; wedge detector relinks a stalled adapter.
- Personal data removed from fixtures, docs and comments; release builds use
  `npm run build:release`, which strips local paths from the exe.

## v0.5.10 — 2026-10-06

Bug fixing only (every fifth release is a stabilization release). Merged as #77, #79–#81, after an
independent code review whose five blocks were all fixed before merge. Built and checked; hands-on
testing on the iPhone follows.

### Fixed
- **No more all-night reconnect loops.** When the iPhone is locked after a restart, tug shows
  "Unlock your iPhone" and waits longer between tries (up to 2 minutes) instead of retrying every
  30 seconds all night; texts back off the same way (up to 5 minutes). It still reconnects at once
  when Bluetooth comes on, the PC wakes, or you open the iPhone screens.
- **tug reconnects when the PC wakes from sleep**, instead of waiting on an old timer.
- **A split-second Bluetooth blip no longer loses the notifications already on your phone.** A
  real disconnect is still handled as one.
- **Spotify is read once per song** instead of every 30 seconds, so Spotify's rate limit stops
  biting. tug waits a moment after the song changes and checks it's the right song before showing
  its cover and Like, so Like can never save the previous song.
- **Clearing a notification the phone already dropped** no longer shows an "ATT error 0xA2"
  message; it's simply done.
- **The sidebar no longer cuts off** Now Playing's bottom controls on 1366×768 laptops; on shorter
  windows Like/Dislike sit by the title and ±15 s by the times, so every control fits.
- **The Calls list stays put** when a new call arrives.
- **A verification code can't pop up twice** when its text and notification arrive together.
- **Contact names on texts stay right** after contacts change (a deleted contact's name goes,
  names the phone sends with texts stay).
- Removing a notification no longer stalls the queue of notification details behind it.
- After Forget, Settings no longer says the iPhone is locked.

### Developer
- Image caches are capped (Spotify art 100 MB, app icons 50 MB; contact photos are never trimmed),
  trimmed at startup and at most once a minute after writes (`cache_trim.rs`).
- Crash diagnostics: frontend errors and WebView2 process failures are logged (redacted,
  rate-limited) to tug.log (`frontend_log.rs`, `webview_watch.rs`, `errorReport.ts`).
- Link events carry their own timestamp, so blip vs real outage is judged on when it happened, not
  when the actor got to it. Status gains `awaitingUnlock`; Spotify player snapshot gains `trackName`.
- Docs: `docs/COMPANION-PLAN.md` (companion apps, and the settled tug Drop design for v0.5.11).

### Verify on hardware
- Overnight with the phone locked: a handful of retries, "Unlock your iPhone" shown, quick
  reconnect after unlocking.
- Sleep and wake the PC: tug reconnects within seconds.
- Spotify: skip songs; cover and Like follow the right song.

## v0.5.9 — 2026-10-05

Easier connecting, a full Spotify panel, quiet hours, and contact photos. Merged as #63–#75.
Tried on a real iPhone where noted; Spotify search was built and reviewed but Spotify's rate limit
blocked a live test tonight.

### New
- **One-screen connect** replaces the setup wizard: tug opens on its main window with a
  "Connect your iPhone" panel that finds your phone, pairs with the code shown in tug, asks you to
  tap Allow, and waits until all three iPhone switches are on (or "Skip for now") before turning
  into your Feed. The same panel lives in Settings › iPhone. *(Proven in several clean setups.)*
- **Spotify panel:** search and play any song (it continues through its album), add to queue,
  save to Liked Songs, add to your playlists, album and artist pages, Recently played, Your top,
  Up next, drag-to-seek on Now Playing, and **Play on** to choose your iPhone or another Spotify
  device. Ctrl+K: "play <song or artist>", "queue <song>", "spotify".
- **Quiet hours, app mute and VIPs** in Settings › Notifications: hold pop-ups on a schedule, mute
  pop-ups per app, and let chosen people always get through. Calls still ring unless you turn on
  Mute calls.
- **Contact photos** from your iPhone in Messages, Calls, the Feed and Ctrl+K. *(Tried on a real
  iPhone.)*
- **More music controls:** skip back/forward 15 seconds, and Like/Dislike in Apple Music, shown only
  when the player supports them.
- **What's new** card once after each update, and in Settings › About.

### Fixed
- **Connecting:** the panel keeps scanning so a phone made findable later still shows; waits up to
  15 s for the notifications side after pairing; spots a leftover Windows pairing and offers Use or
  Remove; switches go green within about 10 s of being turned on.
- **Texts are never held up by contacts:** contacts re-sync in about a second and photos load
  separately in the background (they had blocked texts for a minute).
- **Low-battery alert** now actually pops up (it used a pop-up path that didn't show).
- **Spotify** stops asking while Spotify says to slow down, asks far less often, and explains a
  wait in plain words.
- One row per iPhone in setup, and the Sync Contacts check reflects what the phone shares now.
- The sidebar no longer scrolls; Settings sections fit better.

### Known limits
- iOS reports every message as a text over Bluetooth, so tug can't tell iMessage from SMS
  (bubbles stay neutral).
- Spotify extras need Premium and, while tug's Spotify app is in Development Mode, a listener
  added in its Spotify dashboard.

## v0.5.8 — 2026-10-05

Smoother setup, texts that arrive instantly, and Spotify. Merged as #48–#61; tried on a real
iPhone where noted.

### New
- **Setup finds your iPhone and pairs it from tug.** Open Settings › Bluetooth on the iPhone and
  tug lists it by name; click Pair, the code shows in tug, and that one pairing brings
  notifications, music, battery and texts. No LightBlue needed. Tapping the PC on the iPhone (or
  Windows' "Add a device" pop-up) still works: tug says Windows will show the code, then offers
  your iPhone. *(Both paths proven on a real iPhone, including two setups from a clean install.)*
- **Setup tells you what to do:** "Look at your iPhone and tap Allow" while the phone waits on
  you, a checklist of the iPhone's three switches naming the one that's off, a confirmed
  **Start over** for old or duplicate pairings, and your phone's real name instead of "iPhone".
- **Texts arrive the moment your phone gets them** (live texts), with **Sending… → Sent** on
  texts you send. If the phone drops the link, tug reconnects by itself; checking every few
  seconds stays as a backstop. *(Connected and held on a real iPhone.)*
- **Codes that arrive as texts show in the Feed** with a **Copy code** button, even when the
  iPhone showed no banner, and pop up in Windows.
- **Settings › Connectors**, starting with **Spotify**: click Connect and sign in. Then your
  playlists (with covers) play on your iPhone, repeat and shuffle work, Like the current song,
  album art on Now Playing, and Ctrl+K "play <playlist>". If Spotify is closed on the iPhone, tug
  asks you to open it and starts the playlist as soon as it's open. *(Tried on a real account.)*

### Fixed
- The Feed keeps your place when notifications come and go; Messages opens on the newest text
  and doesn't pull you down while you read back.
- A new pairing no longer drops texts and notifications every few seconds while the iPhone waits
  for you to tap Allow.
- tug doesn't touch a phone until you've picked it in setup.
- Setup shows your iPhone once (it could appear twice, and one of the two couldn't pair).
- The setup checklist's Sync Contacts reflects what the phone is sharing right now, not contacts
  tug saved earlier.
- **Calls are never ended or declined by tug tidying up.** Dismissing a call notification (the ✕,
  or opening that person's conversation) could hang up a call in progress, such as a WhatsApp
  call right after answering it. *(Added to v0.5.8 on 2026-10-05; reinstall 0.5.8 from the
  release page if you downloaded it earlier.)*

### Known limits
- Spotify extras need Spotify Premium; while tug's Spotify app is in Spotify's Development Mode,
  only listeners added in its Spotify dashboard (up to 5) can connect.
- iOS only shares the 10 newest incoming texts with a new install, and no sent texts.

## v0.5.7 — 2026-10-05

tug feels built into Windows, plus a full stabilization pass. Media keys verified on a real iPhone;
the rest is built and checked, with hands-on testing continuing.

### New
- **Act from the Windows pop-up:** reply to a text right in the notification, Mark read, Copy code,
  Call back a missed call, or Clear — without opening tug.
- **Media keys and the Windows media panel** control your iPhone's music: play/pause, next and
  previous, with the song shown in Windows' media controls.
- **Open notifications on the web:** an Open button on any app's notification goes to that app's
  best page, or its own website (Gmail opens your inbox; a Google alert searches for what it's about).
- **Filter unknown senders:** texts from unsaved numbers, short codes and spam go to a collapsed
  "Unknown senders" list, out of your conversations, the unread badge and pop-ups (verification
  codes still pop up). Move someone to your conversations, or reply, and they're known.
- **Hold to change volume** on the Now Playing card.
- **Connection health** in Settings › iPhone, and **Copy diagnostics** for support (phone numbers,
  emails, your phone's name and Bluetooth addresses are hidden).
- **Start with Windows**, minimized to the tray (off by default).
- **Low phone battery alert** at 20% and 10%.
- **Finding your location** speaks in tug's voice ("Giving the map a little tug…").

### Fixed
- **Settings no longer seems to open and close by itself:** the Connection panel only appears if
  your phone has been away for 30 seconds, and Esc closing search no longer closes Settings too.
- **A draft can't be sent to the wrong person:** drafts belong to their own conversation.
- **Links open in your browser** (they could open File Explorer).
- **Recent calls clear** when you clear your phone's call history.
- **tug can't freeze** if the phone drops mid-connection: every Bluetooth step has a time limit.
- Lighter on the phone: contacts are re-checked at most every 10 s while the switches screen is
  open, and fast checks switch themselves off.
- Unknown numbers stay out of the new-message picker's Recent list.
- tug remembers your phone by its id, so renaming it can't confuse texts.

### Developer
- Live texts groundwork (MNS event-report parser, OBEX server framing, registration request),
  not yet switched on (v0.5.8).
- Calling anyone is parked (v0.5.13+); see ROADMAP "Parked" for the spike findings.

## v0.5.6 — 2026-10-05

Calls, real app icons and a steadier connection. Tested on a real iPhone.

### New
- **Incoming calls ring as a card over tug:** the caller's name large, rings rippling out, how long
  it's been ringing. **Answer** or **Decline** (Enter answers after a beat; Esc only hides the card,
  the phone keeps ringing). It goes as soon as the call does; the Windows pop-up still rings from the
  tray.
- **Calls tab:** your iPhone's recent calls (incoming, outgoing, missed), named from your contacts,
  kept current while it's open. Needs **Sync Contacts**.
- **Call back from tug:** any missed call still on your phone can be called back, from the Calls
  tab, the Feed ("Call back") or Ctrl+K (`call zoe`). Calling anyone else comes in v0.5.7.
- **Real app icons** in the Feed (Gmail, Instagram, LinkedIn…), fetched once per app from Apple's App
  Store; people keep their initials. Switch off in Data & privacy.
- **More Ctrl+K actions:** `copy code`, `clear all` (never a ringing call), `dnd`, `mark all read`,
  and typing an app's name jumps to its notifications.
- **Tray:** clicking the icon with unread texts opens the newest unread conversation.
- **Now Playing:** ↺ restarts the song.

### Fixed
- **tug reconnects by itself** when Windows closes its Bluetooth connection objects (e.g. after
  changing the iPhone's services in Windows), instead of silently missing notifications and calls.
- **"Texts stopped connecting"** shows in Settings when the texts pairing breaks, with how to fix it.
- **Renaming your iPhone** shows up in tug without re-pairing; contact changes arrive within 15 minutes.
- Logs keep five 2 MB files, so the minutes before a problem are still there.

### Developer
- `map/calls.rs` (PBAP call history), `map/health.rs` (texts pairing health), `app_icons.rs`
  (App Store lookup + cache), `hfp/` (experimental hands-free dialing; Windows' own hands-free driver
  blocks it on most PCs, see ROADMAP v0.5.7), all pure-tested; `cargo run --example hfp_probe`.
- New commands `get_calls`, `refresh_calls`, `dial`, `app_icon`, `place_lookup`, `set_watching`;
  status `textsPairing`/`textsDevice`/`pairingStale`; settings `ui.dialing`, `ui.appIcons`.

## v0.5.5 — 2026-10-05

Setup, settings and everyday shortcuts (Sprints 5–7), plus fixes from a full fresh-install test.

### New
- **First-run setup.** A step-by-step setup that explains before it asks, skips what's already fine
  and lights up as you go: Bluetooth checks, connecting your iPhone, **Share System Notifications**,
  then **Bring your texts over** (pairing for texts from Windows, with Show Notifications and Sync
  Contacts lighting up live), a first notification, and a few personal touches.
- **Settings page** (gear or **Ctrl+,**): General, iPhone, Notifications, Weather, Data & privacy and
  About, all in one place.
- **One-time codes.** A **Copy** chip on texts and notifications with a verification code; one click
  copies it and clears the notification on the phone. **Ctrl+Shift+C** copies the newest code.
- **Delete a conversation** from tug, with **Undo**. Nothing changes on the phone.
- **Ctrl+K actions.** Type `text zoe running late`, `play`, `next`, `settings` and more. When a name
  fits several people, tug asks instead of guessing.
- **Tray icon and taskbar dot.** tug keeps running in the tray when you close it (switchable), shows
  unread texts on its taskbar button, and Quit lives in the tray menu.

### Fixed
- **Setup never offers a keyboard, mouse or headphones as your iPhone.** Devices are told apart by
  what they report about themselves, then by name; anything unclear is asked about, not picked.
- **"Pair again"** appears when your iPhone has forgotten this PC, instead of tug retrying forever.
- **The phone's switches register in seconds.** While a switch is still off (first minutes after
  starting or pairing, or with setup or Settings open), tug checks every 2 seconds.
- **Sync Contacts switched on a little late** no longer means hours without names.
- **"Use my location"** names the place ("Portland, Oregon") instead of "Your location".
- Clearing a stack of notifications no longer stops at the first one the phone has already dropped.
- tug looks further back through your inbox on first sync, as far as the phone allows.
- Reconnects back off at the edge of Bluetooth range instead of retrying every few seconds.
- **Opening the new-message picker no longer clears another conversation on the phone.** The
  phone only clears for a conversation you clicked into, while nothing (search, the picker,
  settings) covers it.
- A notification dismissed on the phone while tug was fetching its details no longer comes back.
- A contact can't pick up an unsaved sender's name from one shared short text ("ok").
- One text the phone won't send over no longer stops newer texts from syncing.
- A text you sent can't get stuck on "Sending…" when the phone reuses a message id.
- A `>` in a text no longer hides the rest of its details (including whether it's read).
- Apps whose name lookup failed get asked again instead of showing a raw app id.
- Pop-up notifications are rate-limited: a burst becomes "N more notifications" (calls always ring).
- Esc closes search and the new-message picker from anywhere inside them.
- Weather: the "now" dot stays on its bar, and a stalled request can't leave the card loading.
- Removed the out-of-date "What tug can and can't do" box from settings.

### Developer
- GitHub Actions runs the full check suite on every PR and on main (Windows).
- `ble/actor.rs` split into six focused modules (a pure move, verified function by function).
- GATT notification handlers unregister themselves; GATT reads/writes time out after 10 s.
- Schema v5 (`hidden_at`) for deleted conversations. Discovered devices carry a `kind`; status carries
  `pairingStale`. Reverse geocoding runs natively (`place_lookup`); `set_watching` drives fast checks.

## v0.5.4 — 2026-10-05

Phone sync and weather (Sprint 4).

### New
- **Weather on the Feed.** A quiet card with the temperature (°F/°C switch beside it), today's high
  and low, your place and its local time, and the one thing worth knowing ("Rain likely around
  4 PM"). Drag it down for the next 24 hours and the week, drag it back up to close. Off until you
  choose **Use my location** or type a city; hide or change it any time (also in settings).

### Fixed
- **Opening a conversation clears it on the phone.** Notifications for the conversation you're
  reading leave your lock screen and the Feed, and its texts are marked read over Bluetooth, so the
  unread dot in the phone's Messages app clears too.
- **Renaming a contact on your phone no longer splits their conversation.** tug remembers earlier
  names, including renames made before this version, and keeps everything under the current one.
- A contact name saved from an inline reply no longer comes out garbled ("Zoer message").
- Message times sent with a time zone are kept instead of falling back to the sync time.
- A name the phone sends with a text shows until the number is a known contact.

### Developer
- Schema v3 (`unread_on_phone`, open-notifications index) and v4 (`contact_aliases`).
- Large-history timing test (50k notifications, 10k texts): every query the UI runs stays under
  20 ms. `cargo audit`: no vulnerabilities. 75 Rust tests, 25 frontend tests.

## v0.5.3 — 2026-10-05

Search release (Sprint 3).

### New
- **Search everything with Ctrl+K.** One search box finds **people** (by name or part of their
  number), **texts** and **notifications**, including ones you've already cleared. Pick a result to
  jump straight to it: texts open the conversation and highlight the message.

### Fixed
- Starting a conversation with **+** no longer leaves an empty duplicate once their first text
  arrives, and follows the text if it lands under their contact name.
- Notifications or texts that arrive while tug is starting up are no longer lost from the screen.
- Pop-ups (pairing, new message, search) keep keyboard focus inside them and close with Esc; the
  pairing pop-up starts on Cancel so a stray Enter can't approve it. Ctrl+N no longer fires while
  typing.
- The all-caught-up hint stays on one line.

### Developer
- Versioned database migrations (`PRAGMA user_version`); v2 adds full-text search over texts and
  indexes existing history on first launch. 67 Rust tests, 15 frontend tests.

## v0.5.2 — 2026-10-05

Stability release (Sprint 2): fixes found by a full review of the app, each with a regression test.

### Fixed
- **Replies can no longer go to the wrong person.** When one name has several numbers (two contacts
  with the same name, or one person with two phones), the reply box shows a **To:** picker with the
  number clearly chosen, instead of silently using whoever texted last.
- **No more wrong contact names:** tug only learns a name from a matching text when the match is
  unambiguous.
- **Notifications no longer vanish after a reconnect** when fetching their details fails; tug retries,
  and won't mark anything "cleared" unless it's sure.
- **Two identical notifications or texts** (e.g. two "ok"s) are both kept instead of merged.
- **Inline replies stay in the sender's conversation:** iOS titles them "zoe replied to you", which
  used to open a second conversation with the same message in both.
- **Messaging can't freeze or crash** on a stuck connection or a corrupt Bluetooth packet.
- **Now Playing progress no longer jumps back** when you change the volume.
- Fewer lost notification details around reconnects.

### Developer
- Frontend tests (Vitest) added to `npm run check`; 62 Rust tests.

## v0.5.1 — 2026-10-05

### Fixed
- One conversation per person: iOS sometimes pads a contact's name in notifications ("marco "),
  which split a person into two conversations. Names are now matched ignoring extra spaces and case.
- Avatars for names with emoji ("zoe 💜") no longer show a broken character.
- Contacts: when Sync Contacts is off, tug now shows the switch to turn on (iOS refuses with an
  unusual code that was previously reported as a generic error).

### Improved
- New message is a pop-up (Ctrl+N or +): people you've recently texted appear first without typing,
  then all contacts A–Z; search ignores case and accents and covers your message history.
- Replying from tug clears that person's notifications on your iPhone.

## v0.5.0 — 2026-10-04

First release. Verified end to end on a real iPhone with Windows 11.

### Notifications
- Every iPhone notification mirrored over Bluetooth LE (Apple Notification Center Service), with
  Answer / Decline / Clear acting on the phone.
- Compact feed: one row per conversation and per app, new-message badges, ✕ to clear a whole row.
  Anything cleared in tug, on the phone or on the watch leaves the feed — including items cleared
  while tug was closed.
- Searchable history kept on the PC; Windows toasts with per-app mute and do-not-disturb.

### Messages
- Reads your recent texts over Bluetooth MAP — including ones that never became notifications
  because you read them in the open conversation — and keeps them so history grows on the PC.
- Reply from the PC, and start a new conversation with **+** (contact name or number). iOS chooses
  SMS or iMessage. "Sent via iPhone" means the phone accepted it, not that it was delivered.
- One conversation per person: notifications and messages merged and de-duplicated; names from
  your contacts (PBAP) or learned automatically.

### Phone
- Now playing with play/pause/skip/volume, including what's already playing when tug starts.
- Battery level.
- Pairs with an iPhone already paired for calls/audio (e.g. through Phone Link); reconnects on its own.

### App
- Ctrl +/−/0 and Ctrl+wheel zoom, remembered. Single instance. Black rope app icon.

### Known limits
- No group texts, photos, or messages sent from the phone itself (iOS doesn't share them).
- No charging indicator yet (iOS exposes no charging flag over Bluetooth LE).
- First pairing uses the free LightBlue app on the iPhone.
