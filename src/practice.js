// Practice screen: setup, then the interview loop (no AI, nothing leaves the browser).
//
// Flow for each question:  the interviewer asks -> Ready (think, or type) -> Start answer -> Answering (speak or type,
//   optionally recorded) -> Finish answer -> Finishing (waits for the last words and the recording) -> Review
//   (your response, the recording, the reference, self-marking or Coach feedback) -> Next question.
import {
  speak, stopSpeaking, createRecognizer, isRecognitionSupported,
  LANGUAGES, setVoiceLang, setRecognitionLang, setVoiceProfile, pickVoice, describeVoice,
  joinText, prepareOnDevice, getRecognitionLang,
} from './speech.js';
import { keyTerms } from './vocabulary.js';
import { pickPhrase } from './phrases.js';
import {
  DIFFICULTY, timerSecondsFor, describeDifficulty, usableQuestions, filterByLevel,
  buildQuestionList, removeRepeats, createSession, createTimer, formatTime, needsLeaveConfirmation, unfinishedAnswer,
  nextPhase, phaseAllows, primaryAction, canRepeat, canSkip,
} from './session.js';
import { loadInterviewers, pickInterviewer } from './interviewers.js';
import { createSelfView } from './selfview.js';
import { loadSets, loadQuestions, loadSettings, saveSettings, getApiKey, saveSession, readSavedSettings } from './storage.js';
import { createMicChecker } from './miccheck.js';
import { parseLink, studyHubPlanUrl, studyHubReturnUrl, practiceReport, packStatus } from './packs.js';
import { getFocus, onFocusChange } from './focus.js';
import { ensurePack } from './review.js';
import { setLinkedPlan } from './planlink.js';
import {
  PRESETS, isPreset, presetSettings, isNewInstall, presetStatus, feedbackFromSettings, feedbackToSettings,
  describePressure, PRESSURE_LABELS, countNote, startBlock, summaryLines,
} from './setup.js';
import { buildSessionRecord, outcomeOf } from './history.js';
import { analyzeAnswer } from './delivery.js';
import { recPanel } from './recpanel.js';
import { renderSummary } from './summary.js';

const $ = (id) => document.getElementById(id);

