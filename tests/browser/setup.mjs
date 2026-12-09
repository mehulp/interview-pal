// The setup screen (UX redesign Step 5, simplified): two sections and More options, presets that are only applied when chosen,
// feedback mapped to Practice/Coach, counts and notes, the start summary, the Microphone choice, no camera on setup
// (self-view off at every start), Speak/Type and Recording chosen only in the interview, the reference default from the
// presets, and the right configuration reaching the interview.
// Devices are SIMULATED (fake microphone and camera, stand-in speech recogniser): see README.md.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, newPage, ready, startAnswer, finish, next, vis, text, stats, overflow, AUDIT, check, done, setShowAnswer } from './lib.mjs';

const OUT = process.env.SHOTS_DIR || mkdtempSync(join(tmpdir(), 'interviewpal-setup-'));
mkdirSync(OUT, { recursive: true });
const shot = async (p, name, opts = {}) => writeFileSync(join(OUT, `${name}.png`), await p.screenshot(opts));
const b = await launch();

const KEEP_MORE_CLOSED = () => { window.__keepMoreClosed = true; };
const COACH_KEY = () => localStorage.setItem('interviewpal.apiKey', 'sk-ant-test-not-real');
const SPEECH = () => {
  class FakeRec { constructor() { this.continuous = true; } start() { window.__listens = (window.__listens || 0) + 1; } stop() { setTimeout(() => this.onend?.(), 10); } abort() { setTimeout(() => this.onend?.(), 10); } }
  window.SpeechRecognition = window.webkitSpeechRecognition = FakeRec;
};
// Count anything that records or transcribes
const SPY = () => {
  window.__recorders = 0; window.__listens = 0;
  const Real = window.MediaRecorder;
  if (Real) window.MediaRecorder = class extends Real { constructor(...a) { super(...a); window.__recorders++; } };
};
const settings = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('interviewpal.settings') || 'null'));
const live = async (p) => (await stats(p)).live;
const tab = (p, n) => p.click(`.tabs button[data-screen="${n}"]`);
const value = (p, sel) => p.inputValue(sel);
const savedShow = async (p) => (await settings(p))?.showModelAnswer; // the reference default (set only by the presets)

const set = (id, name, qs) => ({ id, name, questions: qs.map(([question, level, answer], i) => ({ id: `${id}${i}`, question, level, answer: answer ?? `Answer to ${question}`, topic: 'T' })) });
async function seedSets(p, sets) {
  await p.evaluate((s) => localStorage.setItem('interviewpal.sets', JSON.stringify({ sets: s })), sets);
  await p.reload();
}
const tickOnly = (p, ...names) => p.evaluate((n) => document.querySelectorAll('#set-choices input').forEach((i) => { i.checked = n.some((x) => i.parentElement.textContent.includes(x)); i.dispatchEvent(new Event('change', { bubbles: true })); }), names);
const SETS = [
  set('a', 'Alpha', [['What is one?', 'easy'], ['What is two?', ''], ['What is three?', 'hard'], ['What is four?', 'easy']]),
  set('b', 'Beta', [['What is one?', 'easy'], ['What is five?', 'hard']]), // "What is one?" repeats a question in Alpha
];

