import test from 'node:test';
import assert from 'node:assert/strict';
import { PACKS, PACK_KEYS, isValidPackKey, getPack, isValidPlanId, studyHubPlanUrl, parseLink, findPackSet, studyHubOrigin, STUDY_HUB_ORIGINS, questionHash, planPack, packStatus, applyPack, practiceReport, studyHubReturnUrl } from '../src/packs.js';
import { normalize } from '../src/sets.js';

const PLAN = '7e610b8f-3755-44a7-97fe-74fbdc36323a';

test('the System Design — Week 1 pack: six questions on consistent hashing and CAP, each with a reference answer', () => {
  const pack = PACKS['system-design-week-1'];
  assert.equal(pack.key, 'system-design-week-1');
  assert.equal(pack.name, 'System Design — Week 1');
  assert.equal(pack.questions.length, 6);
  assert.equal(pack.questions.filter((x) => x.topic === 'Consistent hashing').length, 3);
  assert.equal(pack.questions.filter((x) => x.topic === 'CAP theorem').length, 3);
  for (const item of pack.questions) {
    assert.ok(item.question.trim().length > 20, item.question);
    assert.ok(item.answer.trim().length > 150 && item.answer.length < 700, `concise answer: ${item.question}`);
    assert.ok(['easy', 'hard'].includes(item.level));
  }
  assert.equal(new Set(pack.questions.map((x) => x.question.toLowerCase())).size, 6);
  assert.ok(pack.questions.some((x) => /^(explain|state)/i.test(x.question)) && pack.questions.some((x) => /cache cluster|shopping service/i.test(x.question)) && pack.questions.some((x) => /^(why|compare)/i.test(x.question)), 'explanation, scenario and trade-off questions');
  assert.ok(PACK_KEYS.includes('system-design-week-1'));
});

test('only an exact shipped key is a pack (no prefixes, no inherited names)', () => {
  assert.equal(isValidPackKey('system-design-week-1'), true);
  for (const bad of ['', 'system-design', 'System-Design-Week-1', 'system-design-week-1 ', '__proto__', 'constructor', 'toString', null, undefined, 7, ['system-design-week-1']]) assert.equal(isValidPackKey(bad), false, String(bad));
  assert.equal(getPack('nope'), null);
});

test('a plan ID must be a UUID', () => {
  assert.equal(isValidPlanId(PLAN), true);
  assert.equal(isValidPlanId(PLAN.toUpperCase()), true);
  for (const bad of ['', 'abc', '../../etc', 'javascript:alert(1)', `${PLAN}/../x`, `${PLAN}?x=1`, 'http://evil.example', `${PLAN} `, null, 5]) assert.equal(isValidPlanId(bad), false, String(bad));
});

test('the Study Hub origin is trusted configuration chosen by where InterviewPal runs', () => {
  for (const host of ['localhost', '127.0.0.1', '[::1]']) assert.equal(studyHubOrigin(host), STUDY_HUB_ORIGINS.local, host);
  for (const host of ['mehulp.github.io', 'interviewpal.example.com', 'localhost.evil.example', 'evil-localhost']) assert.equal(studyHubOrigin(host), STUDY_HUB_ORIGINS.hosted, host);
  assert.equal(STUDY_HUB_ORIGINS.local, 'http://localhost:5173');
  assert.equal(STUDY_HUB_ORIGINS.hosted, 'https://study-hub.mehul-patankar.workers.dev');
  assert.equal(studyHubOrigin(), STUDY_HUB_ORIGINS.local); // no page (Node): the local default
  assert.match(STUDY_HUB_ORIGINS.hosted, /^https:\/\/[^/]+$/); // https, no path
});

test('the return address comes only from the trusted origin and a validated plan ID', () => {
  assert.equal(studyHubPlanUrl(PLAN), `${STUDY_HUB_ORIGINS.local}/plans/${PLAN}`);
  assert.equal(studyHubPlanUrl(PLAN.toUpperCase()), `${STUDY_HUB_ORIGINS.local}/plans/${PLAN}`);
  assert.equal(studyHubPlanUrl(PLAN, STUDY_HUB_ORIGINS.hosted), `${STUDY_HUB_ORIGINS.hosted}/plans/${PLAN}`);
  assert.equal(studyHubPlanUrl('http://evil.example'), null);
  assert.equal(studyHubPlanUrl('//evil.example/x'), null);
  assert.equal(studyHubPlanUrl(PLAN, 'https://study.example'), `https://study.example/plans/${PLAN}`);
});

