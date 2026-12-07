# InterviewPal: architecture

This document explains how InterviewPal is built, why, and what the trade-offs are. For what the app should do, see [requirements.md](requirements.md). For how to use it, see the [README](../README.md).

The diagrams are written in Mermaid, which GitHub draws automatically. A styled, hand-drawn version of the same material is on the [live site](https://mehulp.github.io/interview-pal/docs/architecture.html) (`docs/architecture.html`). If the two differ, this file is the one to trust, and both should be updated together.

## 1. The one-sentence architecture

InterviewPal is a **client-only, static web app**. There is no backend. The browser is the runtime, the database and the user interface, and it talks directly to a few outside services only when a feature needs them. It is about 3,700 lines of code in total.

## 2. System context

```mermaid
flowchart LR
    You([You]) -->|"voice, typing, camera"| App

    subgraph Browser["Your browser (Chrome): the trust boundary"]
        App["InterviewPal<br/>HTML + CSS + JS modules"]
        LS[("localStorage<br/>sets, history, settings, API key")]
        WS["Web Speech API<br/>speak and listen"]
        Media["Camera and microphone<br/>self-view, level meter"]
        App <--> LS
        App <--> WS
        App <--> Media
    end

    Host["Static host<br/>python server or GitHub Pages"] -->|"HTML, CSS, JS (once)"| App
    CDN["CDN: mammoth, pdf.js"] -.->|"only when you load a .docx or .pdf"| App
    WS -.->|"audio (Chrome's recogniser)"| Google["Google speech service"]
    App -->|"Coach mode only: question,<br/>reference answer, your answer"| API["Anthropic API"]
```

The key design decision is where the trust boundary sits. Your notes, answers and history never leave the browser. The only things that cross it are Coach-mode requests to Anthropic and Chrome's voice recognition, which goes to Google.

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | Plain JavaScript (ES modules) | No build step, so the code can be read and run directly |
| UI | One `index.html`, one `styles.css`, no framework | The UI is small. A framework would add weight for little benefit |
| Graphics | Inline SVG (drawn face), `<img>` photo frames, `<video>` clips | Three interchangeable ways to show the interviewer |
| Speech | Web Speech API (`speechSynthesis`, `SpeechRecognition`) | Free, built into Chrome, and typing stays as a fallback |
| Media | `getUserMedia`, Web Audio `AnalyserNode` | Camera self-view and the microphone level meter |
| Storage | `localStorage` | Simple key-value storage, enough for text data |
| AI | Anthropic Messages API, called with `fetch` from the browser | No server of our own to run or secure |
| Documents | `mammoth` (.docx), `pdf.js` (.pdf), loaded from a CDN on demand | Mature libraries that cost nothing unless used |
| Hosting | `python3 -m http.server` locally, GitHub Pages if published | Static files only, so any web server works |

## 4. The code in three layers

```mermaid
flowchart TB
    subgraph P["Presentation: touches the page"]
        direction LR
        P1["index.html + styles.css"]
        P2["ui.js"]
        P3["practice.js"]
        P4["review.js"]
        P5["historyscreen.js"]
        P6["settings.js"]
        P7["summary.js"]
        P8["progressview.js (v1.1)"]
    end
    subgraph D["Domain logic: pure, no page, testable in Node"]
        direction LR
        D1["parser.js"]
        D2["sets.js"]
        D3["session.js"]
        D3b["setup.js (Step 5)"]
        D3c["library.js (Step 6)"]
        D4["history.js"]
        D5["phrases.js"]
        D6["vocabulary.js"]
        D7["interviewers.js"]
        D8["delivery.js (v1.1)"]
        D9["progress.js (v1.1)"]
    end
    subgraph A["Adapters: wrap the browser and outside services"]
        direction LR
        A1["storage.js"]
        A2["speech.js"]
        A3["claude.js"]
        A4["avatar.js"]
        A5["selfview.js"]
        A6["miccheck.js"]
    end
    P -->|calls| D
    P -->|calls| A
```

This is a "pure core, thin shell" design. The rules that matter (parsing, no repeated questions, scoring numbers, difficulty rules, who gets picked) sit in small pure modules that can be tested with plain Node scripts and no browser. Everything messy (speech, camera, API, storage) sits behind adapters, so a failure or a missing feature is handled in one place. Domain modules never touch the page or browser APIs, which is what lets `tests/` run them under plain Node (`npm test`, also run by a GitHub Action on every push). Adapters may reuse small domain helpers, such as the shape of a question set.

## 5. The major components

| Component | What it does |
|---|---|
| `practice.js` (about 670 lines) | Owns the interview loop as a small state machine and connects everything else |
| `parser.js` | Reads a file into text (with mammoth or pdf.js for Word and PDF), then tries four layout rules in order. Text it can't place is returned as "unplaced", so nothing is lost |
| `sets.js`, `storage.js` | Sets are `{ id, name, questions[] }`. A question text is unique within a set (the same question may be in several sets, from v1.2), loading or importing skips repeats within the target set, and `session.js` removes repeats across the ticked sets when a session starts. `storage.js` is the only file that touches `localStorage` |
| `speech.js` | Two halves. Text-to-speech picks a voice by accent and by the interviewer's gender (guessed from the voice name). The recogniser wrapper keeps listening through pauses, joins results with spaces, waits for the last words, and can use a chosen microphone or the on-device mode |
| `avatar.js` | One interface, `setState('idle' \| 'talking' \| 'listening')`, with three ways to draw the face: photo frames, video clips or an SVG. It falls back to the SVG if files fail to load |
| `claude.js` | The API client. It builds the marking prompt (question, reference answer and answer inside tags, JSON-only reply), validates the reply, and turns HTTP errors into plain messages |
| `history.js`, `summary.js` | At the end of a session `buildSessionRecord` takes a snapshot of the results, and `renderSummary` draws it, right after the session and on the History tab |
| `recordings.js`, `recorder.js`, `recordstore.js`, `playback.js`, `recpanel.js`, `recordingsview.js` (v1.3) | Optional recording of answers. `recordings.js` is pure (format choice, recorder state machine, time and target maths, question snapshot, retry rule, validation, names). `recorder.js` is the only file that opens the microphone (and, for video, the camera) for recording and drives `MediaRecorder` (for video it copies self-view's camera track instead of opening the camera again); late permission answers are ignored by a generation counter and every track is released. `recordstore.js` keeps details and audio in two IndexedDB stores (audio only: a video is never stored, it is held in memory until the user downloads it, and the store refuses it) (saved and deleted in one transaction, so lists never load audio). `playback.js` plays a Blob, makes Chrome's WebM seekable and releases the object URL. `recpanel.js` is the recorder panel plus the shared review panel, and `recordingsview.js` draws saved attempts and the History card. Nothing is uploaded |
| `themes.js`, `appearance.js`, `theme-boot.js` (UX Step 2) | Colour themes. The colours themselves are CSS variables in `styles.css`, one block per theme with the same list of roles (page, surface, text, accent, focus, and so on); everything else in the stylesheet uses only those variables. `themes.js` (pure) lists the theme IDs and names and says which saved value is valid; `appearance.js` sets `data-theme` on the page; `theme-boot.js` is a plain script in the head that sets it before the first paint from the saved `theme` setting (the one place that reads a setting outside `storage.js`; a test keeps its ID list equal to `themes.js`). `tests/themes.test.js` reads the stylesheet and checks every theme defines every role and meets the contrast targets |
| The interview screen (UX Step 3) | `index.html` holds one live-interview block and a separate full-width summary section. The live block is two columns on wide screens: the interviewer (portrait, self-view or recording preview in its corner, the spoken line, the Self-view button) and the answer workspace (progress, the question as an `h2`, the reference and response panels, the response buttons, the recorder, a slot for the recording review, and End session apart at the bottom). Under 960 px it is one column and the reference and response become tabs. `practice.js` decides what the reference and response panels show (it counts the reference as viewed only when it is on screen) and ends a session by hiding the live block and showing the summary (focus goes to its heading). `recpanel.js` owns the one recording-review element and moves it: into the workspace slot during a session, otherwise into a tray at the foot of the page with a one-line indicator in the header |
| `library.js` and `review.js` (UX Step 6) | `library.js` is pure: search and topic/complexity filtering (the original order is kept), draft validation (non-empty; a duplicate only counts inside the destination set, using `sets.js` normalisation), "is this draft dirty", and every change as a function that works on a **copy** of the sets and returns a new list (edit, add, delete with the removed question and its position, restore, move with conflict detection, clear), plus the import preview (each proposed question marked new, existing, repeated or empty) and a commit that **re-checks duplicates against the current data**. `review.js` is the Questions screen: a set selector, a searchable list and one selected question's detail (two panes, never three; one at a time on a phone), selection by stable question ID, explicit Edit/Save/Cancel, a `<dialog>` that guards unsaved edits (Save / Discard / Stay; a failed Save never navigates), delete with a no-timer Undo, and the notes import. Its saving rule: **copy, save, then replace the live data** (`commit()`): the live sets change only if `saveSets` succeeded, so a failure never leaves the library half-changed and "Saved" is never shown early. The notes import captures its destination when Find questions is pressed and keeps it however the open set changes; at Confirm it checks the destination still exists and re-checks duplicates, and a repeated click is ignored. Backup export/import and the demo use the same copy-and-commit step. Backup file format and `parseImport` / `mergeImport` are unchanged |
| `setup.js` (UX Step 5) | Pure. The rules behind the single setup screen: the two presets (Guided rehearsal, Mock interview) as data, the mapping between the three Feedback choices and the existing `mode` / `practiceSelfMark` settings (there is no separate AI mode), new-installation detection (`isNewInstall` looks at the settings exactly as saved), whether the choices differ from the chosen preset ("customised"), the wording of the interview-pressure rules, the question-count notes (after the complexity filter and de-duplication, and an oversized request), when Start is genuinely blocked, and the start summary lines. `practice.js` reads and writes the controls; this file decides what they mean |
| `miccheck.js` (reshaped in Step 5) | `adviseOnLevels` (pure, tested) plus one shared `createMicChecker`, used by both the Settings tab and the setup screen. It numbers each request, so a microphone permission answered after Cancel, after leaving the tab or after Start is released at once, and `cancel()` ends everything silently. It measures loudness only: no recording, no transcription |
| `delivery.js` (v1.1) | Pure. From an answer's text, its duration, whether it was spoken or typed, and the timer, works out filler words, words per minute (spoken only) and length against the timer. The numbers are stored in the history snapshot. No audio is kept |
| `progress.js` and a progress view (v1.1) | `progress.js` is pure: it turns stored history into the score trend, sessions per day, a weak-topics heat map and the daily streak. A page module draws them as plain SVG or CSS on the History tab |
| `demoset.js` (v1.1) | The "Try the demo" questions, held as data in the code and loaded through the same import path as a file, so the duplicate rules apply (within the demo set) and no network call is made |

## 6. The interview as a state machine

```mermaid
stateDiagram-v2
    [*] --> setup
    setup --> asking: Start
    asking --> ready: question spoken
    ready --> answering: Start answer
    answering --> finishing: Finish answer
    ready --> finishing: time limit
    answering --> finishing: time limit
    ready --> finishing: Skip
    asking --> finishing: Skip
    answering --> finishing: Skip
    finishing --> review: handed in once
    finishing --> asking: Skip (straight to the next question)
    review --> asking: Next question
    review --> asking: Answer again (same question, next try)
    review --> finished: Finish session (last question)
    finishing --> finished: last question skipped
    asking --> finished: End session
    ready --> finished: End session
    answering --> finished: End session
    finishing --> finished: End session
    review --> finished: End session
    finished --> setup: Practise again, or leave the tab
```

**Setup comes first** (UX Step 5). It is one screen with three sections and a More options drawer. Choosing a preset is the only thing that applies preset defaults (an explicit click, or once on a genuinely new installation); `refreshSetup()` only reads the controls, so changing sets, count or feedback never resets other choices. The setup shares one source of truth with the interview for the response method (the `answerMethod` setting) and hands the Recording choice to the workspace panel at Start (`recPanel.setMode`), which starts nothing. Recording is never saved, and is Off whenever setup opens. Pressing Start first ends any setup microphone test or camera preview (`stopSetupDevices`), before the session starts its own media; the preview has its own `selfview.js` instance, so its track ownership never mixes with the session's self-view.

The phases of one question are **asking** (the interviewer speaks; nothing is captured), **ready** (think or type; the countdown and the "Preparing" clock run), **answering** (the chosen Speak or Type method and the chosen recording are on), **finishing** (the answer is being handed in) and **review** (what was handed in, the recording, the reference, then self-marking or Coach feedback). The pure rules live in `session.js` and are unit-tested: `nextPhase(phase, event)` says which event is allowed where (an event that does not fit changes nothing), `primaryAction(...)` says what the one main button reads (Start answer, Finish answer, a disabled Finishing…, Next question or Finish session), and `canRepeat` / `canSkip` say when those buttons work (Repeat only in ready, so the interviewer's voice can never reach the microphone).

Details that keep this safe:

- **`finishing` awaits real completion.** Finish answer stops the recogniser (up to about 1.5 seconds for the last words), then calls `recPanel.finishForAnswer()`, which stops the recorder and awaits a promise from `recorder.js` (`stop()` settles once the result or an error has been handed over, with the recorder's own 3-second safety timer and a 5-second outer bound). Only then is the response snapshotted into a result and the review opened. Nothing sleeps and guesses. If the recording fails, the response is still handed in and the review says so.
- **Transcription and recording are independent.** The `Speech to text` and `Recording` status lines are separate. A refused microphone for recording leaves speech working, and a failed recogniser leaves the recording running. Nothing restarts a failed capture without a button press (Listen again, Record again). Typing while listening stops listening and a late transcript never overwrites the box.
- **Start answer does not wait for permission.** The recorder is started and the answer begins at once; the hard countdown is never paused or reset. If Finish answer is pressed while the prompt is still open, the recorder request is cancelled (a generation counter releases the microphone if it is answered later) and the review says the permission was still waiting.
- **A hard timeout hands in once and stops.** The timeout runs the same finishing path as Finish answer, then opens the review; it does not advance to the next question.
- **An "epoch token".** Every question run gets an id (`runId`). If the user skips, ends the session or the timer fires, any older waiting code sees a stale id and quietly stops. The recogniser uses the same idea (`sessionId`), so an old timeout can't end a newer listening session.
- **Ending happens once, and finishes what is under way.** Every way of ending (the End buttons, leaving the tab, the last question) goes through one `finishSession`, which returns the same promise if it is already running. If an answer was being handed in (Finish, Skip or time up), ending waits for that to become a result with its own outcome, and the hand-in does not go on to review, ask Coach or ask the next question. Then the phase becomes `ending` (buttons off, last spoken words awaited, a recording in progress stopped), an answer that was started but not handed in is saved as `incomplete`, and the summary is shown. Starting is guarded the same way (a start token and a `starting` flag), and `selfview.js` numbers its camera requests so a late permission is released.
- **The review never advances by itself.** Choosing a self-mark only records it (`aria-pressed`); Next question is a separate button. **Answer again** (the `again` event, review only) asks the same question once more as a new try: the session's `attempt()` goes up, each try is its own result with `attempt`, and everything that counts questions (summary, History, progress, weak questions, the Study Hub report) uses each question's final try through `finalAttempts` in `history.js`. Coach feedback loads inside the review; Try again re-marks the same result (never a second one) and Skip feedback keeps the result without a score. With no text there is no Coach request at all (a recording is never sent anywhere): the review explains and offers typing the response or continuing without feedback.
- **One pending recording at a time.** If one is still unsaved when the next answer would record, `beginForAnswer` returns `blocked` and the panel explains save, download or discard, with an explicit "Continue without recording" for that answer only.

## 7. One Coach answer, end to end

```mermaid
sequenceDiagram
    actor U as You
    participant P as practice.js
    participant S as speech.js
    participant C as claude.js
    participant A as Anthropic API

    U->>P: press Next
    P->>S: stop() and wait (up to 1.5 s)
    S-->>P: last words delivered
    P->>P: record the answer
    alt answer box is empty
        P->>P: score 0, no API call
    else there is an answer
        P->>C: evaluateAnswer(question, reference, answer)
        C->>A: POST /v1/messages (key from localStorage)
        alt success
            A-->>C: JSON text
            C->>C: strip fences, parse, check, clamp score 0 to 10
            C-->>P: score, covered, missed, tip, spoken line
            P->>U: show feedback, speak it if switched on
        else HTTP error, network, timeout or refusal
            A-->>C: error
            C-->>P: plain message
            P->>U: message with Try again or Skip feedback
        end
    end
    U->>P: Next question (or Finish)
```

At the end of the session, `history.js` builds one record and `storage.js` saves it.

## 8. Data model

```mermaid
erDiagram
    QUESTION_SET ||--o{ QUESTION : contains
    SESSION ||--o{ RESULT : records
    QUESTION_SET {
        string id
        string name
    }
    QUESTION {
        string id
        string question
        string answer
        string topic
        string level
    }
    SESSION {
        string id
        number startedAt
        string mode
        string difficulty
        number total
    }
    RESULT {
        string question
        string answer
        number score
        string mark
        boolean skipped
        boolean timedOut
    }
```

From v1.1 a result also stores `spoken` (true or false), the answer's duration and a `delivery` object (filler count, words per minute, length against the timer). Records saved before v1.1 have none of these and still display.

A session result is a **copy** of what happened (a snapshot), not a link to the question. Editing or deleting a question later does not rewrite history.

Recordings (v1.3) are kept apart, in IndexedDB database `interviewpal-recordings`: store `attempts` (details: id, questionKey, questionText, setName, topic, createdAt, targetSec, durationMs, mimeType, size, deviceLabel) and store `audio` (id, blob). Everything else is stored in `localStorage` under four keys, for this browser and this address only:

| Key | What it holds |
|---|---|
| `interviewpal.settings` | Choices such as mode, difficulty, accents, microphone, interviewer, model name |
| `interviewpal.sets` | The question sets and their questions |
| `interviewpal.history` | Finished sessions, including your answers (latest 200). From v1.1 each result also carries delivery numbers and whether it was spoken or typed. From v1.2 a session has `answersVisible` and each result `answerShown`, set when the model answer was on screen while the question was open |
| `interviewpal.apiKey` | The Anthropic API key, if one was saved |

## 9. Design patterns used

| Pattern | Where | What it gives |
|---|---|---|
| Strategy | `avatar.js` (drawn, photo, video faces behind one interface) | New kinds of face without touching the rest of the app |
| Adapter, with graceful degradation | `speech.js`, `storage.js`, `claude.js` | Browser quirks handled in one place, with a fallback when something is missing |
| State machine plus epoch token | `practice.js`, `speech.js` | No race conditions from late timers or late speech results |
| Lazy loading | `claude.js` (dynamic import), mammoth and pdf.js (on demand) | Pay for a feature only when it is used |
| Migrate on read | `storage.js` (old question list becomes a set) | Upgrades without a separate migration step |
| Validate before mutating | `sets.js` import | A bad file can never damage saved data |
| Snapshot | `history.js` | History stays correct when questions change |
| Pure core, thin shell | the layer split above | Logic that can be tested without a browser |
| Safe output | everywhere user text is shown | Text is set with `textContent`, never as HTML, so notes or AI replies can't inject markup |

## 10. Trade-offs, and what would change as the app grows

| Decision | Benefit | Cost or risk | If it grew |
|---|---|---|---|
| No backend | No servers, no running cost, strong privacy | No sync between devices. Clearing browser data deletes everything (hence Export) | Accounts and a database |
| API key in the browser | Simple, fine for one person | Anyone with access to the browser profile can read it | A small proxy server holds the key and adds rate limits |
| Browser speech recognition | Free, live, no setup | Accuracy depends on microphone and accent. Audio goes to Google | Whisper in the browser, or a server-side service |
| `localStorage` | Easy | About 5 MB, text only, synchronous | IndexedDB, or a server |
| Vanilla JS, no framework | Nothing to install, easy to read | `practice.js` has grown large, and DOM updates are manual | Split it up, or adopt a small framework |
| Local photos and clips, committed to the repo (v1.1) | Free, private, and the published site shows them | The repo is a little bigger (about 2 MB), the files are AI-generated and not MIT-licensed (hence `NOTICE.md`), and the mouth doesn't follow the words | A live avatar service (paid) |

Scaling is not a concern, because each user runs their own copy. The costs that grow with use are Anthropic tokens (a few cents per Coach session) and, if images were hosted, bandwidth.

```mermaid
flowchart LR
    subgraph Today["Today: one person"]
        B1["Browser<br/>holds the API key"] -->|"request + key"| A1["Anthropic API"]
    end
    subgraph Grown["If many people used it"]
        B2["Browser"] -->|"request + login"| S2["Your server<br/>login, rate limits, holds the key"]
        S2 -->|"request + key"| A2["Anthropic API"]
        S2 <--> DB[("Database<br/>sets, history, sync")]
    end
```

## 11. Failure handling

| Something goes wrong | What the app does |
|---|---|
| The browser stops listening (a pause) | Keeps listening. Gives up with a message only after about a minute of silence or repeated quick failures |
| Microphone blocked or missing | A plain message. Typing always works |
| The matching voice is missing | Uses another English voice, or adjusts the pitch, and says so |
| Anthropic returns an error, times out or refuses | A plain message with Try again or Skip feedback. The session carries on |
| Interviewer photos or clips are missing or fail to load | Shows the drawn face, with a note |
| Storage is blocked or full | The app keeps working and says it could not save. Unreadable saved data is never overwritten |
| A bad import file | Rejected with a message. Nothing is changed |
| The user skips or ends while something is pending | Late results are ignored (epoch token) |
| The user leaves the tab mid-session | The session ends, and what was answered is saved to History |

## 12. Describing it in a system design interview

1. **Requirements.** Practise interviews daily, private, cheap, laptop and phone, and typing must always work.
2. **Key constraint.** A single user, so no backend is needed. That removes whole categories of problems such as authentication, scaling and data protection.
3. **Boundaries.** Say exactly what leaves the device (Coach requests, voice audio) and why.
4. **Failure handling.** For each outside dependency (speech, the API, media, storage), say what the fallback is.
5. **Evolution.** Name the first thing that breaks with growth (the key in the browser, no device sync) and the fix (a proxy and a database).

## 13. Test yourself

1. Where is the trust boundary, and what crosses it?
2. Why is the parsing and set logic kept free of browser code?
3. What problem does the `runId` token solve?
4. Why does a history record copy the question text instead of pointing at the question?
5. What are two things that would have to change before this could be used by many people?
6. Why does pressing Next wait up to 1.5 seconds before taking the answer?