/* ===== 1. A new installation starts on Guided rehearsal; More options is tucked away ===== */
{
  const p = await newPage(b, { init: [KEEP_MORE_CLOSED] });
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  check('two numbered sections are on one screen (no wizard), with no Response and devices section left', (await p.locator('#setup .setup-section').count()) === 2 && (await p.locator('#sec-devices').count()) === 0 && !(await text(p, '#setup')).includes('Response and devices') && (await vis(p, '#start-btn')));
  check('a new installation starts on Guided rehearsal', await p.locator('#preset-guided').isChecked() && !(await p.locator('#preset-mock').isChecked()));
  check('Guided defaults: reference shown (saved), Relaxed, Self-review', (await savedShow(p)) === true && (await value(p, '#opt-difficulty')) === 'easy' && (await p.locator('#fbk-self').isChecked()));
  check('the summary names the questions, preset and method (not recording), and a second line has the time limit and feedback', (await text(p, '#start-summary-1')).includes('Guided rehearsal') && (await text(p, '#start-summary-1')).endsWith('· Type') && !(await text(p, '#start-summary-1')).includes('Recording') && (await text(p, '#start-summary-2')).includes('Time limit: none') && (await text(p, '#start-summary-2')).includes('Feedback: Self-review'), await text(p, '#start-summary-1'));
  check('More options is closed; pressure, accents and experimental recogniser are inside it', !(await p.evaluate(() => document.getElementById('more-options').open)) && !(await vis(p, '#opt-difficulty')) && !(await vis(p, '#opt-ondevice')) && !(await vis(p, '#voice-lang')));
  check('essentials stay visible: sets, count, order, complexity, presets, feedback', (await Promise.all(['#set-choices', '#opt-count', '#opt-order', '#opt-level', '#preset-guided', '#fbk-self'].map((s) => vis(p, s)))).every(Boolean));
  check('setup has no Speak/Type, Recording or Show reference controls, and says where they are', (await p.locator('#setup-method-seg, #setup-rec-seg, #opt-show-answer, input[name="setup-method"], input[name="setup-rec"]').count()) === 0 && (await text(p, '#setup')).includes('on the interview screen'));
  check('the speech privacy note appears once on setup (in More options)', (await p.evaluate(() => (document.getElementById('setup').textContent.match(/speech to Google|speech is sent to Google/g) || []).length)) === 1 && await p.evaluate(() => document.getElementById('more-options').textContent.includes('sends your speech to Google')));
  check('the Microphone choice is inside More options', await p.evaluate(() => !!document.querySelector('#more-options #opt-mic')) && !(await vis(p, '#opt-mic')));
  check('"Question level" is now "Question complexity", with the same values', (await text(p, '#setup')).includes('Question complexity') && !(await text(p, '#setup')).includes('Question level') && (await p.locator('#opt-level option').evaluateAll((o) => o.map((x) => x.value).join())) === 'all,easy,hard');
  await shot(p, 'setup-new-user-desktop', { fullPage: true });
  await p.focus('#more-options > summary'); await p.keyboard.press('Enter');
  check('More options opens from the keyboard', await p.evaluate(() => document.getElementById('more-options').open) && (await vis(p, '#opt-difficulty')));
  check('"Difficulty" is "Interview pressure": Relaxed / Standard / Challenging over easy / medium / hard', (await p.locator('#opt-difficulty option').evaluateAll((o) => o.map((x) => `${x.value}=${x.textContent}`).join())) === 'easy=Relaxed,medium=Standard,hard=Challenging');
  check('the pressure explanation states the real rules', (await text(p, '#difficulty-note')).includes('No time limit') && (await text(p, '#difficulty-note')).includes('Repeat is allowed'), await text(p, '#difficulty-note'));
  check('no page errors', p.errors.length === 0, p.errors.join());
  await p.context().close();
}

/* ===== 2. A returning user's saved choices are never overwritten on load ===== */
{
  const p = await newPage(b);
  await p.evaluate(() => localStorage.setItem('interviewpal.settings', JSON.stringify({ practiceDifficulty: 'hard', showModelAnswer: false, mode: 'practice', practiceSelfMark: false, practiceCount: 7, practiceOrder: 'random', theme: 'teal' })));
  const before = await settings(p);
  await p.reload();
  const after = await settings(p);
  check('nothing was written on load (the saved settings are exactly as they were)', JSON.stringify(before) === JSON.stringify(after), JSON.stringify(after));
  check('no preset is selected, and the screen says these are your own settings', !(await p.locator('#preset-guided').isChecked()) && !(await p.locator('#preset-mock').isChecked()) && (await text(p, '#preset-status')).includes('Your own settings'));
  check('the saved choices are shown: Challenging, reference off, No feedback, 7 questions, random', (await value(p, '#opt-difficulty')) === 'hard' && (await savedShow(p)) === false && (await p.locator('#fbk-none').isChecked()) && (await value(p, '#opt-count')) === '7' && (await value(p, '#opt-order')) === 'random');
  check('the saved theme is still applied', (await p.getAttribute('html', 'data-theme')) === 'teal');
  await p.context().close();
}

