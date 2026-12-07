import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSessionRecord, addSession, removeSession, MAX_SESSIONS, summarize, isWeak, weakSpots,
  formatDuration, describeSession, outcomeOf, finalAttempts,
} from '../src/history.js';

const options = { mode: 'practice', difficulty: 'medium', order: 'serial', level: 'all' };
const results = [
  { question: 'a?', topic: 'People', set: 'Lead', answer: 'x', mark: 'got' },
  { question: 'b?', topic: 'People', set: 'Lead', answer: 'y', mark: 'missed' },
  { question: 'c?', topic: 'Tech', set: 'Tech', answer: 'z', mark: 'partly' },
  { question: 'd?', topic: 'Tech', set: 'Tech', skipped: true },
];
const record = (extra = {}) => buildSessionRecord({ options, results, total: 5, startedAt: 1000, endedAt: 61000, completed: false, ...extra });

/* ---------- Answer again: each question counts once, by its final try ---------- */

test('finalAttempts: one result per question, the latest handed-in try', () => {
  const tries = [
    { question: 'a?', answer: 'first', mark: 'missed' },
    { question: 'a?', answer: 'second', mark: 'partly', attempt: 2 },
    { question: 'a?', answer: 'third', mark: 'got', attempt: 3 },
    { question: 'b?', answer: 'only', mark: 'partly' },
    { question: 'c?', answer: 'kept', mark: 'got' },
    { question: 'c?', skipped: true, attempt: 2 }, // a skipped retry does not undo the answer before it
    { question: 'd?', answer: 'half', incomplete: true },
  ];
  assert.deepEqual(finalAttempts(tries).map((r) => r.answer), ['third', 'only', 'kept', 'half']);
  assert.deepEqual(finalAttempts([{ question: 'e?', skipped: true }, { question: 'e?', skipped: true, attempt: 2 }]).length, 1);
  assert.deepEqual(finalAttempts(undefined), []);
  // old records have no attempt: every result is its own question, as before
  assert.equal(finalAttempts(results).length, results.length);
});

test('summarize counts each question once and notes the extra tries; every try is kept in the record', () => {
  const tries = [
    { question: 'a?', answer: 'x', mark: 'missed' },
    { question: 'a?', answer: 'y', mark: 'got', attempt: 2 },
    { question: 'b?', answer: 'z', mark: 'partly' },
  ];
  const r = buildSessionRecord({ options, results: tries, total: 2, startedAt: 0, endedAt: 1000, completed: true });
  assert.deepEqual(r.results.map((x) => x.attempt), [1, 2, 1]);
  const s = summarize(r);
  assert.equal(s.asked, 2);
  assert.deepEqual(s.marks, { got: 1, partly: 1, missed: 0 });
  assert.equal(s.extraTries, 1);
  assert.match(describeSession(r).detail, /2 of 2 questions/);
  assert.equal(summarize(record()).extraTries, 0);
});

test('a record keeps only the useful fields and works out the duration', () => {
  const r = record();
  assert.equal(r.durationSec, 60);
  assert.deepEqual(r.sets, ['Lead', 'Tech']);
  assert.equal(r.results[0].score, null);
  assert.equal(r.results[3].skipped, true);
  assert.equal(r.results[0].delivery, null); // older style results have none
});

test('delivery numbers are kept in the record', () => {
  const delivery = { words: 12, wpm: 130 };
  const r = buildSessionRecord({ options, results: [{ question: 'a?', delivery }], total: 1, startedAt: 0, completed: true });
  assert.deepEqual(r.results[0].delivery, delivery);
});

test('summarize counts marks, skips and Coach scores', () => {
  const s = summarize(record());
  assert.deepEqual(s.marks, { got: 1, partly: 1, missed: 1 });
  assert.equal(s.markedCount, 3);
  assert.equal(s.skipped, 1);
  assert.equal(s.asked, 4);
  assert.equal(s.average, null);

  const coach = summarize({ results: [{ score: 8 }, { score: 4 }, { score: null }], total: 3, durationSec: 5 });
  assert.equal(coach.average, 6);
  assert.equal(coach.scoredCount, 2);
});

