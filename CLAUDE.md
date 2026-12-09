# InterviewPal: brief for Claude Code

Build and maintain the app described in `docs/requirements.md`. Read that file first; it is the source of truth. `README.md` is the user guide and has the project layout. `docs/architecture.md` explains how the app is built (layers, state machine, data model, trade-offs); keep it in step when the structure changes, together with its styled twin `docs/architecture.html` (hand-drawn SVG diagrams; the Markdown file wins if they differ).

## Status

**v1 is complete.** All eleven build steps are done and the owner has tested the app in Chrome on a laptop and on a real phone. It is published at https://mehulp.github.io/interview-pal/ (repo: mehulp/interview-pal, pushed over SSH). Not yet tested: Safari and iPhone. Do not build the "Deferred to v2" or "Later" items in the requirements unless asked.

**v1.1 ("make it publishable") is complete** (steps 12 to 16 in `docs/requirements.md`): published interviewers with a NOTICE, the demo set, delivery analytics, the progress view and streak, and repo polish (tests, GitHub Action, README opening, changelog, pre-publish checklist). Tags `v1.0.0` (commit `7417913`) and `v1.1.0` are pushed, the site is live, and the README has its screenshots (the demo GIF was skipped).

**v1.3 (record and replay answers) is built** (steps 20 to 25 in `docs/requirements.md`): optional recording with a target length, an unsaved-recording panel on every tab, saving to IndexedDB, and a Recordings card on the History tab. Not yet tagged or pushed. The browser checks were done in headless Chromium with a fake microphone; real-microphone checks are the owner's (listed in the requirements).

**v1.4 (record video, download only) is built** (steps 26 to 30): a Video choice in the recording mode (Off by default; it was an unticked Include video box before UX redesign Step 4), a small mirrored preview in the recorder panel while recording (the screen is never taken over; the file holds only the camera and microphone; up to 7 minutes), and a review with Download only. Videos are never stored by the app. Not yet tagged or pushed; real-camera checks are the owner's (listed in the requirements).

**Pilot: Study Hub link (released 2026-11-20: InterviewPal `93a96af`, Study Hub `94a1f63`, items migration 0005 live; both `main` branches were fast-forwarded and auto-deployed)**: `src/packs.js` ships curated packs (format v2: key, version, goal, 6-8 questions with stable IDs; eight packs so far, all reviewed; template and checklist in `docs/pack-authoring.md`; `applyPack` installs and updates them without overwriting edits) and parses links `?pack=<key>&plan=<plan UUID>`; `practice.js` (`applyLink`) opens setup with the pack ticked for the visit only (never saved), `review.js` (`ensurePack`) adds it to the library on an explicit click (set remembers `packKey`; idempotent; never overwrites edits), and the summary of a linked session (and, with a confirmation, the setup screen and the Questions page via `src/planlink.js`) shows **Back to study plan** built from the trusted origin for this environment (`STUDY_HUB_ORIGINS` in `src/packs.js`: local when InterviewPal is on localhost, hosted otherwise) plus a validated UUID (never a link-supplied address). Study Hub side (saved pairing): `learning_plans.interviewpal_pack_keys` (items service, migrations 0004 and 0005; a plan can have several packs), pack checkboxes in the plan form, a button per pack, and `web/src/lib/interviewpalPacks.ts`. The contract both repos follow is `docs/study-hub-integration.md`. Tests: `tests/packs.test.js`, `tests/browser/studyhub-link.mjs`.

**UX redesign Step 6 (question library and import preview) is built** (unreleased; see its section in `docs/requirements.md`): the Questions tab is a library: a set selector with set actions in a menu, a searchable list (text, topic, complexity incl. untagged) and the selected question's full detail (two panes; one at a time on a phone with Back), selection by stable question ID, explicit Edit → Save / Cancel with validation (non-empty; no duplicate inside the destination set, the same question allowed in other sets), honest saving (`commit()` in `review.js`: copy, save, then replace the live data; a failed save keeps the draft with Try again / Copy / Download), a Save / Discard / Stay guard for unsaved edits (also on leaving the tab), delete with a no-timer Undo, a move warning when the destination already has the question, **Practise this set** (opens setup with only that set ticked; no session, no media, no preset change), and a notes import with a **preview** (destination fixed at Find questions, selectable items, duplicates and unrecognised text shown, re-checked at Confirm, repeated clicks ignored). The pure rules are in `src/library.js` (tested); `tests/browser/library.mjs` is the scripted check. The backup JSON format and `parseImport`/`mergeImport` are unchanged. This was the last step of the redesign.