/* ===== 3. Presets: applied only when chosen; Customised; no reapplying on unrelated changes ===== */
{
  const p = await newPage(b);
  await seedSets(p, SETS);
  await tickOnly(p, 'Alpha'); await p.fill('#opt-count', '3'); await p.selectOption('#opt-order', 'random');
  await p.click('#preset-mock');
  check('choosing Mock applies its defaults: Standard, reference hidden, Self-review', (await value(p, '#opt-difficulty')) === 'medium' && (await savedShow(p)) === false && (await p.locator('#fbk-self').isChecked()));
  check('and leaves everything else alone: sets, count and order', (await value(p, '#opt-count')) === '3' && (await value(p, '#opt-order')) === 'random' && (await p.locator('#set-choices input:checked').count()) === 1);
  let s = await settings(p);
  check('the preset and its settings were saved (merged): preset, pressure, reference, feedback', s.preset === 'mock' && s.practiceDifficulty === 'medium' && s.showModelAnswer === false && s.mode === 'practice' && s.practiceSelfMark === true, JSON.stringify(s));
  check('Mock is shown as selected, not customised', (await text(p, '#preset-status')).includes('Mock interview selected'));
  await setShowAnswer(p, true); await tab(p, 'history'); await tab(p, 'practice');
  check('a different saved reference choice does not count as customised (only the preset sets it)', (await text(p, '#preset-status')).includes('Mock interview selected'), await text(p, '#preset-status'));
  await setShowAnswer(p, false);
  await p.check('#fbk-none');
  check('changing feedback shows Customised', (await text(p, '#preset-status')).includes('customised') && (await text(p, '#start-summary-1')).includes('Mock interview (customised)'), await text(p, '#preset-status'));
  check('and nothing else moved: still Standard, reference hidden', (await value(p, '#opt-difficulty')) === 'medium' && (await savedShow(p)) === false);
  // unrelated changes and refreshes must not reapply the preset
  await p.selectOption('#opt-difficulty', 'hard');
  await tickOnly(p, 'Alpha', 'Beta'); await p.fill('#opt-count', '2'); await p.check('#fbk-none');
  await tab(p, 'history'); await tab(p, 'practice');
  check('changing sets, count and feedback, and leaving and returning, did not reapply the preset', (await value(p, '#opt-difficulty')) === 'hard' && (await savedShow(p)) === false && (await p.locator('#fbk-none').isChecked()), `${await value(p, '#opt-difficulty')}`);
  check('Customised is still shown, and the chosen preset is still Mock', (await text(p, '#preset-status')).includes('customised') && (await p.locator('#preset-mock').isChecked()));
  await p.selectOption('#opt-difficulty', 'medium'); await p.check('#fbk-self');
  check('putting the choices back to the preset removes Customised', !(await text(p, '#preset-status')).includes('customised'));
  await p.click('#preset-guided');
  check('choosing Guided again applies Guided: Relaxed, reference shown', (await value(p, '#opt-difficulty')) === 'easy' && (await savedShow(p)) === true);
  await p.context().close();
}