test('weak means a low score, Partly or Missed', () => {
  assert.equal(isWeak({ score: 5, mark: '' }), true);
  assert.equal(isWeak({ score: 6, mark: '' }), false);
  assert.equal(isWeak({ score: null, mark: 'partly' }), true);
  assert.equal(isWeak({ score: null, mark: 'got' }), false);
  assert.equal(isWeak({ score: null, mark: '' }), false);
});

test('topics to revisit are grouped, most questions first', () => {
  const spots = weakSpots([
    { question: 'a', topic: 'A', mark: 'missed', score: null },
    { question: 'b', topic: 'B', mark: 'missed', score: null },
    { question: 'c', topic: 'B', mark: 'partly', score: null },
    { question: 'd', topic: 'C', mark: 'got', score: null },
  ]);
  assert.deepEqual(spots.map((s) => [s.topic, s.questions.length]), [['B', 2], ['A', 1]]);
});

test('newest session goes first and only the latest 200 are kept', () => {
  let history = [];
  for (let i = 0; i < MAX_SESSIONS + 5; i++) history = addSession(history, { id: String(i) });
  assert.equal(history.length, MAX_SESSIONS);
  assert.equal(history[0].id, String(MAX_SESSIONS + 4));
});

test('removeSession removes only that one', () => {
  assert.deepEqual(removeSession([{ id: 'a' }, { id: 'b' }], 'a'), [{ id: 'b' }]);
});

test('formatDuration', () => {
  assert.equal(formatDuration(45), '45 sec');
  assert.equal(formatDuration(120), '2 min');
  assert.equal(formatDuration(125), '2 min 5 sec');
});

test('describeSession mentions an early end', () => {
  const { detail } = describeSession(record());
  assert.match(detail, /Practice · Medium · 4 of 5 questions/);
  assert.match(detail, /ended early/);
});

test('a session is flagged when the model answer was visible for any question', () => {
  const withShown = buildSessionRecord({
    options, results: [{ question: 'a?' }, { question: 'b?', answerShown: true }], total: 2, startedAt: 0, completed: true,
  });
  assert.equal(withShown.answersVisible, true);
  assert.equal(withShown.results[0].answerShown, false);
  assert.equal(withShown.results[1].answerShown, true);

  const without = buildSessionRecord({ options, results: [{ question: 'a?' }], total: 1, startedAt: 0, completed: true });
  assert.equal(without.answersVisible, false);
});

test('describeSession says when the model answer was visible; old records have no flag', () => {
  const flagged = buildSessionRecord({ options, results: [{ question: 'a?', answerShown: true }], total: 1, startedAt: 0, completed: true });
  assert.match(describeSession(flagged).detail, /model answer visible/);
  const { answersVisible, ...old } = flagged; // a record saved before v1.2
  assert.doesNotMatch(describeSession(old).detail, /model answer visible/);
});

/* ---------- Incomplete answers (UX redesign, Step 1) ---------- */

const done = (extra = {}) => ({ question: 'done?', topic: 'T', answer: 'a', ...extra });
const unfinished = (extra = {}) => ({ question: 'unfinished?', topic: 'U', answer: 'half an answer', incomplete: true, ...extra });
const withIncomplete = (results) => buildSessionRecord({ options, results, total: 5, startedAt: 0, endedAt: 60000, completed: false });

test('an incomplete answer is kept with its words, flagged, and never scored', () => {
  // Even if something wrongly gave it a score, mark or delivery figures, they are dropped
  const r = withIncomplete([unfinished({ score: 9, mark: 'got', covered: ['x'], missed: ['y'], tip: 't', delivery: { words: 3, wpm: 100, fillers: 0, fillerWords: {} } })]).results[0];
  assert.equal(r.incomplete, true);
  assert.equal(r.answer, 'half an answer');
  assert.equal(r.score, null);
  assert.equal(r.mark, '');
  assert.equal(r.delivery, null);
  assert.deepEqual([r.covered, r.missed, r.tip], [[], [], '']);
});