test('reading a link: none, unknown pack, bad plan, good', () => {
  assert.deepEqual(parseLink(''), { status: 'none' });
  assert.deepEqual(parseLink('?x=1'), { status: 'none' });
  assert.deepEqual(parseLink('?pack=nope&plan=' + PLAN), { status: 'unknown-pack', packKey: 'nope' });
  assert.equal(parseLink('?pack=' + 'x'.repeat(500)).packKey.length, 60);
  const ok = parseLink(`?pack=system-design-week-1&plan=${PLAN}`);
  assert.equal(ok.status, 'ok'); assert.equal(ok.pack.key, 'system-design-week-1'); assert.equal(ok.planId, PLAN); assert.equal(ok.planProblem, false);
  const noPlan = parseLink('?pack=system-design-week-1');
  assert.equal(noPlan.status, 'ok'); assert.equal(noPlan.planId, ''); assert.equal(noPlan.planProblem, false);
  const bad = parseLink('?pack=system-design-week-1&plan=https://evil.example');
  assert.equal(bad.status, 'ok'); assert.equal(bad.planId, ''); assert.equal(bad.planProblem, true);
  assert.equal(parseLink(`?pack=system-design-week-1&plan=${PLAN.toUpperCase()}`).planId, PLAN);
  assert.equal(parseLink('?pack=__proto__').status, 'unknown-pack');
});

test('finding the pack in the library: by key (survives renaming), else a keyless set with the same name', () => {
  const pack = getPack('system-design-week-1');
  assert.equal(findPackSet([{ id: 'a', name: 'Renamed by me', packKey: 'system-design-week-1', questions: [] }], pack).id, 'a');
  assert.equal(findPackSet([{ id: 'b', name: 'system design —  week 1', questions: [] }], pack).id, 'b');
  assert.equal(findPackSet([{ id: 'c', name: 'System Design — Week 1', packKey: 'other', questions: [] }], pack), undefined);
  assert.equal(findPackSet([{ id: 'd', name: 'Other', questions: [] }], pack), undefined);
});

/* ---------- The packs follow the authoring template (docs/pack-authoring.md) ---------- */
test('every pack has a key, version, goal, time estimate and review notes', () => {
  assert.deepEqual(PACK_KEYS, ['system-design-consistent-hashing', 'system-design-cap-consistency', 'system-design-week-1', 'system-design-caching', 'system-design-message-queues', 'system-design-rate-limiting', 'behavioural-star', 'engineering-leadership']);
  for (const [key, pack] of Object.entries(PACKS)) {
    assert.equal(pack.key, key);
    assert.match(key, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'kebab-case key');
    assert.ok(Number.isInteger(pack.version) && pack.version >= 1, key);
    assert.ok(pack.name.length > 5 && pack.goal.length > 30 && pack.estimatedMinutes >= 10 && pack.estimatedMinutes <= 30, key);
    assert.ok(['draft', 'reviewed'].includes(pack.review.status) && /^\d{4}-\d{2}-\d{2}$/.test(pack.review.reviewed), key);
    assert.ok(Array.isArray(pack.review.sources) && pack.review.sources.length >= 2, `${key} lists its sources`);
  }
});