/* ===== 4. Counts, duplicates, filters, oversized requests, empty sets ===== */
{
  const p = await newPage(b);
  await seedSets(p, SETS);
  await tickOnly(p, 'Alpha', 'Beta'); await p.fill('#opt-count', '3'); await p.selectOption('#opt-level', 'all');
  check('duplicates across ticked sets count once (4 + 2 questions, one repeated = 5)', (await text(p, '#available')).startsWith('5 question(s) available'), await text(p, '#available'));
  await p.fill('#opt-count', '50');
  check('an oversized request is explained, and the summary shows what the session will really have', (await text(p, '#available')).includes('You asked for 50, but only 5 match, so the session will have 5.') && (await text(p, '#start-summary-1')).startsWith('5 questions'), await text(p, '#available'));
  await p.selectOption('#opt-level', 'hard');
  check('the complexity filter is counted, and the unfiltered number is shown', (await text(p, '#available')).includes('2 question(s) available (5 before the complexity filter)'), await text(p, '#available'));
  await tickOnly(p, 'Beta'); await p.selectOption('#opt-level', 'easy'); await p.fill('#opt-count', '3');
  check('both pickers keep their choices as other things change', (await value(p, '#opt-level')) === 'easy' && (await value(p, '#opt-count')) === '3');
  await tickOnly(p);
  check('no set ticked: Start is off and says to tick one', (await p.locator('#start-btn').isDisabled()) && (await text(p, '#setup-status')).includes('Tick at least one'));
  await seedSets(p, [set('c', 'Only easy', [['E1?', 'easy'], ['E2?', 'easy']])]);
  await tickOnly(p, 'Only easy'); await p.selectOption('#opt-level', 'hard');
  check('an unmatched filter: Start is off, with something to do about it', (await p.locator('#start-btn').isDisabled()) && (await text(p, '#setup-status')).includes('Question complexity') && (await text(p, '#available')).includes('none are marked hard'), await text(p, '#setup-status'));
  await p.selectOption('#opt-level', 'all');
  check('changing the filter back turns Start on again', !(await p.locator('#start-btn').isDisabled()));
  await p.evaluate(() => localStorage.setItem('interviewpal.sets', JSON.stringify({ sets: [{ id: 'z', name: 'Empty', questions: [] }] })));
  await p.reload();
  check('empty sets: no usable questions, a clear link to Questions, Start is off', (await text(p, '#available')).includes('No questions') && (await vis(p, '#to-questions')) && (await p.locator('#start-btn').isDisabled()) && (await text(p, '#setup-status')).includes('Add some questions'), await text(p, '#available'));
  await p.click('#to-questions');
  check('the link goes to the Questions tab', await vis(p, '#screen-questions'));
  const atPacks = await p.waitForFunction(() => { const r = document.getElementById('packs-card').getBoundingClientRect(); return r.top >= -1 && r.top < window.innerHeight / 2; }, null, { timeout: 5000 }).then(() => true, () => false);
  check('and scrolls to the Question packs card, with focus on its heading', atPacks && (await p.evaluate(() => document.activeElement?.id)) === 'packs-title', await p.evaluate(() => `${document.getElementById('packs-card').getBoundingClientRect().top} ${document.activeElement?.id}`));
  await p.context().close();
}

/* ===== 5. AI Coach: unavailable without a key, with a link; the mapping onto Coach ===== */
{
  const p = await newPage(b);
  check('without a key AI Coach is off, with a link to Settings', (await p.locator('#fbk-coach').isDisabled()) && (await vis(p, '#coach-unavailable')));
  await p.click('#to-settings');
  check('the link opens Settings', await vis(p, '#screen-settings'));
  await p.context().close();
}
{
  const p = await newPage(b, { init: [COACH_KEY] });
  await p.reload();
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  check('with a key AI Coach can be chosen, and it shows what is sent', !(await p.locator('#fbk-coach').isDisabled()) && !(await vis(p, '#coach-unavailable')));
  await p.check('#fbk-coach');
  check('choosing it shows the Coach notice and the spoken-feedback option (in More options), and Start says coaching', (await vis(p, '#coach-note')) && (await vis(p, '#coach-speak-row')) && (await text(p, '#start-btn')) === 'Start coaching' && (await text(p, '#start-summary-2')).includes('Feedback: AI Coach'));
  await p.fill('#opt-count', '1'); await p.click('#start-btn'); await ready(p);
  const s = await settings(p);
  check('AI Coach is the existing Coach mode (mode "coach"), and no new mode was invented', s.mode === 'coach' && !('feedback' in s) && Object.keys(s).every((k) => !/coach.*mode|aiMode/i.test(k)), JSON.stringify(s));
  await p.context().close();
}

/* ===== 6. Speak / Type: chosen only in the interview, remembered; unsupported speech recognition ===== */
{
  const p = await newPage(b);
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  check('no speech recognition: the summary says Type', (await text(p, '#start-summary-1')).endsWith('· Type'), await text(p, '#start-summary-1'));
  await p.fill('#opt-count', '1'); await p.click('#start-btn'); await ready(p);
  check('the interview opens on Type, Speak is off, and the status line says why', (await p.locator('#method-type').isChecked()) && (await p.locator('#method-speak').isDisabled()) && (await text(p, '#status')).includes('Not supported'));
  await startAnswer(p);
  check('typing works with no recognition (the interview is usable)', (await p.locator('#method-type').isChecked()) && (await p.locator('#answer').isEditable()));
  await p.context().close();
}
{
  const p = await newPage(b, { init: [SPEECH] });
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  check('with recognition and nothing chosen yet: the summary says Speak', (await text(p, '#start-summary-1')).endsWith('· Speak'), await text(p, '#start-summary-1'));
  check('Practice is not described as offline: the note says it is not guaranteed to work offline', (await text(p, '#setup')).includes('not guaranteed to work offline'));
  await p.fill('#opt-count', '2'); await p.click('#start-btn'); await ready(p);
  check('the interview opens on Speak, and nothing is listened to until Start answer', (await p.locator('#method-speak').isChecked()) && ((await p.evaluate(() => window.__listens)) || 0) === 0);
  await p.check('#method-type');
  check('choosing Type in the interview is remembered (answerMethod)', (await settings(p)).answerMethod === 'type');
  await p.click('#end-btn'); await p.waitForSelector('#finished:not([hidden])');
  await p.click('#again-btn');
  check('back on setup, the summary follows the remembered choice: Type', (await text(p, '#start-summary-1')).endsWith('· Type'), await text(p, '#start-summary-1'));
  await p.click('#start-btn'); await ready(p);
  check('and the next interview opens on Type', (await p.locator('#method-type').isChecked()) && ((await p.evaluate(() => window.__listens)) || 0) === 0);
  await p.context().close();
}