export function initPractice(avatar) {
  // A genuinely new installation (no practice settings saved yet) starts on Guided rehearsal. A returning user's
  // saved choices are never overwritten here.
  if (isNewInstall(readSavedSettings())) saveSettings(presetSettings('guided'));
  const settings = loadSettings();

  // Setup controls
  const optOrder = $('opt-order');
  const optLevel = $('opt-level');
  const optDifficulty = $('opt-difficulty');
  const optCount = $('opt-count');
  const optEasyTimer = $('opt-easy-timer');
  const optCoachSpeak = $('opt-coach-speak');
  const optSelfView = $('opt-selfview');
  const optOnDevice = $('opt-ondevice');
  const optMic = $('opt-mic');
  const optInterviewer = $('opt-interviewer');
  const selfView = createSelfView($('self-view'));
  recPanel.setCameraSource(() => selfView.getVideoTrack()); // video recording can copy self-view's camera
  const selfViewBtn = $('selfview-btn');
  const startBtn = $('start-btn');
  const optShowAnswer = $('opt-show-answer');
  const feedbackCoach = $('fbk-coach');
  const previewCam = createSelfView($('setup-cam')); // the setup camera preview: its own camera owner, stopped before a session starts

  // Interview controls
  const answerBox = $('answer');
  const status = $('status');
  const micBtn = $('mic-btn');
  const primaryBtn = $('primary-btn');
  const repeatBtn = $('repeat-btn');
  const answerAgainBtn = $('answer-again-btn');
  const skipBtn = $('skip-btn');
  const timerEl = $('timer');

  // What is happening right now
  let session = null;
  let options = null; // the choices made at setup
  let phase = 'setup'; // setup | asking | ready | answering | finishing | review | ending | finished
  let runId = 0; // bumped whenever the flow moves on, so old waiting code stops itself
  let sayId = 0;
  let timer = null;
  let askedAt = 0; // when the question finished being spoken (the hard countdown and preparation start here)
  let answerStartedAt = 0; // when Start answer was pressed (0 = not yet)
  let clockTimer = null;
  let voice = { chunks: [], live: '', ms: 0, since: 0 }; // speech heard during the current answer
  let sessionStartedAt = 0; // when the whole session began (for the summary)
  let visit = null; // a link from Study Hub, for this page visit: { pack, planId, planProblem, setId, selectionPending }
  let sessionLink = null; // the Study Hub plan the running (or just finished) session came from: { planId, packKey } or null
  let returnUrl = null; // after a linked session: where Back to study plan goes, with the practice report
  let listening = false;
  let onDeviceReady = false; // the on-device recogniser is switched on and works here
  let textBefore = '';
  let speechProblem = false; // the recogniser reported a problem: its message stays on the Speech to text line
  let typedWhileListening = false; // you typed while the microphone was on: later transcript text is not put in the box
  // Starting and ending are asynchronous, so each is guarded against happening twice or arriving late
  let starting = false; // Start was pressed and the first question has not begun yet
  let startToken = 0; // numbers each start, so one that was cancelled can tell it is out of date
  let ending = null; // the one end of session in progress (a promise): it only ever happens once
  let endRequested = false; // set as soon as ending begins, so work already under way does not go on to a next step
  let finalising = null; // { promise } while an answer is being handed in (Next, Skip or time up)
  let submittedThisQuestion = false; // the answer to the question on screen has already become a result
  let questionToken = 0; // a new number for every question asked, so a recording is never tied to the wrong one
  let replyTab = 'reference'; // narrow screens only: which tab is open while the reference is on ('reference' or 'response')
  const roomyQuery = window.matchMedia('(min-width: 960px)'); // the two-column layout: no tabs needed
  const roomy = () => roomyQuery.matches;
  let answerVisible = false; // is the model answer showing? (this session only; the saved setting only sets the start)
  let answerShownNow = false; // was it visible at any point while the current question was open?

  /* ---------- Accent pickers (saved in this browser) ---------- */
  function setupPicker(select, key, apply) {
    select.innerHTML = LANGUAGES.map((l) => `<option value="${l.code}">${l.label}</option>`).join('');
    select.value = settings[key];
    apply(select.value);
    select.addEventListener('change', () => {
      apply(select.value);
      saveSettings({ [key]: select.value }); // saves just this one setting
    });
  }
  setupPicker($('voice-lang'), 'voiceLang', setVoiceLang);
  setupPicker($('recognition-lang'), 'recognitionLang', (code) => {
    setRecognitionLang(code);
    if (optOnDevice.checked) checkOnDevice(); // the on-device pack depends on the accent
  });

  /* ---------- Setup screen ---------- */
  const radioValue = (name) => document.querySelector(`input[name="${name}"]:checked`)?.value || '';
  function setRadio(name, value) {
    document.querySelectorAll(`input[name="${name}"]`).forEach((r) => { r.checked = r.value === value; });
  }
  optOrder.value = settings.practiceOrder;
  optLevel.value = settings.practiceLevel;
  optDifficulty.value = settings.practiceDifficulty;
  optCount.value = settings.practiceCount;
  optEasyTimer.checked = settings.practiceEasyTimer;
  optShowAnswer.checked = settings.showModelAnswer;
  setRadio('feedback', feedbackFromSettings(settings, Boolean(getApiKey())));
  if (isPreset(settings.preset)) setRadio('preset', settings.preset);
  optCoachSpeak.checked = settings.coachSpeak;
  optSelfView.checked = settings.selfView;

  /* ---------- Interviewer face (clips you installed, or the drawn face) ---------- */
  let interviewers = []; // installed interviewers, read from assets/interviewers/interviewers.json
  let loadedFolder = null; // the face now in use ('' = the drawn face, null = nothing loaded yet)
  let lastAutoFolder = ''; // last Automatic pick, so the same face is not chosen twice in a row

  // Show an interviewer's face (entry), or the drawn face (null). Skips the work if it is already showing.
  async function showInterviewer(entry) {
    const folder = entry ? entry.folder : '';
    setVoiceProfile(entry ? entry.voice : null); // the voice goes with the face (for example a woman's voice for her)
    if (folder === loadedFolder) return;
    loadedFolder = folder;
    $('interviewer-status').textContent = entry ? 'Loading the interviewer…' : '';
    const ok = await avatar.useInterviewer(entry);
    if (!ok) loadedFolder = null; // try again next time
    $('interviewer-status').textContent = ok ? '' :
      "Couldn't load that interviewer's files, so the drawn face is used. See assets/interviewers/README.md.";
  }

  // Who interviews this session: a fixed choice, or (Automatic) one picked by difficulty.
  function chooseInterviewer(difficulty) {
    const choice = optInterviewer.value;
    if (choice === 'auto') return pickInterviewer(interviewers, difficulty, lastAutoFolder);
    return interviewers.find((i) => i.folder === choice) || null;
  }

  optInterviewer.addEventListener('change', () => {
    saveSettings({ interviewer: optInterviewer.value });
    if (optInterviewer.value !== 'auto') showInterviewer(chooseInterviewer(optDifficulty.value));
  });
  loadInterviewers().then((list) => {
    if (!list.length) return; // none installed: keep the drawn face and hide the choice
    optInterviewer.replaceChildren(
      new Option('Automatic (picked by difficulty)', 'auto'),
      ...list.map((i) => new Option(i.name, i.folder)),
      new Option('Drawn face', ''),
    );
    interviewers = list;
    // Not chosen yet (or an interviewer that is no longer installed): Automatic
    const saved = settings.interviewer ?? 'auto';
    optInterviewer.value = saved === 'auto' || saved === '' || list.some((i) => i.folder === saved) ? saved : 'auto';
    $('interviewer-row').hidden = false;
    if (optInterviewer.value !== 'auto') showInterviewer(chooseInterviewer(optDifficulty.value));
  });

  /* ---------- Self-view (your camera, on screen only) ---------- */
  async function setSelfView(on) {
    $('selfview-note').textContent = '';
    if (on) {
      const result = await selfView.start();
      if (!result.ok && result.message) $('selfview-note').textContent = result.message; // a cancelled request has no message
    } else {
      selfView.stop();
    }
    selfViewBtn.setAttribute('aria-pressed', String(selfView.isOn()));
  }
  selfViewBtn.addEventListener('click', () => setSelfView(!selfView.isOn()));

  // The sets you can tick for a session. The last choice is remembered (none saved = all ticked).
  // FOCUS_ID is the temporary choice from Practise weak questions or Practise this question (focus.js): offered for this
  // visit only, never saved.
  const FOCUS_ID = '__focus';
  const selectedSetIds = () => [...document.querySelectorAll('#set-choices input:checked')].map((i) => i.value);
  const savedSetIds = (ids) => ids.filter((id) => id !== FOCUS_ID);
  // The questions of the ticked choices: the library's sets, plus the temporary selection when it is ticked
  const questionsFor = (ids) => [...loadQuestions(savedSetIds(ids)), ...(ids.includes(FOCUS_ID) && getFocus() ? getFocus().questions : [])];

  function renderSetChoices() {
    const sets = loadSets();
    const focus = getFocus();
    const saved = loadSettings().practiceSets.filter((id) => sets.some((s) => s.id === id));
    // A link from Study Hub ticks only its pack, for this visit: nothing is saved, so abandoning the setup leaves the usual selection alone
    const linked = visit?.selectionPending && visit.setId && sets.some((s) => s.id === visit.setId) ? [visit.setId] : null;
    const ticked = focus?.pending ? [FOCUS_ID] : linked || (saved.length ? saved : sets.map((s) => s.id));
    const choices = focus ? [{ id: FOCUS_ID, name: `${focus.name} (this visit only)`, questions: focus.questions }, ...sets] : sets;
    $('set-choices').replaceChildren(...choices.map((set) => {
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.value = set.id;
      box.checked = ticked.includes(set.id);
      box.addEventListener('change', refreshSetup);
      const label = document.createElement('label');
      label.className = 'check';
      label.append(box, `${set.name} (${set.questions.length})`); // append with text: no HTML injection
      return label;
    }));
  }

  const selectedFeedback = () => radioValue('feedback') || 'none';
  const selectedPreset = () => radioValue('preset');
  const selectedRecording = () => radioValue('setup-rec') || 'off';
  const currentChoices = () => ({
    difficulty: optDifficulty.value, easyTimer: optEasyTimer.checked, showAnswer: optShowAnswer.checked, feedback: selectedFeedback(),
  });

  function readOptions() {
    const feedback = selectedFeedback();
    return {
      mode: feedback === 'coach' ? 'coach' : 'practice',
      feedback,
      preset: selectedPreset(),
      order: optOrder.value,
      level: optLevel.value,
      difficulty: optDifficulty.value,
      count: Math.max(1, parseInt(optCount.value, 10) || 10),
      easyTimer: optEasyTimer.checked,
      selfMark: feedback === 'self',
      showAnswer: optShowAnswer.checked,
      coachSpeak: optCoachSpeak.checked,
      selfView: optSelfView.checked,
      recording: selectedRecording(), // the starting value of the workspace's Recording choice; never saved
    };
  }

  // Choosing a preset (an explicit click) sets the controls to its defaults and saves them. Nothing else ever
  // applies a preset: not a refresh, not changing sets, count or feedback.
  function applyPreset(id) {
    const p = PRESETS[id];
    if (!p) return;
    optDifficulty.value = p.difficulty;
    optEasyTimer.checked = p.easyTimer;
    optShowAnswer.checked = p.showAnswer;
    setRadio('feedback', p.feedback);
    saveSettings(presetSettings(id)); // merged: only these settings change
    refreshSetup();
  }
  document.querySelectorAll('input[name="preset"]').forEach((r) => r.addEventListener('change', () => applyPreset(r.value)));

  // Update everything that depends on the choices: counts, notes, the preset status, the summary and Start.
  // It only reads the controls (and never applies preset defaults).
  function refreshSetup() {
    // AI Coach needs an API key. Without one it is switched off, with a pointer to Settings.
    const hasKey = Boolean(getApiKey());
    feedbackCoach.disabled = !hasKey;
    if (!hasKey && feedbackCoach.checked) setRadio('feedback', feedbackFromSettings({ mode: 'practice', practiceSelfMark: loadSettings().practiceSelfMark }, false));
    $('coach-unavailable').hidden = hasKey;
    const feedback = selectedFeedback();
    const coach = feedback === 'coach';
    startBtn.textContent = coach ? 'Start coaching' : 'Start practice';
    $('coach-speak-row').hidden = !coach;
    $('coach-note').hidden = !coach;

    const o = readOptions();
    const setIds = selectedSetIds();
    const usable = usableQuestions(questionsFor(setIds));
    const all = removeRepeats(usable); // a question in two ticked sets counts once
    const matching = removeRepeats(filterByLevel(usable, o.level));
    const everything = usableQuestions(loadQuestions()).length;
    const note = countNote({ everything, setsTicked: setIds.length, all: all.length, matching: matching.length, requested: o.count, level: o.level });
    $('available').textContent = note.text;
    $('questions-link-row').hidden = !note.needsQuestions;

    $('difficulty-note').textContent = `Interview pressure: ${PRESSURE_LABELS[o.difficulty]}. ${describePressure(o.difficulty, o.easyTimer)}`;
    $('easy-timer-row').hidden = o.difficulty !== 'easy';

    // The preset line: chosen preset, and "customised" once the choices differ from it
    const status = presetStatus(o.preset, currentChoices());
    $('preset-status').textContent = isPreset(o.preset)
      ? (status.customised ? `${PRESETS[o.preset].label}, customised: some choices differ from the preset. They stay as you set them.` : `${PRESETS[o.preset].label} selected.`)
      : 'Your own settings (no preset applied). Choose a preset to start from its defaults; you can still change everything.';

    // Respond by: Speak needs speech recognition
    const canSpeak = isRecognitionSupported();
    $('setup-method-speak').disabled = !canSpeak;
    $('setup-speech-note').textContent = canSpeak
      ? "Speaking uses your browser's speech recognition (in Chrome, your speech is sent to Google). Typing never sends anything."
      : 'This browser cannot recognise speech, so you will type your response. Everything else works.';
    if (!canSpeak) setRadio('setup-method', 'type');

    const block = startBlock({ everything, setsTicked: setIds.length, matching: matching.length });
    const names = loadSets().filter((set) => setIds.includes(set.id) && usableQuestions(set.questions).length).map((set) => set.name); // an empty ticked set adds nothing, so it is not named
    if (setIds.includes(FOCUS_ID) && getFocus()) names.unshift(getFocus().name);
    const lines = summaryLines({
      count: note.session, setNames: names, preset: o.preset, customised: status.customised,
      method: radioValue('setup-method') || 'type', recording: o.recording, difficulty: o.difficulty, easyTimer: o.easyTimer, feedback,
    });
    $('start-summary-1').textContent = block.ok ? lines.first : '';
    $('start-summary-2').textContent = block.ok ? lines.second : '';
    startBtn.disabled = !block.ok || starting;
    $('setup-status').textContent = block.reason;
  }
  [optOrder, optLevel, optDifficulty, optCount, optEasyTimer, optShowAnswer, optCoachSpeak, optSelfView,
    ...document.querySelectorAll('input[name="feedback"], input[name="setup-rec"]')].forEach((control) =>
    control.addEventListener('change', refreshSetup));
  optCount.addEventListener('input', refreshSetup);
  document.querySelectorAll('input[name="setup-method"]').forEach((radio) => radio.addEventListener('change', () => {
    saveSettings({ answerMethod: radio.value }); // the same setting the interview uses: one source of truth
    refreshSetup();
  }));
  $('to-questions').addEventListener('click', (e) => { e.preventDefault(); document.querySelector('.tabs [data-screen="questions"]').click(); });

  /* ---------- Device checks on the setup screen ---------- */
  // Both are explicit, never record or transcribe, and are ended before a session starts, when setup is left, or when
  // the page is hidden. The microphone test reuses the checker from Settings; the camera preview has its own camera owner.
  const meterWidth = (db) => `${Math.max(0, Math.min(100, ((db + 60) / 60) * 100))}%`;
  const setupMic = createMicChecker({
    onState: (state) => {
      $('setup-mic-btn').textContent = state === 'idle' ? 'Test microphone' : state === 'opening' ? 'Cancel' : 'Stop test';
      if (state === 'idle') $('setup-mic-meter').style.width = '0';
      if (state === 'opening') $('setup-mic-status').textContent = 'Waiting for the microphone. Allow it in the browser prompt.';
      if (state === 'checking') $('setup-mic-status').textContent = 'Listening for 15 seconds… speak normally. Nothing is recorded.';
    },
    onLevel: (db) => { $('setup-mic-meter').style.width = meterWidth(db); },
    onDone: ({ device, advice }) => {
      $('setup-mic-status').textContent = `Microphone: ${device || 'unknown'}.`;
      $('setup-mic-advice').replaceChildren(...advice.map((text) => { const li = document.createElement('li'); li.textContent = text; return li; }));
    },
    onError: () => { $('setup-mic-status').textContent = 'The microphone could not be opened. Allow it in the browser address bar and check that one is connected. You can still type your responses.'; },
  });
  $('setup-mic-btn').addEventListener('click', () => {
    if (setupMic.isBusy()) { setupMic.stop(); if ($('setup-mic-status').textContent.startsWith('Waiting')) $('setup-mic-status').textContent = 'Cancelled.'; return; }
    $('setup-mic-advice').replaceChildren();
    setupMic.start({ deviceId: optMic.value });
  });
  async function setCameraPreview(on) {
    $('setup-cam-note').textContent = '';
    if (on) {
      $('setup-cam-btn').setAttribute('aria-pressed', 'true');
      $('setup-cam-btn').textContent = 'Stop preview';
      const result = await previewCam.start();
      if (!result.ok && result.message) $('setup-cam-note').textContent = result.message; // a cancelled request has no message
      if (!result.ok) { $('setup-cam-btn').setAttribute('aria-pressed', 'false'); $('setup-cam-btn').textContent = 'Preview camera'; }
    } else {
      previewCam.stop();
      $('setup-cam-btn').setAttribute('aria-pressed', 'false');
      $('setup-cam-btn').textContent = 'Preview camera';
    }
  }
  $('setup-cam-btn').addEventListener('click', () => setCameraPreview($('setup-cam-btn').getAttribute('aria-pressed') !== 'true'));
  // End every setup device check now (microphone light and camera light go off; a late permission is released)
  function stopSetupDevices() {
    setupMic.cancel();
    previewCam.stop();
    $('setup-cam-btn').setAttribute('aria-pressed', 'false');
    $('setup-cam-btn').textContent = 'Preview camera';
  }
  window.addEventListener('pagehide', stopSetupDevices);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSetupDevices(); });

  // Forget a start that is still loading (the user left the Interview tab): it must not open a session later.
  function cancelStartup() {
    startToken++;
    starting = false;
  }

  function showSetup() {
    stopSetupDevices();
    setSelfView(false); // the interview's self-view is off whenever you are on the setup screen
    setRadio('setup-rec', 'off'); // Recording is Off every time setup opens: it is never remembered
    setRadio('setup-method', isRecognitionSupported() && loadSettings().answerMethod !== 'type' ? 'speak' : 'type');
    $('setup').hidden = false;
    $('interview').hidden = true;
    $('finished').hidden = true;
    sessionLink = null; // a new setup is not the linked session any more
    returnUrl = null;
    $('back-to-plan').hidden = true;
    phase = 'setup';
    refreshAnswerPanel();
    refreshMicList();
    renderSetChoices();
    refreshSetup();
  }

  startBtn.addEventListener('click', async () => {
    if (starting || startBtn.disabled) return; // a second click while the first is still loading does nothing
    stopSetupDevices(); // any setup microphone test or camera preview ends before the session starts its own media
    const token = ++startToken;
    starting = true;
    startBtn.disabled = true; // stays off until the first question begins
    const outOfDate = () => token !== startToken; // the user left the Interview tab meanwhile
    try {
      options = readOptions();
      // Started from a Study Hub link with its pack ticked: this session is linked, and its selection is not saved as the usual one
      const linkedStart = Boolean(visit?.selectionPending && visit.setId && selectedSetIds().includes(visit.setId));
      saveSettings({
        ...feedbackToSettings(options.feedback),
        preset: options.preset,
        practiceOrder: options.order,
        practiceLevel: options.level,
        practiceDifficulty: options.difficulty,
        practiceCount: options.count,
        practiceEasyTimer: options.easyTimer,
        showModelAnswer: options.showAnswer,
        coachSpeak: options.coachSpeak,
        // (a temporary selection is never saved either: only the library's own sets are remembered)
        ...(linkedStart || selectedSetIds().includes(FOCUS_ID) ? {} : { practiceSets: savedSetIds(selectedSetIds()) }),
        selfView: options.selfView,
      });

      if (options.mode === 'coach' && !getApiKey()) {
        $('setup-status').textContent = 'Coach mode needs an API key. Add one in Settings.';
        return;
      }

      const questions = buildQuestionList(questionsFor(selectedSetIds()), options);
      if (getFocus()) getFocus().pending = false; // started: from now on setup shows the usual selection again
      if (!questions.length) {
        $('setup-status').textContent = 'No questions match these choices.';
        return;
      }

      // Pick the interviewer for this round (Automatic: the tough one for Hard, otherwise random)
      if (interviewers.length) {
        const entry = chooseInterviewer(options.difficulty);
        if (optInterviewer.value === 'auto') lastAutoFolder = entry ? entry.folder : '';
        await showInterviewer(entry);
        if (outOfDate()) return;
      }
      await pickVoice(); // choose the voice now, so the page can say which one it is
      if (outOfDate()) return;

      // Every wait is over and nobody left: only now does the session exist and the screen change
      session = createSession(questions);
      $('voice-note').textContent = describeVoice();
      sessionStartedAt = Date.now();
      sessionLink = linkedStart && visit.planId ? { planId: visit.planId, packKey: visit.pack.key } : null;
      if (linkedStart) visit.selectionPending = false; // the link's selection has been used; the next setup is the usual one
      answerVisible = options.showAnswer;
      recPanel.setMode(options.recording); // the setup choice (Off unless chosen for this session); it starts nothing
      initMethod();
      $('setup').hidden = true;
      $('interview').hidden = false;
      $('link-notice').hidden = true; // the link's banner is about setting up: it goes once the interview starts
      window.scrollTo(0, 0); // the setup screen may have been scrolled: begin at the top of the interview
      showAnswerArea();
      if (options.selfView) setSelfView(true);
      askQuestion('opening');
    } finally {
      if (!outOfDate()) {
        starting = false;
        refreshSetup(); // the button is on again only if the choices allow a session
      }
    }
  });

  /* ---------- Speaking ---------- */

  // Wait a moment, e.g. to let you settle before the first question.
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const START_DELAY_MS = 2000;

  // The interviewer says something; the avatar's mouth moves while it plays.
  async function say(text) {
    if (!text) return;
    const id = ++sayId;
    avatar.setState('talking');
    await speak(text, { rate: DIFFICULTY[options.difficulty].rate });
    if (id === sayId && avatar.getState() === 'talking') avatar.setState('idle');
  }

  // Stop any speech right now.
  function hush() {
    sayId++;
    stopSpeaking();
    if (avatar.getState() === 'talking') avatar.setState('idle');
  }

  /* ---------- Model answer panel ---------- */
  // Shows the reference answer from the user's own notes. Text only (textContent), never spoken,
  // and nothing is sent anywhere. It is only on screen while a question is open or being marked.
  // Tell the recorder which question is on screen, and whether recording is allowed right now
  // (only while the question is being answered). Anything else stops a recording in progress.
  function syncRecorder() {
    const q = session && session.current();
    const open = ['asking', 'ready', 'answering', 'finishing', 'review'].includes(phase);
    // Recording may be started while the question is ready, being answered, or in review (Record again)
    recPanel.setContext(q && open
      ? { token: questionToken, question: q.question, set: q.set, topic: q.topic, phase, canRecord: ['ready', 'answering', 'review'].includes(phase) }
      : null);
  }

  function refreshAnswerPanel() {
    syncRecorder();
    const q = session && session.current();
    const live = ['asking', 'ready', 'answering', 'finishing'].includes(phase); // the response box is on screen
    const reviewing = phase === 'review';
    // Roomy screens (the two-column layout) show the reference above the response, both at once. Narrow screens
    // use tabs, to save height. What counts as shown is what is really on screen, so it depends on which.
    // The reference appears only once the question has been asked, never while the interviewer is still asking it.
    const withReference = Boolean(q) && answerVisible && live && phase !== 'asking';
    const tabs = withReference && !roomy();
    const show = withReference && (roomy() || replyTab === 'reference');
    $('answer-area').hidden = reviewing;
    $('review').hidden = !reviewing;
    $('reply-tabs').hidden = !tabs;
    $('response-title').hidden = !(withReference && roomy()); // the stacked panels are each labelled
    $('model-answer').hidden = !show;
    $('response-panel').hidden = tabs && replyTab === 'reference';
    $('model-answer').setAttribute('role', tabs ? 'tabpanel' : 'region');
    $('model-answer').setAttribute('aria-labelledby', 'tab-reference');
    $('response-panel').setAttribute('role', tabs ? 'tabpanel' : 'group');
    $('response-panel').setAttribute('aria-labelledby', 'tab-response');
    for (const id of ['reference', 'response']) {
      const tab = $(`tab-${id}`);
      tab.setAttribute('aria-selected', String(replyTab === id));
      tab.tabIndex = replyTab === id ? 0 : -1;
    }
    if (show) {
      $('model-answer-text').textContent = q.answer?.trim() || 'No model answer saved for this question.';
      // "Viewed" means actually on screen: the Reference panel open, while the answer is still being given.
      // Having the reference available but never opened does not count; once seen, it stays recorded.
      // (The reference in the review, after the answer was handed in, never counts: see showReview.)
      if (phase === 'ready' || phase === 'answering') answerShownNow = true;
    }
    const toggle = $('answer-toggle');
    toggle.textContent = answerVisible ? 'Hide answer' : 'Show answer';
    toggle.setAttribute('aria-pressed', String(answerVisible));
    toggle.hidden = reviewing;
    toggle.disabled = !(phase === 'ready' || phase === 'answering');
  }

  $('answer-toggle').addEventListener('click', () => {
    if (phase !== 'asking' && phase !== 'ready' && phase !== 'answering') return;
    answerVisible = !answerVisible; // this session only: the saved setting is not touched
    if (answerVisible) replyTab = 'reference'; // switching it on shows it
    refreshAnswerPanel();
  });

  // The two tabs. Choosing one only changes what is shown: the draft stays in its box and focus is not moved
  // into it. Arrow keys, Home and End move between the tabs, as in any tab list.
  function chooseReplyTab(id, { focus = false } = {}) {
    replyTab = id;
    refreshAnswerPanel();
    if (focus) $(`tab-${id}`).focus();
  }
  $('tab-reference').addEventListener('click', () => chooseReplyTab('reference'));
  $('tab-response').addEventListener('click', () => chooseReplyTab('response'));
  $('reply-tabs').addEventListener('keydown', (event) => {
    const order = ['reference', 'response'];
    const at = order.indexOf(replyTab);
    const to = { ArrowRight: order[(at + 1) % 2], ArrowLeft: order[(at + 1) % 2], Home: 'reference', End: 'response' }[event.key];
    if (!to) return;
    event.preventDefault();
    chooseReplyTab(to, { focus: true });
  });

  // "Your response" shows how many words there are, so progress is visible while the reference is open
  function updateReplyCount() {
    const words = answerBox.value.trim() ? answerBox.value.trim().split(/\s+/).length : 0;
    $('reply-count').textContent = words ? ` · ${words} word${words === 1 ? '' : 's'}` : '';
  }
  answerBox.addEventListener('input', updateReplyCount);
  roomyQuery.addEventListener?.('change', refreshAnswerPanel); // the window was resized across the breakpoint

  /* ---------- Respond by: Speak or Type ---------- */
  // Speak is the default where the browser can recognise speech, otherwise Type. The response box is always
  // there: spoken words land in it, and typing in it always works. The choice is remembered.
  let method = 'type';
  function setMethod(next) {
    method = next === 'speak' && isRecognitionSupported() ? 'speak' : 'type';
    $('method-speak').checked = method === 'speak';
    $('method-type').checked = method === 'type';
  }
  function initMethod() {
    $('method-speak').disabled = !isRecognitionSupported();
    setMethod(loadSettings().answerMethod || 'speak');
  }
  document.querySelectorAll('input[name="answer-method"]').forEach((radio) => radio.addEventListener('change', () => {
    if (phase === 'finishing' || phase === 'review') return;
    setMethod(radio.value);
    saveSettings({ answerMethod: method });
    if (phase === 'answering') {
      if (method === 'speak') startListening(); else stopListening();
    }
    showSpeechState();
    setButtons();
  }));

  // The "Speech to text" line: its own status, separate from the "Recording" line in the recorder panel
  function showSpeechState() {
    if (listening) return;
    if (method === 'type') {
      status.textContent = isRecognitionSupported() ? 'Off. You are typing.' : 'Not supported in this browser, so you type your response.';
    } else if (phase === 'answering') {
      status.textContent = 'Not listening. Press Listen again to speak.';
    } else {
      status.textContent = 'Ready. It starts when you press Start answer.';
    }
  }

  /* ---------- Showing and hiding parts of the controls ---------- */
  function showAnswerArea() {
    $('answer-area').hidden = false;
    $('review').hidden = true;
    $('feedback').hidden = true;
    $('finished').hidden = true;
  }

  const HINTS = {
    asking: 'The interviewer is asking the question. Nothing is captured yet.',
    ready: 'Take a moment to think, or start typing. Press Start answer when you are ready.',
    answering: '',
    finishing: 'Handing in your response…',
    review: '',
  };

  function setButtons() {
    if (!options) return;
    const rules = DIFFICULTY[options.difficulty];
    const isLast = Boolean(session) && session.position() === session.total;
    const act = primaryAction({ phase, isLast, waitingForFeedback: feedbackBlocking });
    primaryBtn.textContent = act.label;
    primaryBtn.disabled = act.disabled || endRequested;
    primaryBtn.dataset.kind = act.kind;
    // On the last review the main button already says Finish session. While Coach is still deciding, Finish session
    // is disabled, so End session stays: it is then the only way out.
    $('end-btn').hidden = phase === 'review' && isLast && !feedbackBlocking;
    $('primary-hint').textContent = $('primary-hint').dataset.lead || HINTS[phase] || '';
    answerAgainBtn.hidden = phase !== 'review'; // the same question again, as a new try: only once this try is reviewed
    answerAgainBtn.disabled = feedbackBlocking || endRequested;
    repeatBtn.hidden = !rules.allowRepeat || phase === 'review'; // nothing to repeat or skip once it is handed in
    repeatBtn.disabled = !canRepeat(phase, rules.allowRepeat);
    skipBtn.hidden = !rules.allowSkip || phase === 'review';
    skipBtn.disabled = !canSkip(phase, rules.allowSkip);
    micBtn.hidden = !(phase === 'answering' && method === 'speak' && isRecognitionSupported());
    micBtn.textContent = listening ? '⏹ Stop listening' : '🎤 Listen again';
    answerBox.readOnly = phase === 'finishing';
    document.querySelectorAll('input[name="answer-method"]').forEach((radio) => {
      radio.disabled = phase === 'finishing' || phase === 'review' || (radio.value === 'speak' && !isRecognitionSupported());
    });
    // A new question is ready: keyboard users land on Start answer (only if focus was on the buttons or nowhere)
    if (phase === 'ready' && (document.activeElement === document.body || document.activeElement === primaryBtn)) {
      primaryBtn.focus({ preventScroll: true });
    }
  }

  /* ---------- The clocks ---------- */
  // Four different times are kept apart:
  //   preparation  from the question being spoken until Start answer ("Preparing")
  //   answering    from Start answer until Finish answer ("Answering")
  //   hard limit   the interview countdown for this difficulty, from the question being spoken (never paused or reset)
  //   target       the optional recording cue, shown by the recorder panel (it never stops anything)
  const seconds = (from, to = Date.now()) => (from ? Math.max(0, Math.round((to - from) / 1000)) : 0);
  function updateClocks() {
    const el = $('phase-clock');
    if (phase === 'ready') { el.hidden = false; el.textContent = `Preparing ${formatTime(seconds(askedAt))}`; }
    else if (phase === 'answering') { el.hidden = false; el.textContent = `Answering ${formatTime(seconds(answerStartedAt))}`; }
    else el.hidden = true;
  }
  function startClock() { stopClock(); updateClocks(); clockTimer = setInterval(updateClocks, 500); }
  function stopClock() { clearInterval(clockTimer); clockTimer = null; $('phase-clock').hidden = true; }

  /* ---------- The interview loop ---------- */
  // Each question: asking -> ready -> answering -> finishing -> review -> (Next) asking...
  // Every step that can arrive twice (a double click, a timeout and a click together) is checked against the
  // phase first, so it happens once.

  // kind: 'opening', 'next', 'again' (the same question once more), or 'none' (no lead-in phrase)
  async function askQuestion(kind) {
    const run = ++runId;
    const q = session.current();
    phase = 'asking';
    questionToken++;
    showAnswerArea();
    answerShownNow = false;
    submittedThisQuestion = false;
    feedbackBlocking = false;
    askedAt = 0;
    answerStartedAt = 0;
    stopClock();
    refreshAnswerPanel(); // (the open tab is kept from question to question on narrow screens: a typist stays on the response)
    $('progress').textContent = `Question ${session.position()} of ${session.total}` + (session.attempt() > 1 ? ` · try ${session.attempt()}` : '');
    answerBox.value = '';
    updateReplyCount();
    voice = { chunks: [], live: '', ms: 0, since: 0 }; // what the speech recogniser heard for this answer
    status.textContent = '';
    showSpeechState();
    timerEl.hidden = true;
    $('primary-hint').dataset.lead = '';
    setButtons();

    // A short breather after pressing Start, before the interviewer speaks
    if (kind === 'opening') {
      $('primary-hint').dataset.lead = 'Get ready…';
      setButtons();
      await pause(START_DELAY_MS);
      if (run !== runId) return; // you ended the session during the pause
      $('primary-hint').dataset.lead = '';
      setButtons();
    }

    const lead = kind === 'none' ? '' : pickPhrase(options.difficulty, kind);
    $('interviewer-line').textContent = lead;
    $('question-text').textContent = q.question;
    await say(`${lead} ${q.question}`);
    if (run !== runId || phase !== 'asking') return; // you skipped or ended while the question was being read

    phase = nextPhase(phase, 'spoken'); // ready
    askedAt = Date.now(); // the hard countdown and the preparation time both start here
    refreshAnswerPanel();
    startTimer(run);
    startClock();
    showSpeechState();
    setButtons();
  }

  function startTimer(run) {
    const secs = timerSecondsFor(options.difficulty, options.easyTimer);
    if (!secs) return;
    timerEl.hidden = false;
    timer = createTimer(secs, {
      onTick: (left) => {
        timerEl.textContent = `⏱ ${formatTime(left)}`;
        timerEl.classList.toggle('low', left <= 15);
      },
      onDone: () => { if (run === runId && (phase === 'ready' || phase === 'answering')) finishAnswer('timeup'); },
    });
    timer.start();
  }

  function stopTimer() {
    timer?.stop();
    timer = null;
    timerEl.hidden = true;
    stopClock();
  }

  // Start answer: from now the chosen response method and the chosen recording are on. The hard countdown is
  // not touched. Neither the microphone permission nor the speech recogniser is waited for: the answer
  // (and typing) goes ahead, and each of the two says for itself how it is doing.
  function startAnswer({ withoutRecording = false } = {}) {
    if (phase !== 'ready' || endRequested || finalising) return;
    hush(); // the interviewer stops speaking first: the microphone must never hear them
    const began = recPanel.beginForAnswer({ withoutRecording });
    if (began.state === 'blocked') { setButtons(); return; } // an earlier recording is waiting: the panel explains
    phase = nextPhase(phase, 'start'); // answering
    answerStartedAt = Date.now();
    refreshAnswerPanel();
    updateClocks();
    if (method === 'speak') startListening();
    else { showSpeechState(); answerBox.focus({ preventScroll: true }); }
    setButtons();
  }
  recPanel.onContinueWithout(() => startAnswer({ withoutRecording: true }));

  // The answer is over. reason: 'finish' (the button), 'skip' or 'timeup' (the hard limit).
  async function finishAnswer(reason) {
    const event = reason === 'finish' ? 'finish' : reason === 'skip' ? 'skip' : 'timeup';
    if (!phaseAllows(phase, event) || endRequested) return; // already finishing, or not at a point where it can
    const run = ++runId;
    const q = session.current();
    const wasAnswering = phase === 'answering';
    phase = nextPhase(phase, event); // finishing: blocks double clicks while we wait for the last words and the recording
    $('primary-hint').dataset.lead = '';
    setButtons();
    refreshAnswerPanel();

    // While the answer is being handed in, ending the session waits for it (see endSession), so it
    // becomes a result exactly once, with the outcome it was given, however the session ends.
    let handedIn;
    const submission = { promise: new Promise((resolve) => { handedIn = resolve; }) };
    finalising = submission;
    let record;
    let rec = { mode: 'off', recorded: false, failure: '' };
    try {
      stopTimer();
      hush();
      await stopListening(); // waits (briefly) for the last words, so nothing is cut off
      rec = await recPanel.finishForAnswer(); // waits (a bounded time) for the recording to be complete
      if (run !== runId) return;

      const now = Date.now();
      const totalSec = askedAt ? seconds(askedAt, now) : 0;
      record = {
        question: q.question,
        topic: q.topic,
        level: q.level,
        set: q.set,
        answer: answerBox.value.trim(), // the text as it is now: a snapshot, tied to this question
        skipped: reason === 'skip',
        timedOut: reason === 'timeup',
        mark: null,
        seconds: totalSec,
        prepSeconds: answerStartedAt ? seconds(askedAt, answerStartedAt) : totalSec,
        answerSeconds: answerStartedAt ? seconds(answerStartedAt, now) : 0,
        answerShown: answerShownNow, // the reference was on screen while this question was open
        attempt: session.attempt(), // Answer again: which try at this question
      };
      // Delivery numbers come from the text and the timings only. No audio is kept.
      record.delivery = reason === 'skip' ? null : analyzeAnswer({
        answer: record.answer,
        spokenText: voice.chunks.join(' '),
        spokenSeconds: voice.ms / 1000,
        seconds: record.seconds,
        timerSeconds: timerSecondsFor(options.difficulty, options.easyTimer),
      });
      session.record(record);
      submittedThisQuestion = true;
    } finally {
      if (finalising === submission) finalising = null;
      handedIn();
    }
    // The session was ended while this was being handed in: the answer is kept as it is (no review, no
    // Coach request, no next question), and ending carries on.
    if (endRequested) return;

    // Skip hands in nothing to review: it moves straight on
    if (reason === 'skip') { goNext('next'); return; }
    showReview(record, q, rec, reason);
  }

  /* ---------- Review ---------- */
  // After the answer is handed in: what was handed in, the recording, the reference, marking or feedback.
  // Nothing here moves on by itself: Next question (or Finish session) is the only way forward.
  let reviewCtx = null; // { record, q } for the question in review
  let feedbackBlocking = false; // Coach feedback is loading, or failed and needs a choice: Next waits

  const OUTCOME_TITLES = {
    answered: 'Response handed in',
    'no-response': 'No response',
    'timed-out': 'Time ran out: your response was handed in',
    'timed-out-no-response': 'Time ran out: no response',
  };

  function describeRecording(rec) {
    if (rec.recorded) return `${rec.mode === 'video' ? 'Video' : 'Audio'} captured. It is waiting below, not saved yet.`;
    if (rec.mode === 'off') return 'Off for this answer.';
    return `Nothing was recorded. ${rec.failure || ''} Your response is not affected.`.trim();
  }

  function renderReviewResponse() {
    const { record } = reviewCtx;
    const o = outcomeOf(record);
    $('review-title').textContent = OUTCOME_TITLES[o.key] || 'Response handed in';
    $('review-response').textContent = record.answer || '(no text: a recording alone has no words to show)';
    $('review-response').classList.toggle('empty', !record.answer);
    $('review-note').textContent = record.timedOut
      ? 'The time limit was reached, so what you had was handed in. Nothing moves on until you press the button below.'
      : '';
  }

  function showReview(record, q, rec, reason) {
    reviewCtx = { record, q };
    phase = nextPhase(phase, 'handed'); // review
    renderReviewResponse();
    $('review-recording').textContent = describeRecording(rec);
    // The reference shown here is for comparing afterwards. It does not count as "assisted": answerShownNow
    // is only ever set while the answer is still being given.
    $('reference').textContent = q.answer?.trim() || 'No reference answer is saved for this question.';
    const canMark = options.mode === 'practice' && options.selfMark && Boolean(q.answer?.trim());
    $('mark-row').hidden = !canMark;
    document.querySelectorAll('#review [data-mark]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    $('feedback').hidden = true;
    feedbackBlocking = false;
    refreshAnswerPanel();
    setButtons();
    $('review-title').focus(); // the answer view has gone, so focus goes to the review
    if (reason === 'timeup') say(pickPhrase(options.difficulty, 'timeUp')).catch(() => {});
    if (options.mode === 'coach') {
      if (record.answer) coachMark(record, q);
      else showEmptyFeedback();
    }
  }

  // Self-marking: choosing a mark records it and nothing else. Moving on is the Next button.
  document.querySelectorAll('#review [data-mark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (phase !== 'review' || !reviewCtx) return;
      reviewCtx.record.mark = btn.dataset.mark;
      document.querySelectorAll('#review [data-mark]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  /* ---------- Coach mode: AI marking (in the review) ---------- */
  let marking = null; // { record, q } for the answer being marked, so "Try again" can repeat it

  // Show one of the views in the feedback panel: loading, error, empty (no text) or result.
  function setFeedbackView(view) {
    $('feedback').hidden = false;
    $('fb-loading').hidden = view !== 'loading';
    $('fb-error').hidden = view !== 'error';
    $('fb-empty').hidden = view !== 'empty';
    $('fb-result').hidden = view !== 'result';
    if (view !== 'empty') $('fb-edit').hidden = true;
  }

  const bulletList = (items) => items.length ? items : ['(nothing noted)'];
  function fillList(id, items) {
    $(id).replaceChildren(...bulletList(items).map((text) => {
      const li = document.createElement('li');
      li.textContent = text; // textContent: Claude's text can't inject HTML
      return li;
    }));
  }

  function showFeedback(record) {
    $('fb-score').textContent = record.score;
    $('fb-note').textContent = record.noReference ? 'No reference answer is saved for this question, so it was judged on general merit.' : '';
    fillList('fb-covered', record.covered);
    fillList('fb-missed', record.missed);
    $('fb-tip').textContent = record.tip;
    setFeedbackView('result');
  }

  // No text: nothing is sent and nothing is scored. A recording is never sent to the AI.
  function showEmptyFeedback() {
    feedbackBlocking = false;
    setFeedbackView('empty');
    setButtons();
  }

  async function coachMark(record, q) {
    const run = runId;
    marking = { record, q };
    feedbackBlocking = true;
    setFeedbackView('loading');
    setButtons();

    let claude = null;
    try {
      claude = await import('./claude.js'); // loaded only in Coach mode
      const result = await claude.evaluateAnswer({
        question: q.question,
        reference: q.answer,
        answer: record.answer,
        difficulty: options.difficulty,
      });
      if (run !== runId || phase !== 'review') return; // the session ended, or the question moved on, while it was marking
      Object.assign(record, result, { noReference: !q.answer?.trim() });
      feedbackBlocking = false;
      showFeedback(record);
      setButtons();
      if (options.coachSpeak && record.spoken) say(record.spoken).catch(() => {});
    } catch (err) {
      if (run !== runId || phase !== 'review') return;
      $('fb-error-text').textContent = claude && err instanceof claude.ClaudeError
        ? err.message
        : 'Something went wrong while marking. You can try again or skip the feedback.';
      setFeedbackView('error'); // Next waits for a choice: Try again or Skip feedback
      setButtons();
    }
  }

  // Try again re-marks the same result: it never adds another one
  $('fb-retry').addEventListener('click', () => { if (phase === 'review' && marking && !$('fb-error').hidden) coachMark(marking.record, marking.q); });
  $('fb-skip').addEventListener('click', () => {
    if (phase !== 'review' || !marking) return;
    marking.record.feedbackSkipped = true; // stays in the list, without a score
    hush();
    feedbackBlocking = false;
    $('feedback').hidden = true;
    setButtons();
    $('primary-btn').focus({ preventScroll: true });
  });
  $('fb-continue').addEventListener('click', () => {
    if (phase !== 'review') return;
    $('feedback').hidden = true;
    $('primary-btn').focus({ preventScroll: true });
  });
  $('fb-type').addEventListener('click', () => {
    $('fb-edit').hidden = false;
    $('fb-text').value = reviewCtx ? reviewCtx.record.answer : '';
    $('fb-text').focus();
  });
  $('fb-submit').addEventListener('click', () => {
    if (phase !== 'review' || !reviewCtx || feedbackBlocking) return;
    const text = $('fb-text').value.trim();
    if (!text) { $('fb-text').focus(); return; }
    const { record, q } = reviewCtx;
    record.answer = text; // the same result, now with words: it is not a new one
    record.delivery = analyzeAnswer({
      answer: text, spokenText: voice.chunks.join(' '), spokenSeconds: voice.ms / 1000,
      seconds: record.seconds, timerSeconds: timerSecondsFor(options.difficulty, options.easyTimer),
    });
    renderReviewResponse();
    coachMark(record, q);
  });

  // Next question (or Finish session after the last). Only from review, and not while Coach is still deciding.
  function nextQuestion() {
    if (phase !== 'review' || feedbackBlocking || endRequested) return;
    hush();
    goNext('next');
  }

  // Answer again: the same question from the start, as a new try (its own result). Only from review, and not while
  // Coach is still deciding, like Next. A recording still waiting to be saved follows the usual one-pending rule.
  function answerAgain() {
    if (!phaseAllows(phase, 'again') || feedbackBlocking || endRequested) return;
    hush();
    session.again();
    askQuestion('again');
  }
  answerAgainBtn.addEventListener('click', answerAgain);

  // Ask the next question, or finish if that was the last one.
  function goNext(kind) {
    if (session.advance()) askQuestion(kind);
    else finishSession(true);
  }

  primaryBtn.addEventListener('click', () => {
    if (phase === 'ready') startAnswer();
    else if (phase === 'answering') finishAnswer('finish');
    else if (phase === 'review') nextQuestion();
  });
  skipBtn.addEventListener('click', () => finishAnswer('skip'));
  $('end-btn').addEventListener('click', () => finishSession(false));

  // Repeat: only before the answer starts. Nothing is being captured then, so the interviewer's voice can never
  // end up in the response, and no clock is restarted (the hard countdown and the preparation time carry on).
  repeatBtn.addEventListener('click', async () => {
    if (!canRepeat(phase, DIFFICULTY[options.difficulty].allowRepeat)) return;
    const run = runId;
    $('interviewer-line').textContent = pickPhrase(options.difficulty, 'repeat');
    await say(`${$('interviewer-line').textContent} ${session.current().question}`);
  });

  /* ---------- End of session ---------- */

  // Build the session record and save it to History (if at least one question was answered).
  function recordSession(completed) {
    const record = buildSessionRecord({
      options,
      results: session.results,
      total: session.total,
      startedAt: sessionStartedAt,
      completed,
    });
    if (!record.results.length) return { record, note: 'Nothing was saved to History, because no question was answered.' };
    const saved = saveSession(record);
    return { record, note: saved ? 'Saved to History.' : 'Could not save to History. Your browser may be blocking storage, or it may be full.' };
  }

  // End the session. Every way of ending (End session, Coach's End, leaving the tab, the last
  // question) comes through here, and it only ever runs once.
  function finishSession(completed) {
    if (ending) return ending; // a second click, or a second reason to end: the first one is already doing it
    if (phase === 'finished' || phase === 'setup') return Promise.resolve();
    endRequested = true;
    ending = endSession(completed).finally(() => {
      ending = null;
      endRequested = false;
    });
    return ending;
  }

  async function endSession(completed) {
    // An answer already being handed in (Next, Skip or time up) is finished first, once, with its
    // own outcome. It does not go on to mark, ask Coach or ask the next question: see finishAnswer.
    if (finalising) await finalising.promise;

    const before = phase; // where the interview was when the ending began
    phase = 'ending'; // blocks Start/Finish, Next, Skip, Repeat and the microphone while the last words arrive
    setButtons();
    runId++; // anything still waiting (the question being read, Coach marking) now gives up
    stopTimer();
    hush();
    await stopListening(); // the last spoken words land in the answer box before it is read
    if (before === 'ready' || before === 'answering') await recPanel.finishForAnswer(); // a recording in progress is stopped and kept (bounded wait)

    // An answer that was started but not handed in is kept, marked incomplete. It is never scored.
    // A recording with no words is not an answer, so it does not become a result.
    const words = completed ? null : unfinishedAnswer({ phase: before, text: answerBox.value, submitted: submittedThisQuestion });
    if (words) {
      const q = session.current();
      session.record({
        question: q.question, topic: q.topic, level: q.level, set: q.set,
        answer: words,
        incomplete: true,
        skipped: false, timedOut: false, mark: null,
        seconds: before === 'answering' || before === 'ready' ? seconds(askedAt) : 0,
        prepSeconds: before === 'ready' ? seconds(askedAt) : answerStartedAt ? seconds(askedAt, answerStartedAt) : 0,
        answerSeconds: before === 'answering' ? seconds(answerStartedAt) : 0,
        answerShown: answerShownNow,
        attempt: session.attempt(),
      });
    }

    setSelfView(false); // session over: switch the camera off
    phase = 'finished';
    refreshAnswerPanel(); // also tells the recorder: a recording in progress stops and stays pending, labelled with its question

    $('progress').textContent = '';
    $('question-text').textContent = '';
    $('interviewer-line').textContent = completed ? pickPhrase(options.difficulty, 'closing') : 'Session ended.';

    const { record, note } = recordSession(completed);
    renderSummary($('finished-body'), record, note);
    // The live interview gives way to a full-width summary. Focus goes to its heading, so a keyboard or
    // screen-reader user lands on it (ending is something the user did, not a background event).
    $('interview').hidden = true;
    $('finished-closing').textContent = $('interviewer-line').textContent;
    $('finished').hidden = false;
    // Configured origin + validated plan ID only, plus this session's counts so the plan can show it was practised
    returnUrl = sessionLink && studyHubReturnUrl(sessionLink.planId, sessionLink.packKey, practiceReport(record));
    $('back-to-plan').hidden = !returnUrl;
    $('back-to-plan').dataset.url = returnUrl || '';
    const heading = $('finished-body').querySelector('h2');
    if (heading) { heading.tabIndex = -1; heading.focus(); }

    if (completed) say($('interviewer-line').textContent).catch(() => {}); // the summary does not wait for the closing line
  }

  $('again-btn').addEventListener('click', () => { hush(); showSetup(); });
  // Back to the Study Hub plan this session came from. Leaving the page asks first if a recording is not saved or
  // downloaded (the existing beforeunload safeguard in recpanel.js), so a pending recording is never dropped silently.
  $('back-to-plan').addEventListener('click', () => {
    if (returnUrl) window.location.assign(returnUrl);
  });

  /* ---------- A link from Study Hub (pilot): ?pack=<key>&plan=<plan ID> ---------- */
  // The banner. Its buttons: start (the pack is in the library), add-and-start (it is not yet), add or update only.
  const notice = (text, { addButton = false, startButton = false, addStartButton = false } = {}) => {
    $('link-notice-text').textContent = text;
    $('link-add-pack').hidden = !addButton;
    $('link-start').hidden = !startButton;
    $('link-add-start').hidden = !addStartButton;
    $('link-notice').hidden = !text;
  };
  $('link-dismiss').addEventListener('click', () => notice(''));
  // Back to the Study Hub plan from the setup screen, without practising. It asks first. The address is the configured
  // origin plus the validated plan ID, never anything taken from the link. Leaving the page is a real navigation, so the
  // browser's own prompt still protects an unsaved recording.
  $('back-to-plan-setup').addEventListener('click', () => {
    const url = visit && studyHubPlanUrl(visit.planId);
    if (!url) return;
    if (!window.confirm('Go back to your Study Hub plan without practising?\n\nOK: go back to the plan.\nCancel: stay here.')) return;
    stopSetupDevices(); // a microphone test or camera preview ends before we leave
    window.location.assign(url);
  });

  // Say what the link asked for and, if its pack is not in the library (or has a newer version), offer the explicit one-click
  // add or update. Nothing is ever added or changed without that click.
  function renderLinkNotice() {
    if (!visit) return;
    const { pack, planProblem } = visit;
    const { state, set, plan } = packStatus(loadSets(), pack);
    const ready = state === 'ready' || state === 'update';
    visit.setId = ready ? set.id : '';
    const note = planProblem ? ' The plan in the link was not valid, so there will be no Back to study plan button.' : '';
    const button = $('link-add-pack');
    if (state === 'ready') {
      notice(`Opened from your Study Hub plan: "${pack.name}" is ticked for this visit. Start now with your usual settings, or change them below first.${note}`, { startButton: true });
    } else if (state === 'update') {
      const bits = [plan.add.length && `${plan.add.length} new question${plan.add.length === 1 ? '' : 's'}`, plan.refresh.length && `${plan.refresh.length} improved`].filter(Boolean).join(' and ');
      const kept = plan.keptEdited.length ? ` ${plan.keptEdited.length} you edited will stay exactly as you wrote ${plan.keptEdited.length === 1 ? 'it' : 'them'}.` : '';
      notice(`"${pack.name}" is ticked for this visit. A newer version of this pack is available (${bits}). Updating never overwrites your edits or brings back what you deleted.${kept}${note}`, { addButton: true, startButton: true });
      button.textContent = 'Update this question set';
    } else if (state === 'adoptable') {
      notice(`This link practises "${pack.name}". You already have a set with that name that is not linked to the pack yet: adding it links it and fills in any missing questions, and keeps everything you wrote.${note}`, { addButton: true, addStartButton: true });
      button.textContent = 'Add only';
    } else {
      notice(`This link practises "${pack.name}" (${pack.questions.length} questions, about ${pack.estimatedMinutes} minutes). It is added to your question library when you start, or with Add only if you want to change the settings below first.${note}`, { addButton: true, addStartButton: true });
      button.textContent = 'Add only';
    }
    $('setup-back').hidden = !studyHubPlanUrl(visit.planId); // a valid plan ID in the link: offer the way back
    renderSetChoices();
    refreshSetup();
  }

  // Add (or update) the linked pack. Returns true when it is in the library afterwards.
  function addLinkedPack() {
    const result = ensurePack(visit.pack.key, { update: true });
    if (result.status === 'failed') {
      notice('This could not be saved: this browser could not store the question set (storage may be blocked or full). Nothing was changed.', { addButton: true });
      return false;
    }
    renderLinkNotice();
    return true;
  }
  // Start with whatever the setup below says (the pack is ticked for this visit). Same checks as the Start button.
  function startLinked() {
    if ($('start-btn').disabled) { $('start-btn').scrollIntoView({ block: 'center' }); return; } // its hint says why
    $('start-btn').click();
  }
  const once = (id, fn) => $(id).addEventListener('click', () => {
    if (!visit || $(id).disabled) return;
    $(id).disabled = true; // a second click while this runs does nothing (and adding twice would not duplicate anyway)
    try { fn(); } finally { $(id).disabled = false; }
  });
  once('link-add-pack', addLinkedPack);
  once('link-add-start', () => { if (addLinkedPack()) startLinked(); });
  once('link-start', startLinked);

  // Read the address. An unknown pack changes nothing. A link that arrives during a session never touches it.
  function applyLink(search) {
    const link = parseLink(search);
    if (link.status === 'none') return;
    if (needsLeaveConfirmation(phase) || starting || ending) {
      notice('A link from Study Hub arrived while a practice session is running, so it was not applied and your session is untouched. Finish or end the session, then open the link again.');
      return;
    }
    if (link.status === 'unknown-pack') {
      visit = null;
      setLinkedPlan('');
      $('setup-back').hidden = true;
      notice(`This link asks for a question set called "${link.packKey}", which InterviewPal does not have, so nothing was changed. You can still practise your own sets.`);
      renderSetChoices();
      refreshSetup();
      return;
    }
    visit = { pack: link.pack, planId: link.planId, planProblem: link.planProblem, setId: '', selectionPending: true };
    setLinkedPlan(link.planId); // the Questions screen can now offer Back to study plan too
    renderLinkNotice();
  }
  window.addEventListener('popstate', () => applyLink(window.location.search));
  // "Practise weak questions" (History tab) chose a temporary selection: show it, ticked, on the setup screen
  onFocusChange(() => { if (phase === 'setup') { renderSetChoices(); refreshSetup(); } });

  /* ---------- Voice answers ---------- */
  const recognizer = createRecognizer({
    onText: (finalText, interim) => {
      voice.live = joinText(finalText, interim);
      if (typedWhileListening) return; // you typed: the box is yours now, so a late transcript never overwrites it
      // The live transcript goes straight into the box, so you can correct it
      answerBox.value = joinText(textBefore, finalText, interim);
      updateReplyCount();
    },
    onEnd: () => {
      if (voice.since) { // keep what was heard, and how long the microphone was on
        voice.ms += Date.now() - voice.since;
        voice.chunks.push(voice.live);
      }
      voice.since = 0;
      voice.live = '';
      listening = false;
      if (avatar.getState() === 'listening') avatar.setState('idle');
      if (phase === 'answering' && !typedWhileListening && !speechProblem) { status.textContent = 'Stopped listening. Press Listen again to speak, or type.'; }
      setButtons();
    },
    onError: (message) => { speechProblem = true; status.textContent = `${message} You can type your response instead.`; },
    onNote: (message) => { status.textContent = message; },
  });

  function startListening() {
    if (phase !== 'answering') return;
    hush(); // the mic should not hear the interviewer
    textBefore = answerBox.value;
    typedWhileListening = false;
    speechProblem = false;
    voice.since = Date.now();
    voice.live = '';
    listening = true;
    status.textContent = 'Listening… speak your response.';
    avatar.setState('listening');
    // With the on-device recogniser, tell it which words to expect (from this question and its answer)
    const q = session.current();
    const phrases = onDeviceReady ? keyTerms(joinText(q.topic, q.question, q.answer)) : [];
    recognizer.start({ onDevice: onDeviceReady, phrases, deviceId: optMic.value });
    setButtons();
  }

  // Stop listening. The promise resolves once the last words have arrived.
  function stopListening() {
    return listening ? recognizer.stop() : Promise.resolve();
  }

  /* ---------- Microphone choice ---------- */
  // List the computer's microphones. The names only appear once the browser has been allowed to use one.
  async function refreshMicList() {
    if (!navigator.mediaDevices?.enumerateDevices) { $('mic-row').hidden = true; return; }
    const devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
    const systemDefault = devices.find((d) => d.deviceId === 'default');
    const real = devices.filter((d) => d.deviceId !== 'default' && d.deviceId !== 'communications');
    optMic.replaceChildren(
      new Option(systemDefault?.label ? `Browser default (${systemDefault.label.replace(/^Default - /, '')})` : 'Browser default', ''),
      ...real.map((d, i) => new Option(d.label || `Microphone ${i + 1}`, d.deviceId)),
    );
    const saved = loadSettings().micDeviceId;
    optMic.value = real.some((d) => d.deviceId === saved) ? saved : '';
  }
  optMic.addEventListener('change', () => { saveSettings({ micDeviceId: optMic.value }); setupMic.cancel(); }); // a test of the old microphone is no longer the right test
  navigator.mediaDevices?.addEventListener?.('devicechange', refreshMicList); // a headset was connected or removed

  /* ---------- On-device recognition (optional, experimental) ---------- */
  async function checkOnDevice() {
    const note = $('ondevice-status');
    if (!optOnDevice.checked) {
      onDeviceReady = false;
      note.textContent = '';
      return;
    }
    note.textContent = 'Checking on-device recognition… (a one-time download may take a minute)';
    const result = await prepareOnDevice(getRecognitionLang());
    onDeviceReady = result.ok;
    note.textContent = result.message;
    if (!result.ok) {
      optOnDevice.checked = false; // keep it off, so the standard recogniser is used
      saveSettings({ onDeviceSpeech: false });
    }
  }
  optOnDevice.checked = settings.onDeviceSpeech;
  $('ondevice-row').hidden = !isRecognitionSupported();
  optOnDevice.addEventListener('change', () => {
    saveSettings({ onDeviceSpeech: optOnDevice.checked });
    checkOnDevice();
  });
  if (optOnDevice.checked) checkOnDevice();

  if (recognizer) {
    micBtn.addEventListener('click', () => (listening ? stopListening() : startListening()));
    // Typing while listening stops the mic, so the transcript can't overwrite your edits
    answerBox.addEventListener('input', () => {
      if (!listening) return;
      typedWhileListening = true; // from here on the transcript cannot touch what is in the box
      status.textContent = 'You typed, so listening stopped. Press Listen again to speak.';
      stopListening();
    });
  }

  initMethod();
  showSetup();
  applyLink(window.location.search); // opened from a Study Hub link? (an ordinary visit has none)

  return {
    refreshSetup,
    // Called BEFORE switching tabs. Returns true if it is fine to leave. During a session the user is asked:
    // OK ends it and leaves, Cancel stays and changes nothing (the answer, the timer and any recording go on).
    async requestLeave() {
      if (ending) { await ending; return true; } // already ending (End was pressed): just wait for it
      if (starting) { cancelStartup(); return true; } // nothing answered yet: quietly cancel the start
      if (!needsLeaveConfirmation(phase)) return true; // setup screen, or the summary: nothing to lose
      const leave = window.confirm(
        'Leave the interview?\n\n'
        + 'OK: end this session and leave. Your answers so far are saved to History, and an answer you have started is kept as incomplete.\n'
        + 'Cancel: stay and carry on with the interview.',
      );
      if (!leave) return false;
      await finishSession(false);
      return true;
    },
    // Called when the Interview tab is left (after requestLeave): any session has ended; go back to setup.
    async leave() {
      cancelStartup();
      if (needsLeaveConfirmation(phase)) await finishSession(false); // safety net: should already have ended
      showSetup();
    },
  };
}