test('old records without the flag read as complete', () => {
  const old = { results: [{ question: 'q', score: 7, mark: '', skipped: false, timedOut: false }], total: 1, durationSec: 5 };
  const s = summarize(old);
  assert.equal(s.incomplete, 0);
  assert.equal(s.average, 7);
  assert.equal(isWeak({ score: 3, mark: '' }), true); // no `incomplete` field at all: unchanged
});

test('incomplete answers are excluded from scores, averages and self-mark totals', () => {
  // Built by hand, as an old or damaged record could be: an incomplete result that carries a score and a mark
  const record = {
    total: 4, durationSec: 30,
    results: [
      { question: 'a', score: 8, mark: '', incomplete: false },
      { question: 'b', score: 2, mark: '', incomplete: true },
      { question: 'c', score: null, mark: 'got', incomplete: false },
      { question: 'd', score: null, mark: 'missed', incomplete: true },
    ],
  };
  const s = summarize(record);
  assert.equal(s.average, 8); // the incomplete 2 is not averaged in
  assert.equal(s.scoredCount, 1);
  assert.deepEqual(s.marks, { got: 1, partly: 0, missed: 0 });
  assert.equal(s.markedCount, 1);
  assert.equal(s.incomplete, 2);
  assert.equal(s.asked, 4); // they were put in front of the user
});

test('incomplete answers are never weak, so they never feed topics to revisit', () => {
  assert.equal(isWeak({ score: 1, mark: '', incomplete: true }), false);
  assert.equal(isWeak({ score: null, mark: 'missed', incomplete: true }), false);
  const spots = weakSpots([
    { question: 'a', topic: 'A', score: 2, mark: '', incomplete: true },
    { question: 'b', topic: 'B', score: null, mark: 'missed', incomplete: true },
    { question: 'c', topic: 'C', score: null, mark: 'partly', incomplete: false },
  ]);
  assert.deepEqual(spots.map((x) => x.topic), ['C']);
});

test('the History row and the counts show incomplete answers clearly', () => {
  const rec = withIncomplete([done(), unfinished()]);
  assert.equal(summarize(rec).incomplete, 1);
  assert.equal(summarize(rec).skipped, 0);
  assert.equal(summarize(rec).timedOut, 0);
  assert.match(describeSession(rec).detail, /1 incomplete/);
  assert.match(describeSession(rec).detail, /ended early/);
  assert.doesNotMatch(describeSession(withIncomplete([done()])).detail, /incomplete/);
});

test('outcomeOf tells answered, no response, skipped, timed out and incomplete apart', () => {
  assert.equal(outcomeOf({ answer: 'words' }).key, 'answered');
  assert.equal(outcomeOf({ answer: '  ' }).key, 'no-response');
  assert.equal(outcomeOf({}).key, 'no-response');
  assert.equal(outcomeOf({ skipped: true }).key, 'skipped');
  assert.equal(outcomeOf({ timedOut: true, answer: 'some' }).key, 'timed-out');
  assert.equal(outcomeOf({ timedOut: true, answer: '' }).key, 'timed-out-no-response');
  assert.equal(outcomeOf({ incomplete: true, answer: 'half' }).key, 'incomplete');
});

test('summarize counts no-response separately and keeps incomplete answers out; old records still work', () => {
  const rec = buildSessionRecord({
    options, startedAt: 1, endedAt: 61, total: 4,
    results: [
      { question: 'a?', answer: 'x', mark: 'got' },
      { question: 'b?', answer: '' },
      { question: 'c?', answer: 'half', incomplete: true },
      { question: 'd?', skipped: true },
    ],
  });
  const s = summarize(rec);
  assert.equal(s.noResponse, 1);
  assert.equal(s.incomplete, 1);
  assert.equal(rec.results[0].prepSeconds, 0); // old-style results gain zero defaults
  assert.equal(rec.results[0].answerSeconds, 0);
  assert.match(describeSession(rec).detail, /1 no response/);
});