/* ===== 7. Recording is chosen only in the interview; Off at the start of every session; never saved ===== */
{
  const p = await newPage(b, { init: [SPY] });
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  check('setup has no Recording choice and the summary does not mention recording', (await p.locator('input[name="setup-rec"]').count()) === 0 && !(await text(p, '#start-summary-1')).includes('Recording'));
  await p.fill('#opt-count', '2'); await p.click('#start-btn'); await ready(p);
  check('the interview opens with Recording Off, and nothing is recording or requested', (await p.locator('#rec-mode-off').isChecked()) && (await stats(p)).gum === 0 && (await p.evaluate(() => window.__recorders)) === 0);
  await p.check('#rec-mode-audio');
  check('choosing Audio in the interview starts nothing by itself', (await stats(p)).gum === 0 && (await p.evaluate(() => window.__recorders)) === 0);
  await startAnswer(p); await p.waitForSelector('#rec-stop:not([hidden])');
  const began = await p.waitForFunction(() => window.__recorders === 1, null, { timeout: 5000 }).then(() => true, () => false); // once the microphone is allowed
  check('Start answer starts the recording', began);
  check('recording is not saved in the settings', !JSON.stringify(await settings(p)).toLowerCase().includes('"recording'));
  await p.fill('#answer', 'x'); await finish(p); await p.click('#end-btn'); await p.waitForSelector('#finished:not([hidden])');
  await p.click('#again-btn');
  await p.click('#start-btn'); await ready(p);
  check('the next session starts with Recording Off again', await p.locator('#rec-mode-off').isChecked());
  await p.context().close();
}

/* ===== 8. No microphone test: the Microphone choice is in More options and remembered; setup asks for nothing ===== */
{
  const p = await newPage(b, { init: [SPY, SPEECH] });
  check('there is no microphone test on setup or Settings', (await p.locator('#setup-mic-btn, #mic-check-btn, .meter').count()) === 0);
  await p.evaluate(() => { document.getElementById('more-options').open = true; });
  check('the Microphone choice is shown in More options, starting on the browser default', (await vis(p, '#opt-mic')) && (await value(p, '#opt-mic')) === '');
  const other = await p.evaluate(() => [...document.querySelectorAll('#opt-mic option')].map((o) => o.value).find((v) => v));
  if (other) {
    await p.selectOption('#opt-mic', other);
    check('choosing a microphone is remembered', (await settings(p)).micDeviceId === other);
    // (Headless Chromium gives the devices new IDs on every load, so the saved one cannot be found again here; real
    // Chrome keeps them per site. What is checked: a saved microphone that is not in the list falls back to the default.)
    await p.reload(); await p.evaluate(() => { document.getElementById('more-options').open = true; });
    await p.waitForFunction(() => document.querySelectorAll('#opt-mic option').length > 1);
    const ids = await p.evaluate(() => [...document.querySelectorAll('#opt-mic option')].map((o) => o.value));
    check('a saved microphone that is no longer listed falls back to the browser default', ids.includes(other) ? (await value(p, '#opt-mic')) === other : (await value(p, '#opt-mic')) === '');
  }
  await tab(p, 'settings');
  check('the Settings tab has no Microphone check card', !(await text(p, '#screen-settings')).includes('Microphone check'));
  await tab(p, 'practice');
  check('setup never opens the microphone', (await stats(p)).gum === 0 && (await live(p)) === 0);
  check('no page errors', p.errors.length === 0, p.errors.join());
  await p.context().close();
}
{
  // The camera and microphone are refused: typing still works
  const p = await newPage(b, { init: [() => { window.__gum = () => { throw Object.assign(new Error('refused'), { name: 'NotAllowedError' }); }; }] });
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  check('Start is still available', !(await p.locator('#start-btn').isDisabled()));
  await p.fill('#opt-count', '1'); await p.click('#start-btn'); await ready(p); await startAnswer(p); await p.fill('#answer', 'typed anyway'); await finish(p);
  check('with devices refused, a typed response still works end to end', (await text(p, '#review-response')) === 'typed anyway');
  await p.context().close();
}

