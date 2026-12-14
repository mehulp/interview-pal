# InterviewPal

**InterviewPal is a mock-interview practice tool that you run in your browser.** Start from a curated question pack (System Design topics, behavioural STAR stories, engineering leadership) or load your own questions and model answers, and a realistic AI-generated interviewer asks them aloud while you answer by voice or typing. Practise with no AI and no account at all, or switch on Coach mode to have Claude score each answer against your own notes. It tracks your pace and filler words, your progress and your weak topics, and everything stays in your browser.

**Live demo:** <https://mehulp.github.io/interview-pal/>

**Pairs with [Study Hub](https://github.com/mehulp/study-hub)** ([live](https://study-hub.mehul-patankar.workers.dev)): a study planner whose curated tracks come with InterviewPal practice packs. A plan's Practise button opens the matching pack here, and Back to study plan records how the session went on the plan (counts only, never your answers). InterviewPal works fully on its own as well.

https://github.com/user-attachments/assets/ecff4152-4d49-40de-9a09-68ed35ca8bb6

_A 75-second captioned walkthrough of the two apps together._

Practice mode works straight away, with no account and no key. Coach mode needs your own Anthropic API key: paste it in Settings and it stays in your browser (it is never in this repository). Your questions and history are saved in your browser only.

| Interview | Summary and delivery | Progress |
|---|---|---|
| ![The interview screen, with the interviewer and a live voice transcript](docs/images/interview.png) | ![A session summary with pace, filler words and timer use](docs/images/summary.png) | ![The progress view: streak, trend, sessions per day and weak topics](docs/images/progress.png) |

_The screenshots were taken from the app itself. The progress view shows sample sessions, so it has something to draw. The voice transcript and delivery figures come from stand-in speech, because the screenshots were taken without a microphone._

**AI-generated interviewers:** the interviewer pictures are AI-generated, show no real people, and are not covered by the MIT licence. See [assets/interviewers/NOTICE.md](assets/interviewers/NOTICE.md).

It is a plain website (HTML, CSS and JavaScript). There is no server, no login and no build step. Everything you enter stays in your browser.

## Contents

- [Quick start](#quick-start)
- [Start and stop](#start-and-stop)
- [What it does](#what-it-does)
- [How to use it](#how-to-use-it)
- [Writing your notes so they load well](#writing-your-notes-so-they-load-well)
- [Practice and Coach modes](#practice-and-coach-modes)
- [The interviewers](#the-interviewers)
- [Voice, microphone and camera](#voice-microphone-and-camera)
- [Recording your answers](#recording-your-answers)
- [Your data and backups](#your-data-and-backups)
- [Privacy](#privacy)
- [Troubleshooting](#troubleshooting)
- [Publishing on GitHub Pages](#publishing-on-github-pages)
- [AI Agent Skill: EM & Senior EM Interview Coach](#ai-agent-skill-em--senior-em-interview-coach)
- [Project layout](#project-layout) (and [how it is built](docs/architecture.md), also as a [visual page](https://mehulp.github.io/interview-pal/docs/architecture.html))
- [Known limitations](#known-limitations)
- [Tests](#tests)
- [Changelog and publishing](#changelog-and-publishing)
- [License](#license)

## Quick start

You need Python 3 (only to serve the files) and Google Chrome.

```bash
cd interviewpal
python3 -m http.server 8010
```

Open <http://localhost:8010> in Chrome and allow the microphone when asked.

Prefer one command? See [Start and stop](#start-and-stop) just below.

- Use `localhost` (not an IP address, and not a `file://` page). The microphone and camera only work on `localhost` or on HTTPS.
- Use the same address every time. Your saved questions, history and recordings belong to that exact address, including the port, so `localhost:8010`, `localhost:8000` and `127.0.0.1:8010` do not share them. The start script's default is `http://localhost:8010`.
- On Windows with WSL, run the server inside WSL and open Chrome on the Windows side.

## Start and stop

A small script starts and stops the local server for you, so you do not have to remember the command. It needs only Bash and Python 3.

```bash
scripts/interviewpal.sh start     # start the server, then open Chrome on it
scripts/interviewpal.sh status    # is it running? shows the address and process ID
scripts/interviewpal.sh stop      # stop the server it started
scripts/interviewpal.sh restart   # stop, then start
```

- It works from any folder, because it finds the project from its own location.
- The address is <http://localhost:8010>. To use another port: `PORT=8001 scripts/interviewpal.sh start` (but then your saved data and recordings are those of that address, not this one).
- On Windows with WSL it opens Chrome on the Windows side. If that does not work, or you set `NO_BROWSER=1`, it only prints the address and you open it yourself.
- If the server is already running, `start` says so and does not start a second one. If another program is using the port, it says so and suggests `PORT=`.
- The server listens on this computer only (`127.0.0.1`), not on your network. It tells the browser not to keep old copies of the files, so an ordinary refresh always shows the latest code.
- The process ID and the log are kept in `.run/` (git-ignored). If the server fails to start, the message shows the log path.
- `python3 -m http.server 8010` still works as a manual fallback. Use the same port, so you see the same saved data.

### Shortcut command (optional)

To type just `interviewpal` from any terminal, add this one line to `~/.bashrc`:

```bash
alias interviewpal='/home/mehul/projects/interviewpal/scripts/interviewpal.sh'
```

(Use the real path of your own copy of the project.) It takes effect in a new terminal, or right away after `source ~/.bashrc`. Then `interviewpal start`, `interviewpal status` and `interviewpal stop` work. The alias is only a convenience: the full path to the script always works without it.

## What it does

- **Question sets.** Keep several named sets, for example Leadership and Technical, and mix them in one session.
- **Load your own notes.** `.md`, `.txt`, `.docx` and `.pdf` files, or pasted text. A built-in reader finds the questions and answers, with no AI. You review and edit the list before using it.
- **A realistic interviewer.** Photos or short clips of a real-looking person who blinks, listens and talks. Several interviewers can be installed, and a stern one can be used for hard rounds. The drawn face is the fallback.
- **Spoken questions.** The browser reads each question aloud, in an Indian, US or UK English voice that matches the interviewer.
- **Voice answers** with a live transcript you can correct, or just type.
- **Interview pressure** (formerly Difficulty). Relaxed, Standard or Challenging (stored as easy, medium and hard) change the answer timer, the interviewer's tone, the speaking speed, and whether you can repeat or skip a question.
- **Coach mode (optional).** Claude gives a score out of 10, what you covered, what you missed and one tip, compared with your reference answer, and can speak the feedback.
- **Summary and History.** A summary after every session, with topics to revisit, and a History tab of past sessions.
- **Progress view.** On the History tab: a daily streak, your score and self-mark trend, sessions per day and a heat map of your weakest topics. Drawn on your device from your saved history.
- **Delivery figures (voice answers).** Filler words, words per minute and how much of the timer you used, per answer and for the whole session. Worked out on your device from the words and timings; nothing is recorded.
- **Record and replay your answers (optional).** Record yourself answering, with an optional target length, replay it, and keep the attempts you want. They are saved only in this browser, and every attempt can be downloaded as an audio file.
- **Eye-contact practice.** An optional mirrored picture of your own camera, shown only on your screen.

## How to use it

The four tabs at the top are **Interview**, **Questions**, **History** and **Settings**.

**Colour theme.** Settings → Appearance offers four light themes: Sage & Forest (the default), Warm Teal, Muted Plum and Classic Blue. Pick a card (with the mouse, or the arrow keys once one is focused) and every screen changes at once. The choice is remembered in this browser. It only changes colours: nothing else moves, and it never uses your microphone or camera. Pictures of each theme are in [docs/images/themes](docs/images/themes).

1. **Questions tab: your library.**
   - New here? The **Question packs** card, below your own sets, lists ready-made packs (System Design topics, and about 20 sample Engineering Manager questions), each with reference answers. **Add** makes an ordinary set you can edit, without changing the set you have open; **Practise** then opens the Interview tab with only that set ticked. A pack with a newer version offers **Update**, which keeps your edits. Nothing is downloaded: the packs are part of the app.
   - **Browse.** Pick a set at the top (the first one is called "My questions"; **New set** makes more, such as "Leadership" and "Technical"). The set's questions are listed on the left (title, topic, complexity, and whether a reference answer exists); the question you choose is shown **in full**, with its whole reference answer, on the right. On a phone the list comes first, then the question on its own screen with a **Back** button.
   - **Search and filter.** Search the question text and topic, or filter by topic and complexity (including questions with no topic or not tagged). It says how many match; **Clear filters** brings back the full list in its original order. Filtering never changes your questions.
   - **Edit.** Choose a question, press **Edit**, change it, then **Save** or **Cancel**. **+ Add question** opens an empty form in the same way and adds nothing until you Save. A question can't be empty, and can't repeat a question already in the same set (capital letters and extra spaces are ignored); the same question may be in different sets. The screen says "Saved" only once your browser has really stored it. If it could not (storage blocked or full), your text stays on the page and you can try again, **copy it** or **download it as a file**. If you try to switch question, set or tab with unsaved changes, you are asked to **Save**, **Discard** or **Stay**.
   - **Delete and undo.** Deleting a question can be undone with **Undo** (same place, same ID, same content). Undo stays until you delete another question, open another set, leave the tab or reload: there is no timer. **Move to set** warns you first if the other set already has the same question (its copy is kept; this one is only removed from here).
   - **Set actions** (the menu beside the buttons): rename, clear all questions in the set, and delete the set (each asks first). To save every set to a file, use **Export all sets** in the **Backup** card.
   - **Practise this set** opens the Interview setup with only this set ticked. It does not start anything, does not use your microphone or camera, and leaves your other setup choices as they were.
   - **Practise this question** (beside Edit) does the same for the one question you are reading: setup opens with only that question ticked, for this visit only (your usual selection is not changed). Together with **Answer again** in the review, it lets you drill one answer until it is right.
   - **Import questions** (from .md, .txt, .docx, .pdf or pasted notes) shows a **preview** first: every question found, with its reference answer, and any text the reader could not place. Duplicates are marked and not added. You choose which to add, see the destination and the counts, and press **Add N questions to "Set"** to confirm (or **Cancel** to change nothing). The destination set is fixed when you press **Find questions**, so opening another set meanwhile does not redirect it.
   - **Opened from a Study Hub plan (local pilot).** In Study Hub you pair a plan with one or more packs in the plan form (eight packs so far: System Design topics, behavioural STAR stories and engineering leadership, each one practice session of 6 to 8 questions), and the plan then shows a **Practise** button for each, so you can do as many daily sessions as you have time for. When a pack is improved, its link offers **Update this question set** (your edits are kept). The link (`…/?pack=system-design-week-1&plan=<id>`; the contract is in [docs/study-hub-integration.md](docs/study-hub-integration.md)) opens setup with that curated question set ticked for this visit only (your usual selection is not changed). If the set is not in your library yet there is a one-click **Add this question set** button; it adds an ordinary set you can edit, and doing it again never duplicates or overwrites anything. After a session started that way, the summary has **Back to study plan**; the setup screen and the Questions page have the same button (it asks "without practising?" first) in case you want to go back without practising. Unknown pack names are refused with a message.
   - **Backup (all sets).** **Export all sets** saves everything to a file; **Import sets** restores one (same-name sets are merged, and questions already in a set are skipped). An invalid file changes nothing. This is separate from importing notes.
   - The same question can be in more than one set (for example your own notes and the demo). When you tick several sets for a session, a question that appears in more than one is asked only once.
2. **Interview tab: set up a session.** One screen, two short sections and a **More options** drawer. Nothing starts until you press **Start**.
   - **1. Questions.** Tick the **question sets** to draw from. The screen tells you how many questions are available after the filter and after repeats are removed (a question that is in two ticked sets counts once), and warns you if you asked for more than that ("You asked for 10, but only 6 match, so the session will have 6."). Then choose the **number of questions**, the **order** (in sequence or random) and the **question complexity** (all, only easy, or only hard: the tags on your questions). If you have no questions yet, a link takes you to the Questions tab.
   - **2. Practice approach.** Start from a preset if you like: **Guided rehearsal** (reference answer shown, relaxed pace with no time limit, self-review) or **Mock interview** (reference hidden at first, standard time limit, self-review). A preset is applied only when you choose it (and once on a brand-new installation, which starts on Guided rehearsal): it never overwrites your saved choices by itself. You can change anything afterwards; the screen then says the preset is **customised**. **Feedback** is separate: **No feedback**, **Self-review** (compare with your reference and mark yourself) or **AI Coach** (needs an API key; it is the same Coach as before, and only your text is ever sent, never a recording). The preset also decides whether the reference answer is shown at first; during the interview **Show answer** changes that for the session.
   - **Speak or Type** and **Recording** are not on the setup screen: you choose them on the interview screen, next to your response. Speak or Type is remembered; Recording is Off at the start of every session.
   - **More options** holds **Interview pressure** (Relaxed, Standard or Challenging: the old Easy, Medium and Hard, with the same rules), the interviewer's and your own accent, your **microphone**, the interviewer face, speaking the Coach feedback aloud, and the experimental on-device recogniser. The screen always says what the chosen pressure means: the time limit, and whether you can repeat or skip.
   - Above **Start practice** (or **Start coaching**) a summary says what you are about to do, for example "10 questions · Introduction & HR · Guided rehearsal · Speak", with the time limit and feedback on a second line. Start is off only when practice is not possible (no sets ticked, or no questions match), and the screen says what to change.
3. **During the interview.**
   - **The screen.** On a laptop or desktop the interviewer is on the left, large, and the **answer workspace** is on the right: progress and the countdown, the question as a heading, your reference answer (if it is on) and your response, the buttons, the recorder, and **End session** kept apart at the bottom. On a phone everything stacks in one column. The self-view button is under the interviewer's picture.
   - You get a short pause, then the interviewer asks the first question. Nothing is listened to or recorded while they speak.
   - **Each question follows the same steps:** the question is asked, then you are **Ready** (think, or start typing), you press **Start answer**, you answer, you press **Finish answer**, and the **Review** opens. Press **Next question** (or **Finish session** on the last one) to move on. One main button changes to match: *Start answer*, *Finish answer*, a greyed *Finishing…* while the last words and any recording are wrapped up, then *Next question*.
   - **Respond by Speak or Type.** Speak is the default where your browser can recognise speech (otherwise Type). Pressing **Start answer** starts the one you chose; the words appear in the box and you can correct them. Typing always works: if you type while listening, listening stops and your typed words are never overwritten. **Listen again** starts speech again if it stopped or failed; the app never restarts it for you. The **Speech to text** line and the **Recording** line (below) report separately, so a problem with one never looks like a problem with the other.
   - **Record this answer: Off, Audio or Video** is in the recorder panel. It is **Off at the start of every session**. When it is on, Start answer starts the recording together with your answer. While it records, the panel shrinks to one line: the recording clock and **Stop recording**. See [Recording your answers](#recording-your-answers).
   - **The review** shows what you handed in, whether a recording was captured, your reference answer (for comparing; looking at it here does not mark the question as "model answer visible"), and then self-marking (Practice) or Coach feedback (Coach). Choosing a mark does **not** move on; **Next question** is separate. **Answer again** asks the same question once more, as a new try (the progress line says "try 2", and so on): practise one answer until it is right. Every try is kept in History and listed in the summary, but each question is counted once, by its final try. If there are no words (a recording on its own, or nothing at all) the review says **No response**: it is not scored as 0, and Coach explains that it needs text, with the choice to type your response or continue without feedback.
   - **Repeat question** is available (except on Hard) only before you press Start answer, so the interviewer's voice can never end up in your answer. **Skip** is available (except on Hard) until the answer is handed in, and moves straight to the next question. The timer counts down when the difficulty has one, starting when the question has been asked; it does not pause or reset when you press Start answer or while the browser asks for the microphone. When it runs out, what you have is handed in **once** and the review opens: it does not move on by itself.
   - **Four different times.** *Preparing* is from the question being asked to Start answer; *Answering* is from Start answer to Finish answer; the countdown is the difficulty's hard limit; and the optional recording *target* is only a cue (it never stops anything). A recording has its own length limit, and reaching it stops the recording only, not the interview.
   - **Leaving mid-session asks first.** If you click another tab during an interview, you are asked: **Cancel** carries on exactly as it was (answer, timer and recording untouched), **OK** ends the session and leaves. **End session** works the same way. An answer you had started but not handed in is kept in History as **incomplete** (it is not scored or counted in your self-marks, weak topics or delivery figures).
   - **Show answer / Hide answer** shows your saved reference answer above your response (it is never read aloud, and the timer keeps running). On a narrow screen it and your response are two **tabs** instead, and your typed words are kept when you switch between them. The button only affects the current session. If you used it, the session is marked in History as "model answer visible", so you can tell those sessions from closed-book ones.
4. **After the session.** You see the summary straight away, and the session is saved to the **History** tab. Open any past session to read your answers and feedback, delete one, or clear the history.

## Writing your notes so they load well

The reader tries these layouts, in this order, and uses the first that fits:

```text
Q: What is a 1:1 meeting? [easy]
A: A regular private meeting with a direct report to ...
Q: How do you handle conflict in your team?
Level: hard
Topic: Leadership
A: I listen to both sides first, then ...
```

```text
## How do you delegate effectively?
Match the task to the person, set a clear outcome, ...

## Describe a time you gave difficult feedback?
I used the SBI model ...
```

```text
1. Why do you want to be an Engineering Manager?
Because I enjoy growing people and ...
2. How do you prioritise a roadmap?
I score items by impact and effort ...
```

- `Question:` and `Answer:` work like `Q:` and `A:`. Bold markers and numbers such as `Q1.` are fine, and answers can run over several lines.
- With headings, a heading that ends in `?` is the question. Other headings become the **topic**.
- `[easy]` or `[hard]` at the end of a question, or a `Level:` line under it, sets the level. A `Topic:` line sets the topic.
- The answer is optional. The interviewer only needs the question. Without an answer, Coach mode judges your reply on general merit, and self-marking has nothing to show.
- Word and PDF files are turned into text first. Word headings and numbered lists work well. PDFs carry no heading information, so use `Q:`/`A:` or numbering there.
- Anything that fits no layout is listed for you to fix by hand, so nothing is silently lost.

## Practice and Coach modes

| | Practice (default) | Coach |
|---|---|---|
| Needs an API key | No | Yes |
| Network calls to an AI service | None | Yes, one per answer |
| Scoring | None. Optional self-marking: Got it, Partly or Missed | Score out of 10, covered, missed and a tip, spoken or text |
| Cost | Free | A few cents per 10-question session on a Sonnet model |

**Interview pressure settings** (Relaxed = easy, Standard = medium, Challenging = hard)

| | Relaxed (easy) | Standard (medium) | Challenging (hard) |
|---|---|---|---|
| Answer timer | None (optional 5 minutes) | About 2 minutes | About 90 seconds |
| Tone | Warm, encouraging | Neutral, professional | Brisk, challenging |
| Speaking speed | Slower | Normal | Faster |
| Repeat and skip | Allowed | Allowed | Not allowed |

The interviewer's phrases are in `src/phrases.js`, and the rules above are in `src/session.js`. Both are short and easy to adjust.

**Setting up Coach mode**

1. Create an API key in the Anthropic Console. Setting a monthly spend limit for the key is a good idea.
2. Open **Settings**, paste the key (it starts with `sk-ant-`) and click **Save key**.
3. Click **Test connection**. It sends one tiny request and costs a fraction of a cent.
4. On the Interview tab, **Coach** is now available. Without a key it stays greyed out, with a link to Settings.

The model is `claude-sonnet-5-5` by default. You can change it in Settings.

In Coach mode, only the question, your reference answer and your answer are sent to Anthropic. An empty answer scores 0 without a call. If a call fails, you can try again or skip the feedback.

## The interviewers

The face you see comes from `assets/interviewers/`. If nothing is installed, the drawn face is used.

- **Photos.** A few photos of one person with the same framing: a neutral one, an eyes-closed one, and several with the mouth open. The app swaps between them to blink and talk.
- **Video clips.** `listening.mp4` and `talking.mp4`, cross-faded and looped.
- **Matching voice.** Each interviewer can have a voice profile, so a woman gets a female voice.
- **Automatic choice.** An interviewer can be marked for a difficulty (for example the stern one for Hard). The others are picked at random for Easy and Medium.

The full instructions, the file format and the settings are in [assets/interviewers/README.md](assets/interviewers/README.md).

The three interviewers that come with the app are AI-generated and are committed to the repository (see [assets/interviewers/NOTICE.md](assets/interviewers/NOTICE.md)). If you add your own, use AI-generated people or images you have the right to use, never someone's likeness without permission, and list them in the NOTICE file before you commit them.

## Voice, microphone and camera

Speech recognition is the part that depends most on your setup. For the best results:

- **Use a microphone close to your mouth.** A headset beats the laptop's built-in microphone by a wide margin. Pick it in the **Microphone** list under **More options** on the Interview tab. The names appear once the browser has been allowed to use a microphone (the first time you speak or record an answer).
- **Bluetooth headsets** switch to a low-quality "Hands-Free" call mode when their microphone is used. If recognition is poor, compare it with a wired headset.
- **Try the other accents.** English (India), (US) and (UK) can behave quite differently for the same voice.
- **Speak at your normal pace.** The microphone stays open through pauses and waits for your last words when you press Next.
- **Optional on-device recogniser** (experimental, Chrome only). A tick box on the Interview tab. It runs on your computer and is given the key terms from each question and answer. If your Chrome or accent does not support it, you are told and the standard recogniser is used.
- **Typing always works**, so you are never stuck.

**Camera self-view** is off at the start of every session. Press **Self-view** beside the interviewer to see a small mirrored picture of yourself in the corner, which helps you check where you are looking. The camera is used only to show the picture. It never records, saves or sends anything, never uses the microphone, and switches off when the session ends.

**Eye contact tip:** place the window so the interviewer's eyes sit just below your webcam, and look at them while you answer.

**Reduce motion:** if your system has "reduce motion" switched on, the faces stay still and show one picture per state.

## Recording your answers

This is optional. Nothing is recorded unless you choose **Audio** or **Video** and press **Start answer**, and nothing is saved unless you press **Save**.

1. On the Interview tab, in the **Recording** panel, choose **Off** (the default, every session), **Audio** or **Video**. You can also choose a **target length** (off by default; 1 min, 90 sec, 2 min, 3 min or your own number of seconds). The target is only a cue.
2. Press **Start answer**. The recording starts with your answer, and the browser asks for the microphone (and camera) if it has not already. You do not have to wait for that prompt: your answer, typing and the clocks carry on, and the **Recording** line says it is waiting. The panel shows the time so far, the time left for your target, and **which microphone** is being used. When you reach the target it changes colour and says "Target reached", and the recording carries on. A recording stops by itself after 10 minutes (7 for video); the interview carries on.
3. Press **Finish answer**. The app stops the recording and waits for it to be complete (up to a few seconds) before opening the review. If the recorder fails, you are told, and your response is kept. You can also press **Stop recording** earlier; the answer carries on. You can play the recording back, with a slider to jump around.
4. Choose **Save**, **Discard** or **Download**. **Record again** discards the recording and records a new one, **only the recording**: your answer text stays exactly as handed in. It is offered only while that same question is still on screen. If you have moved to another question you can still Save, Discard or Download the earlier recording, and the panel tells you which question it belongs to.
5. **One unsaved recording at a time.** If one is still waiting when you press Start answer on the next question, the app does not start another (that would lose it). It explains that you can save it, download it or discard it first, or press **Continue without recording** to carry on with this answer unrecorded. That button affects only this answer: your Off / Audio / Video choice is not changed.

**Where the review appears.** When the answer is handed in, the recording appears right in the answer area, with its own player and the Save, Download, Discard and Record again buttons. The page does not jump and your cursor stays where it was. It stays there while you self-mark or read Coach feedback. If you move on to the next question, it is clearly labelled as belonging to the **earlier question**. Once the interview is over (or on another tab) a one-line notice at the top names the recording, with an **Open review** button that shows the same player at the foot of the page.

6. Your saved attempts show under the question (**Saved recordings for this question**) and in the **Recordings** card on the History tab, with the date, your target length and the real length. You can play, download or delete each one.

**Recording video as well (optional).** In the recorder panel, choose **Video** (recording is Off at the start of every session). Press Start answer and allow the camera and microphone. A small mirrored picture of you appears in the corner of the interviewer's picture so you can check you are in frame (only one camera picture is ever shown: if Self-view is on, its picture is hidden while the recording preview is up). A line under the interviewer says "Recording video" the whole time, and the picture stays up until the recording stops. **Nothing else changes on screen**: you can still see the interviewer, the question, your model answer and your notes, and use the page as normal. The recorded file contains only you (camera and microphone), not the screen. A video can be up to **7 minutes**.

- **Videos are never kept in the browser.** There is no Save button for a video. After you finish the answer you can replay it, then **Download** it as a normal video file (it is saved wherever your browser puts downloads). Until you download it, closing the page or pressing Discard warns you first, and once you have discarded it, it is gone.
- Nothing is uploaded and the camera is only recorded while you are recording video. The file you download is yours to keep private: it has your face and voice.
- If Self-view is on, the recording uses the same camera, and self-view carries on afterwards.
- Videos are not listed in the Recordings card on the History tab, because the app does not keep them.

Things to know:

- **Where recordings are kept.** In this browser's storage, on this computer, for this exact address (including the port, so use the same address every time). Another address, another browser or another profile has its own recordings.
- **They can be lost.** Clearing your browser's site data deletes them, and a browser can also clear storage when the disk is nearly full. The app asks the browser to keep them (persistent storage) but the browser may say no, and the Recordings card tells you which. **Use Download for any attempt you want to keep.**
- **An unsaved recording is not recovered** after a crash or if the browser is closed. The browser warns you before you leave the page, but that is only a warning.
- **The recording feature does not upload anything.** It is separate from voice answers: when you respond by **Speak**, the browser's recogniser works as it always did, and in Chrome that sends your speech to Google. You can use both at once.
- Press **Repeat question** only when you are not recording: the interviewer's voice would be recorded too.
- Recordings are not part of **Export sets**. Questions you edit or delete keep their recordings, which stay under the original wording.

## Your data and backups

Everything is stored in this browser, at this address only:

| What | Where it lives | Backed up by Export? |
|---|---|---|
| Question sets | This browser | **Yes**, on the Questions tab |
| Session history | This browser | No |
| Settings | This browser | No |
| API key | This browser | No |
| Recordings (optional) | This browser, in its own storage | No. Use **Download** on each attempt |

- **Export sets** (Questions tab, Backup) saves all sets to `interviewpal-sets-<date>.json`. **Import sets** reads such a file: sets with the same name are merged, new names create new sets, questions already in the set they merge into are skipped, and an invalid file changes nothing.
- Clearing the browser's site data deletes everything above. Export your sets first, and keep your original notes in `my-notes/` (git-ignored).
- The export file contains your notes. Keep it private and out of git (`interviewpal-sets-*.json` is already git-ignored).
- History keeps the latest 200 sessions. It contains your answers, so keep the computer private.

## Privacy

| What | Where it goes |
|---|---|
| Your notes and sets | Nowhere. They stay in your browser. |
| Your answers and history | Nowhere. They stay in your browser. |
| Coach mode feedback | The question, your reference answer and your answer go to the Anthropic API, and only in Coach mode |
| Your API key | Stored in your browser, and sent only to Anthropic with your requests |
| Voice answers | The browser's speech recogniser. **In Chrome this sends your audio to Google's speech service**, which is outside this app. Typing sends nothing. The on-device option avoids this where available. |
| Spoken questions | Read by your browser's voices. |
| Camera self-view | Shown on your screen only. Never recorded or sent. |
| Video recording (optional) | Only if you choose Video and press Start answer. The video is never stored by the app and never uploaded: it exists only until you download it as a file. |
| Recordings of your answers (optional) | Saved only if you press Save, in this browser only. The recording feature uploads nothing. (Voice answers are separate, see above.) |
| Delivery figures | Counted on your device from the words and timings, and saved in History. They never use or keep audio. |
| Word and PDF reading | Two libraries (`mammoth`, `pdf.js`) are downloaded from a public CDN when you first load such a file. Your file is not uploaded. |
| Analytics | None. |

## Troubleshooting

- **The microphone does not work.** Use `http://localhost:8010` (not an IP address or a file), allow the microphone in the address bar, and pick the right one in the Microphone list. Voice input needs an internet connection in Chrome.
- **Words are missed or wrong.** Check the **Microphone** choice in More options, use a headset close to your mouth, try another accent, and avoid Bluetooth call mode.
- **The interviewer has the wrong voice.** The Interview tab shows which voice was chosen. The match is guessed from the voice's name. Set a name hint in `assets/interviewers/interviewers.json`, as described in its README, or install more voices in your system.
- **Start is greyed out.** No saved question matches your choices. Check the sets you ticked, the question level, and that you have questions on the Questions tab.
- **Coach is greyed out.** Save an API key in Settings.
- **A test of the key fails.** A "rejected" message means a wrong key. "Model not found" means the model name in Settings is wrong. "Too many requests" means a rate or spending limit.
- **The faces do not appear.** The photos or clips must be in `assets/interviewers/<folder>/` and listed in `interviewers.json`. Names are case-sensitive. If the files fail to load, the app shows the drawn face and says so.
- **My questions disappeared.** You may have opened a different address (for example `127.0.0.1` instead of `localhost`), or cleared the browser data. Import your last export.
- **After an update, the page looks old.** Hard refresh with Ctrl+Shift+R.

## Publishing on GitHub Pages

This is optional. It lets you use the app on your phone, over HTTPS. The code lives at <https://github.com/mehulp/interview-pal>; the Pages steps below are for turning the site on.

1. Create a new repository on GitHub and push this project to it:
   ```bash
   git remote add origin https://github.com/mehulp/interview-pal.git
   git push -u origin main --tags
   ```
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, then the `main` branch and the `/ (root)` folder, and save. After a minute the site appears at `https://mehulp.github.io/interview-pal/`.

Things to know before you publish:

- **A Pages site is public.** Anyone with the link can open the app. It contains no keys and no notes, so that is safe. Each visitor's data stays in their own browser.
- **A private repository needs a paid GitHub plan for Pages.** On a free plan, make the repository public (safe, for the reason above) or keep running it locally.
- **The interviewer photos and clips are published too.** They are committed to the repository, so anyone can see and download them. They are AI-generated and are described in [assets/interviewers/NOTICE.md](assets/interviewers/NOTICE.md). If you add your own, only commit images you have the right to publish, and list them in the NOTICE file.
- **Your sets will not be there.** Browser storage is separate for each address. Export your sets here and import them on the published site.
- **On the phone,** use the published address (HTTPS). The microphone works there, and typing always works. The layout stacks into one column on small screens, and it has been tried on a real phone and works well.
- Enter your API key on the phone separately, in Settings. Think twice before saving a key on a device you share.

## AI Agent Skill: EM & Senior EM Interview Coach

A separate, Markdown-only agent skill lives in [`.claude/skills/em-interview-coach/`](.claude/skills/em-interview-coach/). It takes InterviewPal's leadership questions out of the app and adds a hiring-bar rubric calibrated for Engineering Managers (M1) and Senior Engineering Managers (M2). It is not part of the app: it has no code, the app does not use it, and it does not use your API key from Settings.

How a session runs:

1. **Setup in one turn.** Choose EM / M1 or Senior EM / M2, an interviewer mode (Relaxed, Standard or Challenging) and one pillar or the Full Loop, and paste a job description or prep notes if you like. Say `start` to skip setup (Senior EM / M2, Standard, Full Loop).
2. **One question at a time.**
3. **One follow-up probe before scoring**, aimed at the thinnest part of your answer.
4. **Scoring on five dimensions, 1 to 4**, each backed by a quote from your answer. A red flag, such as "we" drift or super-IC heroics, caps its dimension at 2.
5. **A tighter spoken rewrite** of 60 to 90 seconds (Context → Action → Trade-off → Result → Lesson), built only from your own facts, with placeholders where a number is missing.
6. **Retry, next question or debrief.** A retry shows how each score changed. The debrief gives averages, leveling gaps and a hire signal.

What is included:

- `SKILL.md`: the workflow the agent follows.
- `references/question-bank.md`: 38 questions in five pillars, each with a level, a type, a hiring assertion, two follow-up probes and the signs of a strong answer.
- `references/scoring-rubric.md`: M1 and M2 anchors for each dimension, the red flags, the debrief rules and two worked calibration examples.

How to use it:

- **Claude Code:** open this project and type `/em-interview-coach`, or ask for an EM mock interview.
- **Other agents:** copy the folder into your agent's skills folder. Agents that read `SKILL.md` skills, such as Cursor, Codex CLI, VS Code Copilot or Gemini CLI, should be able to run it; so far it has been tried only in Claude Code.
- Your answers, and any job description or notes you paste, go to the AI service your agent uses, like any other message you send it.

Marketplace listing: <https://www.agensi.io/skills/engineering-manager-senior-em-interview-coach>. The listing copy and a sample demo are in [docs/agensi-listing.md](docs/agensi-listing.md).

## Project layout

```text
index.html             the page (all four screens)
styles.css             all styles, including the avatar animations
src/
  ui.js                app shell: tabs, avatar
  practice.js          Interview tab: setup, interview loop, summary
  review.js            Questions tab (the library): set selector, list and detail, editing, delete/undo, import preview, backup
  library.js           the library's pure rules: filtering, validation, copy-based changes, undo, import preview
  historyscreen.js     History tab
  progress.js          numbers for the progress view: trend, streak, weak topics
  progressview.js      draws the progress view
  delivery.js          filler words, pace and timer use for answers
  demoset.js           the demo questions
  settings.js          Settings tab: colour theme, API key, model
  themes.js            which colour themes exist (the colours are in styles.css)
  appearance.js        puts a theme on the page
  theme-boot.js        applies the saved theme before the page is drawn (a plain script)
  recordings.js        recording rules: format, timer, retry rule, names (pure)
  recorder.js          microphone and MediaRecorder (the only file that records)
  recordstore.js       saved recordings in IndexedDB
  recpanel.js          the recorder panel and the shared review panel
  recordingsview.js    the Recordings card and playback
  playback.js          plays a recording and lets go of its audio afterwards
  parser.js            reads files and finds the questions (no AI)
  sets.js              question set rules (no repeats within a set, move, import)
  session.js           question order, difficulty rules, timer
  phrases.js           what the interviewer says, per difficulty
  history.js           session records and the numbers for the summary
  summary.js           draws a session summary
  claude.js            Anthropic API client and the marking prompt (Coach only)
  speech.js            voices and speech recognition
  vocabulary.js        key words that help the recogniser
  selfview.js          the optional camera picture
  avatar.js            the interviewer's face (drawn, photos or clips)
  interviewers.js      reads the installed interviewers
  storage.js           everything saved in the browser
scripts/               interviewpal.sh (start, stop, status, restart) and devserver.py (the local server)
tests/                 unit tests (Node's built-in test runner)
tests/browser/         scripted browser checks (need Playwright and a Chromium: see its README)
.github/workflows/     the GitHub Action that runs the checks
CHANGELOG.md           what changed in each version
assets/interviewers/   the AI-generated interviewer photos and clips, their README and NOTICE.md
docs/requirements.md   the full requirements and decisions
docs/architecture.md   how it is built and why: diagrams, components, trade-offs
docs/architecture.html the same, as a styled page with drawn diagrams
CLAUDE.md              working notes for building with Claude Code
my-notes/              your private notes (git-ignored)
```

There is no build step. The code is plain JavaScript modules, loaded directly by the page. The only outside code is `mammoth` and `pdf.js`, loaded from a CDN when a Word or PDF file is read.

## Known limitations

- Voice recognition accuracy depends on your microphone, room and accent. A stronger in-browser engine (for example Whisper) is a possible later addition.
- Choosing a microphone for recognition, and the on-device recogniser, need a recent Chrome.
- Whether a voice is male or female is guessed from its name.
- The interviewer's mouth moves in a generic pattern, not in step with the exact words.
- You can edit a question by hand into a duplicate of another question in the same set. It is not blocked, but the repeat is dropped when a session starts.
- History and the API key are not part of any export.
- Tried on a real phone and works well; not yet tested in Safari or on an iPhone.
- Planned for a later version: follow-up questions, weak-area-first ordering, "tidy up with AI" for messy files, a hint button and a panel of interviewers. Weak-area-first ordering is planned together with spaced repetition. See [docs/requirements.md](docs/requirements.md).

## Tests

The pure logic (reader, sets, sessions, history, vocabulary, delivery, progress, recording rules) has unit tests that need only Node 20 or newer, no install:

```bash
npm run check   # syntax check of every source file
npm test        # the unit tests (node --test tests/*.test.js)
```

A GitHub Action runs both on every push. Voice, microphone and camera behaviour can only be checked in a real browser.

## Changelog and publishing

See [CHANGELOG.md](CHANGELOG.md). Before the first push to GitHub, run through the [pre-publish checklist](docs/pre-publish-checklist.md).

## License

MIT, see [LICENSE](LICENSE). The interviewer images are not covered by it; see [assets/interviewers/NOTICE.md](assets/interviewers/NOTICE.md).