**UI simplification (unreleased) is in progress** (see its section in `docs/requirements.md`; four phases, the owner reviews each): Phase 1 (padded big buttons, End session hidden on the last review) and Phase 2 (no microphone check on setup or Settings, `miccheck.js` deleted, Microphone choice in More options; no camera preview on setup, self-view off at every session start and turned on only by its button, the `selfView` setting no longer read or saved) are built.

**UX redesign Step 5 (simpler interview setup) is built** (unreleased; see its section in `docs/requirements.md`): one setup screen with three sections (Questions, Practice approach, Response and devices) and a More options drawer; "Question level" is now Question complexity and "Difficulty" is Interview pressure (Relaxed/Standard/Challenging over the unchanged easy/medium/hard); Guided rehearsal and Mock interview presets (applied only when chosen, and once on a genuinely new installation, never over a returning user's saved choices; "customised" is shown when the choices differ); Feedback (No feedback / Self-review / AI Coach) maps onto the existing `mode` and `practiceSelfMark` (no new AI mode); (the Test microphone button, `miccheck.js`, the camera preview and the "keep my camera on" choice were removed in the UI simplification); Recording Off/Audio/Video is a per-session choice that is never saved; a start summary and honest count notes. The pure rules are in `src/setup.js` (tested); `tests/browser/setup.mjs` is the scripted check. The only new setting is `preset`. The question library (Step 6) is described above.

**UX redesign Step 4 (answer and review lifecycle) is built** (unreleased; see its section in `docs/requirements.md`): each question runs asking → Ready → Answering → Finishing → Review → Next. One main button (Start answer / Finish answer / disabled Finishing… / Next question or Finish session), Speak or Type (`answerMethod` setting), recording Off / Audio / Video (Off at the start of every session; started by Start answer, not by a Record button), separate "Speech to text" and "Recording" status lines, four kept-apart times (preparing, answering, the hard countdown, the recording target cue), Finish awaiting the last words and the recording (`recorder.stop()` returns a promise; bounded), a hard timeout that hands in once and opens the review (never auto-advances), a stable review (response, recording, reference, self-marking that does not advance, Coach feedback with retry/skip, "No response" and the type-it-or-continue choice), Repeat only in Ready, Skip moving straight on, one pending recording at a time with "Continue without recording" for that answer only, and "Record again" (recording only). The pure rules (`nextPhase`, `primaryAction`, `canRepeat`, `canSkip`, `outcomeOf`) are in `session.js` and `history.js` with unit tests; `tests/browser/lifecycle.mjs` is the scripted check. The question library (Step 6) is described above.

**UX redesign Step 3 (interview workspace and recording review) is built** (unreleased; see its section in `docs/requirements.md`): a wider two-column live interview (interviewer left, answer workspace right with the question as its heading), reference and response as stacked panels on roomy screens and tabs on narrow ones, the recording review moved into the workspace with a header indicator when it is not on screen, one camera picture at a time, and a full-width summary. The reference counts as viewed (`answerShown`) only when it was actually on screen. The one review panel is a single reused element that `src/recpanel.js` moves between the workspace slot and the page-foot tray: never duplicate it. 

**UX redesign Step 2 (appearance) is built** (unreleased; see the section in `docs/requirements.md`): four light colour themes chosen in Settings → Appearance, semantic colour roles in `styles.css` (every interface colour comes from them: do not add hard-coded colours), a white header with an accent active tab, and the `theme` setting. Themes are defined only in `styles.css`; `src/themes.js` holds the IDs and names. The scripted browser checks live in `tests/browser/` (`npm run test:browser`; they need Playwright and a Chromium, which are not project dependencies).

**UX redesign Step 1 (reliability) is built** (unreleased, no version assigned; see `docs/InterviewPal_UX_Code_Review.md` and the matching section in `docs/requirements.md`): leaving a session asks first, one idempotent end path, unfinished answers kept as `incomplete`, guarded startup, camera requests that cannot reopen late, honest save and import on the Questions screen. All six steps of the review are now built.

**Also done: a start/stop script** (`scripts/interviewpal.sh` and `scripts/devserver.py`) so the owner can run the app without remembering commands. Documented in the README under "Start and stop". The owner confirmed it opens Chrome on the Windows side, and added the optional `interviewpal` alias to `~/.bashrc`.

For any new work: agree the change with the owner, update `docs/requirements.md` first (and `README.md` if users will notice it), then build it in small steps and commit after each one.

## Working style

- The owner is semi-technical. Explain what you are doing in plain language, and keep the code simple and readable with short comments.
- Work one step at a time. After each step, tell me how to run and test it, then wait for my go-ahead.
- Make a small git commit after each working step with a clear message.
- Prefer plain HTML, CSS and JavaScript (ES modules), no build step. Ask before adding any dependency beyond `mammoth` and `pdf.js`.

## Rules

- Never commit an API key, and never put one in code. The key is entered in Settings and kept in localStorage.
- Never commit personal notes. Keep `my-notes/` in `.gitignore`.
- Documents and answers go only to the Anthropic API, and only in Coach mode. Practice mode makes no network calls to any AI service. No analytics, no other servers.
- Practice mode is the default and must work with no API key. Coach mode stays disabled, with a note pointing to Settings, until a key is saved.
- In Practice mode, documents are read with the rule-based parser in `src/parser.js`, never with AI. A "Tidy up with AI" button is planned for v2 (Coach mode only).
- Interviewer phrases and tone for each difficulty live in `src/phrases.js`, not scattered through the code.
- Voice defaults to `en-IN`; fall back gracefully if that voice is missing.
- Typing must always work, because speech recognition is unreliable on some browsers.
- Respect `prefers-reduced-motion` in avatar animations, including the video clips (show a still frame instead of playing).
- Camera self-view stays on screen only. It never records, stores, uploads or analyses camera frames, never requests the microphone, and the camera stops when the session ends.
- Video recording (v1.4) is a separate, explicit option (the **Video** choice of the recording mode in the recorder panel; the mode is Off at the start of every session). The camera is recorded only while an answer is being recorded with Video chosen. A video is **never stored in the browser** (no IndexedDB, no localStorage): the only way to keep it is the user's Download. It is never uploaded and its frames are never analysed. Maximum 7 minutes. Release the camera and microphone tracks on stop, discard, error and navigation, and never stop a self-view track from the recorder (use a copy).
- Interviewer photos and clips may be committed (from v1.1) only if they are AI-generated or otherwise rights-cleared, are listed in `assets/interviewers/NOTICE.md`, and never use a real person's likeness. Keep clips small (under about 10 MB each; tell the owner before committing a bigger one). No paid or third-party avatar service, and no uploading anything for the avatar. `demo-videos/` stays git-ignored.
- Delivery analytics (v1.1) use only the answer text and timings. They never process or keep audio, and these numbers are never sent anywhere.
- Recording answers (v1.3) is a separate, optional feature. The microphone is requested only when the user presses Start answer with Audio or Video chosen (or Record again); audio is saved only when the user presses Save, only in IndexedDB through `src/recordstore.js`, and is never uploaded. The feature makes no network request. Do not claim that audio never leaves the browser: voice answers use the browser's speech recogniser, which in Chrome sends audio to Google. Release every microphone track on stop, discard, error and navigation.

## Modes

The app has two modes, described in full in `docs/requirements.md` (see "Modes" and "Build order"):

- **Practice** (default, no AI): spoken questions with serial or random order, a question level filter, difficulty (timer, tone, speech rate, repeat and skip rules) and optional self-marking.
- **Coach** (AI, needs an API key): everything in Practice plus AI scoring and feedback. Follow-ups and tidy-up are deferred to v2. Weak-area ordering is under "Later", merged with spaced repetition.

Also built, beyond Practice and Coach: question sets with JSON export and import, realistic interviewers (photos or clips, a matching voice, picked by difficulty), optional camera self-view, a lean session summary and History tab, and a set of speech-recognition improvements (keep listening, microphone choice, microphone check, optional on-device recogniser).

## How the code is organised

- `scripts/interviewpal.sh` starts, stops and reports on the local server; `scripts/devserver.py` is the small standard-library server behind it (127.0.0.1 only, `Cache-Control: no-store`). Its process ID and log live in `.run/`, which is git-ignored.
- `index.html` holds all four screens (Interview, Questions, History, Settings); `src/ui.js` switches between them. `styles.css` holds all styles.
- Logic that needs no page lives in small modules that can be tested on their own with Node: `parser.js` (the text rules), `sets.js`, `session.js`, `history.js`, `vocabulary.js`, `interviewers.js`, `phrases.js`, and from v1.1 `delivery.js`, `progress.js` and `recordings.js`.
- Everything saved in the browser goes through `src/storage.js`, except recordings, which go through `src/recordstore.js` (IndexedDB, because audio does not fit localStorage). Settings are saved with `saveSettings({ key: value })`, which merges, so never save a whole copy of the settings object. One narrow exception to the storage-only rule: `src/theme-boot.js`, a plain script in the page head, reads the `theme` setting directly so the colour theme is applied before the first paint (it accepts only the four known theme IDs, and a test keeps its list equal to `src/themes.js`).
- Anything a user's notes, answers or Claude's replies put on screen must be set with `textContent`, never as HTML.
- `src/claude.js` is the only file that talks to the Anthropic API, and Practice mode never loads it (Coach loads it on demand).

## Testing

- Unit tests are in `tests/` (Node's built-in test runner) for the pure modules: parser, sets, session, history, vocabulary, delivery, progress and recordings. Run `npm test` (same as `node --test tests/*.test.js`) and `npm run check`. `package.json` has no dependencies; it only sets `"type": "module"` and the two scripts. A GitHub Action runs both on every push. Add or update tests whenever a pure module changes. The speech recogniser and the screens are checked by hand in Chrome.
- Scripted browser checks (leaving a session, ending, recording, themes and so on) are in `tests/browser/`; run them with `npm run test:browser` once Playwright and a Chromium are available (see `tests/browser/README.md`). They are not run by the GitHub Action.
- Syntax check: `npm run check` (or `for f in src/*.js; do node --check $f; done`).
- Voice, microphone and camera behaviour can only be checked in a real browser.

## Environment: Ubuntu on WSL

- The project lives in the Linux filesystem (`~/interviewpal`), not under `/mnt/c`, for speed and reliable git.
- Run the dev server inside WSL with `scripts/interviewpal.sh start` (also `stop`, `status`, `restart`; `PORT=` and `NO_BROWSER=1` are options). `python3 -m http.server 8000` still works as a manual fallback.
- Choose the headset or microphone you actually use in the app's Microphone list (the Windows default may be the laptop microphone).
- Test in **Google Chrome on the Windows side** at `http://localhost:8010` (the script's default port; storage, including recordings, belongs to the exact address, so always use the same one). WSL forwards localhost automatically, and the Windows microphone works there.
- Do not test voice features by opening the WSL IP address. Microphone access needs `localhost` or HTTPS, so an IP address will block it.
- Claude Code itself must not launch a browser from inside WSL. Tell me the URL and I will open it. The one exception is the project's own `scripts/interviewpal.sh`, which is allowed to open Chrome on the Windows side when the owner runs it (and Claude Code tests it with `NO_BROWSER=1`, so no browser opens during testing).
- Microphone access also does not work on plain `file://` pages.