/* ===== 9. No camera on setup: self-view is off at the start of every session, turned on only by its button ===== */
{
  const p = await newPage(b, { init: [SPY] });
  // An older installation saved "keep my camera on": it is no longer read
  await p.evaluate(() => localStorage.setItem('interviewpal.settings', JSON.stringify({ selfView: true })));
  await p.reload();
  check('there is no camera preview or self-view choice on setup', (await p.locator('#setup-cam-btn, #setup-cam, #opt-selfview').count()) === 0);
  check('setup never asks for the camera', (await stats(p)).gum === 0);
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  await p.fill('#opt-count', '2'); await p.click('#start-btn'); await ready(p);
  check('the session starts with self-view off and no camera, even with the old saved setting', (await live(p)) === 0 && !(await vis(p, '#self-view')) && (await p.getAttribute('#selfview-btn', 'aria-pressed')) === 'false');
  await p.click('#selfview-btn');
  await p.waitForSelector('#selfview-btn[aria-pressed="true"]', { timeout: 5000 }).catch(() => {}); // set once the camera has started
  const c = await p.evaluate(() => window.__stats.constraints.at(-1));
  check('the Self-view button turns the camera on (video only, no microphone), and says so', c.includes('"video"') && c.includes('"audio":false') && (await live(p)) === 1 && (await vis(p, '#self-view')) && (await p.getAttribute('#selfview-btn', 'aria-pressed')) === 'true', JSON.stringify({ c, live: await live(p), vis: await vis(p, '#self-view'), pressed: await p.getAttribute('#selfview-btn', 'aria-pressed') }));
  check('self-view records nothing', (await p.evaluate(() => window.__recorders)) === 0);
  await p.click('#end-btn'); await p.waitForSelector('#finished:not([hidden])');
  check('ending the session turns the camera off', (await live(p)) === 0);
  check('turning self-view on saves nothing (the old setting is left as it was, unread)', (await settings(p)).selfView === true);
  await p.click('#again-btn'); await p.click('#start-btn'); await ready(p);
  check('the next session starts with self-view off again', (await live(p)) === 0 && (await p.getAttribute('#selfview-btn', 'aria-pressed')) === 'false');
  check('no page errors', p.errors.length === 0, p.errors.join());
  await p.context().close();
}

/* ===== 10. The right configuration reaches the interview ===== */
{
  const p = await newPage(b);
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  await p.fill('#opt-count', '2'); await p.selectOption('#opt-order', 'serial');
  await p.click('#start-btn'); await ready(p); // a new installation: Guided
  check('Guided: the reference is on screen, no hard countdown, and the Show answer button says Hide', (await vis(p, '#model-answer')) && !(await vis(p, '#timer')) && (await text(p, '#answer-toggle')) === 'Hide answer');
  await startAnswer(p); await p.fill('#answer', 'my attempt'); await finish(p);
  check('Guided: the review offers self-marking (Self-review)', await vis(p, '#mark-row'));
  await p.click('#end-btn'); await p.waitForSelector('#finished:not([hidden])');
  const h1 = JSON.parse(await p.evaluate(() => localStorage.getItem('interviewpal.history')));
  check('History shows the reference was visible (actual tracking, not the preset)', h1[0].answersVisible === true && h1[0].results[0].answerShown === true);
  await p.click('#again-btn'); await p.click('#preset-mock');
  await p.fill('#opt-count', '2'); await p.click('#start-btn'); await ready(p);
  check('Mock: the reference is hidden at first and the hard countdown is running (Standard rules)', !(await vis(p, '#model-answer')) && (await vis(p, '#timer')) && /⏱ (2:00|1:5\d)/.test(await text(p, '#timer')), await text(p, '#timer'));
  await startAnswer(p); await p.fill('#answer', 'closed book'); await finish(p); await next(p); await ready(p);
  await p.click('#answer-toggle'); await startAnswer(p); await p.fill('#answer', 'peeked'); await finish(p);
  await next(p); await p.waitForSelector('#finished:not([hidden])'); // the last review: Finish session (End session is hidden there)
  const h2 = JSON.parse(await p.evaluate(() => localStorage.getItem('interviewpal.history')))[0];
  check('Mock: revealing the reference during an answer keeps the assisted flag; the closed-book answer is unflagged', h2.results[0].answerShown === false && h2.results[1].answerShown === true && h2.answersVisible === true, JSON.stringify(h2.results.map((r) => r.answerShown)));
  check('the first session in History is unchanged by choosing a preset later', JSON.parse(await p.evaluate(() => localStorage.getItem('interviewpal.history'))).length === 2);
  await p.context().close();
}