test('every pack has 6 to 8 questions with unique IDs, a mix of types and levels, and speakable concise answers', () => {
  const allTexts = [];
  for (const [key, pack] of Object.entries(PACKS)) {
    assert.ok(pack.questions.length >= 6 && pack.questions.length <= 8, `${key}: 6 to 8 questions`);
    assert.equal(new Set(pack.questions.map((x) => x.id)).size, pack.questions.length, `${key}: unique ids`);
    const types = new Set(pack.questions.map((x) => x.type));
    for (const t of ['explain', 'scenario', 'tradeoff']) assert.ok(types.has(t), `${key} has a ${t} question`);
    assert.ok(pack.questions.some((x) => x.level === 'easy') && pack.questions.some((x) => x.level === 'hard'), `${key}: easy and hard`);
    assert.equal(pack.questions[0].level, 'easy', `${key} starts easy`);
    for (const item of pack.questions) {
      assert.match(item.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(['explain', 'scenario', 'tradeoff'].includes(item.type) && ['easy', 'hard'].includes(item.level) && item.topic.length > 2, item.id);
      assert.ok(/[?.]$/.test(item.question) && item.question.length > 20 && item.question.length < 260, item.id);
      assert.ok(item.answer.length >= 150 && item.answer.length <= 700, `${item.id}: concise answer (${item.answer.length})`);
      assert.ok(item.answer.split(/(?<=[.!?])\s+/).length >= 3 && item.answer.split(/(?<=[.!?])\s+/).length <= 6, `${item.id}: three to five sentences`);
      allTexts.push(normalize(item.question));
    }
  }
  assert.equal(new Set(allTexts).size, allTexts.length, 'no question text is used in two packs');
});

/* ---------- Installing and updating a pack ---------- */
const mine = () => [{ id: 'mine', name: 'My questions', questions: [{ id: 'm1', question: 'My own question?', answer: 'x', topic: '', level: '' }] }];
const hashing = PACKS['system-design-consistent-hashing'];

test('a fresh install adds a set with every question, its pack IDs and fingerprints, and does not touch the input', () => {
  const sets = mine(); const before = JSON.stringify(sets);
  const r = applyPack(sets, hashing);
  assert.equal(r.status, 'added'); assert.equal(r.changed, true);
  assert.equal(JSON.stringify(sets), before);
  const set = r.sets[1];
  assert.equal(set.packKey, hashing.key); assert.equal(set.packVersion, 1); assert.equal(set.questions.length, 7);
  assert.deepEqual(set.packSeen, hashing.questions.map((x) => x.id));
  assert.ok(set.questions.every((x) => x.id && x.packQuestionId && x.packHash === questionHash(hashing.questions.find((p) => p.id === x.packQuestionId))));
});

test('applying again is a no-op (nothing duplicated, nothing saved)', () => {
  const once = applyPack(mine(), hashing).sets;
  const again = applyPack(once, hashing);
  assert.equal(again.status, 'present'); assert.equal(again.changed, false); assert.equal(again.sets, once);
  const forced = applyPack(once, hashing, { update: true });
  assert.equal(forced.sets[1].questions.length, 7);
  assert.equal(packStatus(once, hashing).state, 'ready');
});

test('a newer version adds new questions, refreshes unedited ones, keeps edited ones, and leaves deleted ones deleted', () => {
  const v1 = applyPack(mine(), hashing).sets;
  const set = v1[1];
  set.questions.find((x) => x.packQuestionId === 'ch-modn').answer = 'MY OWN ANSWER'; // the person edited this one
  set.questions = set.questions.filter((x) => x.packQuestionId !== 'ch-lookup'); // and deleted this one
  const v2 = { ...hashing, version: 2, questions: hashing.questions.map((x) => (['ch-modn', 'ch-skew'].includes(x.id) ? { ...x, answer: `${x.answer} (improved)` } : x)).concat([{ id: 'ch-new', type: 'explain', level: 'easy', topic: 'Hash rings', question: 'A brand new question about rings?', answer: 'x'.repeat(160) }]) };
  const status = packStatus(v1, v2);
  assert.equal(status.state, 'update');
  assert.deepEqual([status.plan.add.length, status.plan.refresh.length, status.plan.keptEdited.length], [1, 1, 1]);
  const r = applyPack(v1, v2, { update: true });
  assert.equal(r.status, 'updated');
  const got = (id) => r.sets[1].questions.find((x) => x.packQuestionId === id);
  assert.ok(got('ch-new'), 'new question added');
  assert.match(got('ch-skew').answer, /\(improved\)$/, 'untouched question refreshed');
  assert.equal(got('ch-modn').answer, 'MY OWN ANSWER', 'edited question kept exactly');
  assert.equal(got('ch-lookup'), undefined, 'deleted question stays deleted');
  assert.equal(r.sets[1].packVersion, 2);
  assert.equal(r.sets[1].questions.length, 7); // 7 - 1 deleted + 1 new
  assert.equal(r.sets[0].questions.length, 1); // nothing else touched
});

test('an update is only applied when asked for (no silent changes)', () => {
  const v1 = applyPack(mine(), hashing).sets;
  const v2 = { ...hashing, version: 2, questions: hashing.questions.concat([{ id: 'ch-new', type: 'explain', level: 'easy', topic: 'x', question: 'Another new one?', answer: 'x'.repeat(160) }]) };
  const r = applyPack(v1, v2);
  assert.equal(r.changed, false); assert.equal(r.sets, v1);
});

test('a renamed set is still the pack (found by key), and an edit of the question text does not create a duplicate on update', () => {
  const v1 = applyPack(mine(), hashing).sets;
  v1[1].name = 'Renamed';
  v1[1].questions[0].question = 'My reworded version of the first question?';
  const r = applyPack(v1, { ...hashing, version: 2 }, { update: true });
  assert.equal(r.sets.length, 2); assert.equal(r.sets[1].name, 'Renamed'); assert.equal(r.sets[1].questions.length, 7);
});

test('sets from before IDs existed: matched by text, adopted, and never overwritten', () => {
  const week1 = PACKS['system-design-week-1'];
  // what the first pilot installed: a keyed set with the six texts, no IDs, no fingerprints, one answer edited
  const legacy = [{ id: 'old', name: 'System Design — Week 1', packKey: 'system-design-week-1', questions: week1.questions.map((x, i) => ({ id: `o${i}`, question: x.question, answer: i === 0 ? 'EDITED' : x.answer, topic: x.topic, level: x.level })) }];
  const status = packStatus(legacy, { ...week1, version: 2 });
  assert.equal(status.state, 'ready'); // nothing new, and edits are never refreshed
  const r = applyPack(legacy, { ...week1, version: 2, questions: week1.questions.map((x) => ({ ...x, answer: `${x.answer} (new)` })) }, { update: true });
  assert.equal(r.sets[0].questions[0].answer, 'EDITED');
  assert.equal(r.sets[0].questions[1].answer, week1.questions[1].answer, 'unknown origin means treated as edited: not overwritten');
  assert.equal(r.sets[0].questions.length, 6);
  assert.ok(r.sets[0].questions.every((x) => x.packQuestionId), 'IDs attached');
});

test('a set with the pack\'s name but no key is adopted and only its missing questions are added', () => {
  const sets = [{ id: 'x', name: 'system design — consistent hashing', questions: [{ id: 'q', question: hashing.questions[0].question, answer: 'MINE', topic: 'T', level: '' }] }];
  assert.equal(packStatus(sets, hashing).state, 'adoptable');
  const r = applyPack(sets, hashing);
  assert.equal(r.status, 'adopted'); assert.equal(r.sets.length, 1); assert.equal(r.sets[0].packKey, hashing.key);
  assert.equal(r.sets[0].questions.length, 7); assert.equal(r.sets[0].questions[0].answer, 'MINE');
});

/* ---------- Practice results back to Study Hub ---------- */

const rec = (results, total = 6) => ({ id: 'abc123xyz9', total, results });
const res = (over = {}) => ({ question: 'Q', answer: 'Some words', skipped: false, timedOut: false, incomplete: false, mark: '', ...over });

test('practiceReport: counts only, and null when nothing was answered', () => {
  assert.equal(practiceReport(rec([])), null);
  assert.equal(practiceReport(null), null);
  const report = practiceReport(rec([res({ mark: 'got' }), res({ mark: 'partly' }), res({ skipped: true, answer: '' }), res({ mark: 'missed' }), res({ answer: '' })]));
  assert.deepEqual(report, { session: 'abc123xyz9', questions: 6, answered: 3, got: 1, partly: 1, missed: 1 });
  assert.ok(!JSON.stringify(report).includes('Some words'), 'no answer text goes back');
});

test('studyHubReturnUrl: the plan address, with the report when there is one', () => {
  const plan = '3f1c2b6e-8a9d-4e1f-9b2c-1d2e3f4a5b6c';
  const origin = 'https://hub.example';
  assert.equal(studyHubReturnUrl(plan, 'system-design-week-1', null, origin), `${origin}/plans/${plan}`);
  const url = new URL(studyHubReturnUrl(plan, 'system-design-week-1', practiceReport(rec([res({ mark: 'got' })])), origin));
  assert.equal(url.origin + url.pathname, `${origin}/plans/${plan}`);
  assert.equal(url.searchParams.get('practised'), 'system-design-week-1');
  assert.equal(url.searchParams.get('session'), 'abc123xyz9');
  assert.equal(url.searchParams.get('answered'), '1');
  assert.equal(url.searchParams.get('got'), '1');
  // An unknown pack or a bad plan ID: no report (and no address at all for a bad plan ID)
  assert.equal(studyHubReturnUrl(plan, 'nope', practiceReport(rec([res()])), origin), `${origin}/plans/${plan}`);
  assert.equal(studyHubReturnUrl('not-a-uuid', 'system-design-week-1', practiceReport(rec([res()])), origin), null);
});