/* ===== 11. Keyboard, phone width, zoom and every theme ===== */
{
  const p = await newPage(b, { viewport: { width: 1200, height: 900 } });
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  await p.focus('#preset-guided');
  await p.keyboard.press('ArrowDown');
  check('the presets are a radio group: arrow keys move between them and apply the preset', (await p.locator('#preset-mock').isChecked()) && (await value(p, '#opt-difficulty')) === 'medium');
  await p.focus('#fbk-none'); await p.keyboard.press('ArrowDown');
  check('feedback is a radio group too', await p.locator('#fbk-self').isChecked());
  const order = [];
  await p.focus('#opt-count');
  for (let i = 0; i < 60; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => document.activeElement.id || document.activeElement.tagName)); if (order.at(-1) === 'start-btn') break; }
  check('Tab reaches the controls in a sensible order and ends at Start', order.at(-1) === 'start-btn' && order.includes('fbk-self'), order.join(' '));
  await p.keyboard.press('Enter');
  await ready(p);
  check('Enter on Start starts the interview', await vis(p, '#interview'));
  await p.context().close();
}
{
  const p = await newPage(b, { viewport: { width: 390, height: 800 }, init: [KEEP_MORE_CLOSED] });
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  let o = await p.evaluate(overflow);
  check('phone width (390px): no sideways scroll on setup', o.sw <= o.cw, JSON.stringify(o));
  await shot(p, 'setup-new-user-mobile', { fullPage: true });
  await p.click('#more-options > summary');
  o = await p.evaluate(overflow);
  check('phone width with More options open: no sideways scroll', o.sw <= o.cw, JSON.stringify(o));
  await p.context().close();
}
{
  const ctx = await b.newContext({ viewport: { width: 640, height: 450 }, deviceScaleFactor: 2, permissions: ['microphone', 'camera'] });
  const p = await ctx.newPage();
  await p.goto(process.env.BASE_URL || 'http://localhost:8804/');
  const o = await p.evaluate(overflow);
  const a = await p.evaluate(AUDIT);
  check('a 640px window at double scale (what 200% zoom of a 1280px window looks like; emulation, not real zoom): no sideways scroll, text readable', o.sw <= o.cw && a.failures.length === 0, JSON.stringify(o) + a.failures.slice(0, 2).join('|'));
  await ctx.close();
}
for (const id of ['sage', 'teal', 'plum', 'blue']) {
  const p = await newPage(b, { viewport: { width: 1200, height: 900 } });
  await p.evaluate((t) => localStorage.setItem('interviewpal.settings', JSON.stringify({ theme: t })), id);
  await p.reload();
  await tab(p, 'questions'); await p.click('#demo-btn'); await tab(p, 'practice');
  await p.click('#preset-mock'); await p.check('#fbk-none'); // Customised
  await p.evaluate(() => { document.getElementById('more-options').open = true; });
  await p.fill('#opt-count', '99'); // an oversized request note
  const a = await p.evaluate(AUDIT);
  check(`${id}: the setup screen (presets, customised note, More options, notes) is readable (${a.checked} pieces of text)`, a.failures.length === 0, a.failures.slice(0, 3).join(' | '));
  if (id === 'sage') await shot(p, 'setup-desktop', { fullPage: true });
  await p.context().close();
}

console.log(`Screenshots written to ${OUT}`);
await b.close();
process.exit(done() ? 1 : 0);
