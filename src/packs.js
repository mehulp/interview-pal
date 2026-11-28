// Curated question packs, and the link from Study Hub (pilot). Pure: no page, no storage, so it can be tested on its own.
//
// A pack is one focused practice session's worth of questions (6 to 8) that ships with InterviewPal, identified by a
// STABLE KEY (not its display name, which can change). Each pack has a version, and each question a stable ID. When a pack
// is added to the library it becomes a normal set that remembers the key, the version and which questions it came
// from, so renaming the set or editing its questions never breaks the link, and a newer version of the pack can be merged in
// later without touching anything the person wrote (see applyPack). docs/pack-authoring.md is the template and checklist.
//
// The link looks like  <InterviewPal address>/?pack=system-design-week-1&plan=<Study Hub plan ID>
//   pack  which pack to open setup with (must be one of the keys below)
//   plan  the Study Hub plan to go back to (must look like a UUID; used only to build the "Back to study plan"
//         address from the configured Study Hub origin: a web address is never taken from the link)
import { normalize, newId, createSet } from './sets.js';
import { clone } from './library.js';
import { outcomeOf } from './history.js';

// Where "Back to study plan" goes. Only these two origins are ever used (trusted configuration, never taken from a link):
//   local   Study Hub's Vite dev server
//   hosted  Study Hub's deployed front end
// Which one is chosen depends on where THIS page is running (see studyHubOrigin): a local InterviewPal goes back to local
// Study Hub, a hosted InterviewPal to hosted Study Hub. Change a value here when Study Hub is somewhere else.
export const STUDY_HUB_ORIGINS = {
  local: 'http://localhost:5173',
  hosted: 'https://study-hub.mehul-patankar.workers.dev',
};
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '::1'];
export function studyHubOrigin(hostname = typeof location === 'undefined' ? 'localhost' : location.hostname) {
  return LOCAL_HOSTS.includes(hostname) ? STUDY_HUB_ORIGINS.local : STUDY_HUB_ORIGINS.hosted;
}

// q(id, type, level, topic, question, answer): one question. `type` is explain, scenario or tradeoff; the id is stable for
// ever (never reuse one). See docs/pack-authoring.md for the template and the checklist.
const q = (id, type, level, topic, question, answer) => ({ id, type, level, topic, question, answer });

export const PACKS = {
  // The first pack (v1 had the same six questions, without ids): a mixed review of consistent hashing and CAP.
  'system-design-week-1': {
    key: 'system-design-week-1',
    version: 1,
    name: 'System Design — Week 1',
    goal: 'Review the week: explain consistent hashing and CAP, and defend a trade-off in one or two minutes.',
    estimatedMinutes: 15,
    review: {
      status: 'draft', reviewed: '2026-11-08',
      sources: ['Karger et al., Consistent Hashing and Random Trees (1997)', 'Gilbert and Lynch, Brewer\'s conjecture and the feasibility of consistent, available, partition-tolerant web services (2002)', 'Kleppmann, Designing Data-Intensive Applications, chapters 5 and 6 and 9'],
      notes: 'The original six questions, unchanged. Owner review pending.',
    },
    questions: [
      q('wk1-chash-explain', 'explain', 'easy', 'Consistent hashing',
        'Explain consistent hashing and why distributed systems use it.',
        'Consistent hashing places both nodes and keys on a circular hash space, and each key belongs to the first node clockwise from it. When a node joins or leaves, only the keys in the neighbouring range move, roughly 1/N of them, instead of almost everything as with hash(key) mod N. Caches, sharded databases and load balancers use it so the cluster can grow or shrink without a mass reshuffle.'),
      q('wk1-vnodes-tradeoff', 'tradeoff', 'hard', 'Consistent hashing',
        'Why do consistent hashing implementations use virtual nodes?',
        'With one point per server, the ring splits unevenly and one server can take a much larger share of keys, and when a server dies all of its load lands on a single neighbour. Giving each server many virtual points spreads its keys around the ring, so load evens out and a failure is shared across many nodes. The trade-off is a bigger ring to store and update, and more metadata to keep consistent.'),
      q('wk1-modn-scenario', 'scenario', 'hard', 'Consistent hashing',
        'Your cache cluster uses hash(key) mod N and has 10 nodes. You add an 11th and the database is flooded with misses. What happened, and how do you fix it?',
        'Changing N changes the result of the modulo for most keys, so about 90 percent of keys suddenly map to a different node and miss the cache. The fix is consistent hashing, where adding a node only moves the keys that fall in its new range, roughly 1/11 of them. You can also warm the new node gradually and let the database be protected by request coalescing or rate limits during the change.'),
      q('wk1-cap-explain', 'explain', 'easy', 'CAP theorem',
        'State the CAP theorem and what partition tolerance means.',
        'When a network partition separates nodes of a distributed data store, it can stay consistent, meaning every read sees the latest write, or stay available, meaning every request gets a response, but not both. Partition tolerance means the system keeps working despite messages being lost or delayed between nodes. Because partitions cannot be ruled out in real networks, the practical choice is between consistency and availability while a partition lasts.'),
      q('wk1-cart-scenario', 'scenario', 'hard', 'CAP theorem',
        'A shopping service runs in two regions and the link between them goes down. Would you choose consistency or availability for the cart, and for payments?',
        'For the cart I would favour availability: let shoppers keep adding items in each region and merge the carts afterwards, because a stale or briefly diverged cart is a small cost and a refused request loses a sale. For payments I would favour consistency: reject or delay the charge rather than risk charging twice or overspending, because correctness matters more than answering immediately. Different parts of one product can make different choices.'),
      q('wk1-cpap-tradeoff', 'tradeoff', 'hard', 'CAP theorem',
        'Compare a CP and an AP system, and how you would decide between them for a new service.',
        'A CP system refuses or delays some requests during a partition to keep data correct, which suits money, inventory and anything that must not conflict. An AP system keeps answering and reconciles later, using ideas such as last-write-wins, vector clocks or CRDTs, which suits feeds, carts and caches where temporary staleness is acceptable. I would decide by asking what a wrong answer costs compared with no answer, and remember that outside a partition the real trade-off is latency against consistency.'),
    ],
  },

  'system-design-consistent-hashing': {
    key: 'system-design-consistent-hashing',
    version: 1,
    name: 'System Design — Consistent Hashing',
    goal: 'Explain how a hash ring finds a key and what happens when nodes join, fail or get hot.',
    estimatedMinutes: 15,
    review: {
      status: 'draft', reviewed: '2026-11-08',
      sources: ['Karger et al., Consistent Hashing and Random Trees (1997)', 'DeCandia et al., Dynamo: Amazon\'s Highly Available Key-value Store (2007)', 'Thaler and Ravishankar, Using name-based mappings to increase hit rates (1998), for rendezvous hashing', 'Mirrokni, Thorup and Zadimoghaddam, Consistent Hashing with Bounded Loads (2016)'],
      notes: 'Check: the 1/N figure assumes balanced ranges; the replica-placement answer follows Dynamo and Cassandra (distinct physical nodes, ideally across racks or zones).',
    },
    questions: [
      q('ch-modn', 'explain', 'easy', 'Hash rings',
        'What problem does consistent hashing solve that hash(key) mod N does not?',
        'With hash(key) mod N, changing the number of nodes changes the answer for almost every key, so adding or removing one server remaps most of the data and empties the caches. Consistent hashing puts keys and nodes on the same ring and gives each key to the next node clockwise, so a node joining or leaving only moves the keys in its own range, roughly 1/N of the total. The cluster can change size without a mass reshuffle.'),
      q('ch-lookup', 'explain', 'easy', 'Hash rings',
        'Walk me through how a key is looked up on a consistent hash ring.',
        'Hash the key onto the ring, for example a space from 0 to 2^32 minus 1. Keep the nodes\' positions in a sorted structure and binary-search for the first position at or after the key\'s hash, wrapping to the first node if you pass the end. That node owns the key, and the lookup costs O(log N) in the number of ring positions. Adding a node means inserting its position and moving only the keys between it and its predecessor.'),
      q('ch-skew', 'scenario', 'hard', 'Load balance',
        'A ring has three nodes and one of them holds far more keys than the others. What is going on, and how do you fix it?',
        'With a single point per node the arcs between positions are random, so one node can own a much larger arc than the others. The usual fix is virtual nodes: place each physical server at many points, often 100 or more, so its share averages out. You can also give bigger machines more virtual nodes in proportion to their capacity. The cost is a larger ring to store, update and search.'),
      q('ch-failure', 'scenario', 'hard', 'Failure handling',
        'Node 3 of 10 in your cache ring crashes. What happens to its keys, and how do you protect its neighbour and the database?',
        'Its keys now map to the next node clockwise, so those lookups miss and go to the database, and with one point per node that single neighbour takes the whole load and can fail in turn. Virtual nodes spread the dead node\'s ranges across many survivors, so no one is overwhelmed. Add replicas or a warm standby, rate-limit and coalesce database reads while the cache refills, and avoid removing the node from the ring on a brief blip.'),
      q('ch-replicas', 'scenario', 'hard', 'Replication',
        'You use consistent hashing for a store with replication factor 3. How are the replicas chosen, and what happens when a node joins?',
        'A key\'s replicas are the next three distinct physical nodes clockwise from its position, skipping extra virtual points of the same machine and ideally spreading across racks or zones. When a node joins it takes over ranges from its neighbours, so it must stream that data before serving it, while the old owners keep serving until the transfer is done. Techniques such as hinted handoff and read repair cover writes that arrive meanwhile.'),
      q('ch-rendezvous', 'tradeoff', 'hard', 'Alternatives',
        'Would you pick a consistent hash ring or rendezvous (highest-random-weight) hashing to assign keys to nodes, and why?',
        'Both move only about 1/N of the keys when nodes change. Rendezvous hashing scores every node with hash(key, node) and picks the highest, which is simple and balances well without virtual nodes, but each lookup costs O(N). A ring needs a sorted structure and virtual nodes for balance, but looks up in O(log N). For a small cluster rendezvous hashing is often simpler; for a large one the ring is usually cheaper per lookup.'),
      q('ch-hotkey', 'tradeoff', 'hard', 'Hot keys',
        'One celebrity profile gets most of the traffic and its node is overloaded, even though keys are spread evenly. Does consistent hashing help, and what would you do?',
        'No: hashing balances the number of keys, not the request volume per key, so one very hot key still lands on one node. Put a cache or replicas in front of it, serve it from several nodes by splitting it into sub-keys with a random suffix, and coalesce duplicate requests. Each option adds staleness or complexity, so apply them only to the few keys that are actually hot, and consider load-bounded variants of consistent hashing if skew is general.'),
    ],
  },

  'system-design-cap-consistency': {
    key: 'system-design-cap-consistency',
    version: 1,
    name: 'System Design — CAP and Consistency',
    goal: 'State CAP precisely, choose between consistency and availability for a real feature, and explain quorums and conflict handling.',
    estimatedMinutes: 15,
    review: {
      status: 'draft', reviewed: '2026-11-08',
      sources: ['Gilbert and Lynch (2002), Brewer\'s conjecture and the feasibility of consistent, available, partition-tolerant web services', 'Brewer, CAP twelve years later: how the "rules" have changed (2012)', 'Abadi, Consistency tradeoffs in modern distributed database system design (PACELC, 2012)', 'Kleppmann, Designing Data-Intensive Applications, chapters 5, 7 and 9', 'DeCandia et al., Dynamo (2007), for quorums, sloppy quorums and vector clocks'],
      notes: 'Check the PACELC classification of named databases before quoting any in an interview; the answers here stay generic on purpose.',
    },
    questions: [
      q('cap-precise', 'explain', 'easy', 'CAP theorem',
        'State the CAP theorem precisely, and say what "consistency" means in it.',
        'In a distributed system that can suffer network partitions, you cannot guarantee both consistency and availability at the same time. Here consistency means linearizability: every read returns the most recent completed write, as if there were one copy. Availability means every request to a working node gets a non-error response. This is not the same word as the C in ACID, which is about a transaction keeping the database valid.'),
      q('cap-misleading', 'explain', 'easy', 'CAP theorem',
        'Why is "pick two of consistency, availability and partition tolerance" a misleading summary?',
        'You do not get to opt out of partitions, because networks fail whether you plan for them or not. So the real choice only arises while a partition is happening: stay consistent and refuse some requests, or stay available and risk stale or conflicting data. When there is no partition you can have both. The summary also hides that consistency and availability are degrees, not switches.'),
      q('cap-profile', 'scenario', 'hard', 'CAP theorem',
        'Two data centres lose connectivity while users keep updating their profiles on both sides. What does a CP design do, and what does an AP design do?',
        'A CP design keeps one side authoritative, usually the one holding a majority, and rejects or delays writes on the other side, so there are no conflicts but some users get errors. An AP design accepts writes on both sides and reconciles when the link returns, so everyone is served but the same profile can have two versions that must be merged. The right choice depends on whether an error or a stale or conflicting profile is worse for the product.'),
      q('cap-quorum', 'explain', 'hard', 'Quorums',
        'What do quorum reads and writes with R + W > N give you, and what do they not give you?',
        'With N replicas, a write acknowledged by W of them and a read that asks R of them must overlap in at least one replica when R + W > N, so the read can see the latest acknowledged write. You tune R and W to favour read speed or write speed. It is not full linearizability: concurrent writes, sloppy quorums with hinted handoff, failed writes that partly applied, and clock problems can still return stale or conflicting values.'),
      q('cap-conflicts', 'tradeoff', 'hard', 'Eventual consistency',
        'Replicas can diverge under eventual consistency. How do you resolve conflicting writes, and what does each approach cost?',
        'Last-write-wins is simple but silently drops updates and depends on clocks. Version vectors keep concurrent versions so the application or user merges them, which is correct but pushes work to the caller. CRDTs merge automatically for types designed for it, such as counters and sets, but limit what you can model. You can also avoid conflicts by routing all writes for an item to one owner, at the cost of availability for that item.'),
      q('cap-models', 'scenario', 'hard', 'Choosing a model',
        'You are designing a bank transfer service and a social media feed. Which consistency model would you choose for each, and why?',
        'For transfers I would choose strong consistency with transactions, accepting higher latency and refusing requests during a partition, because a wrong balance is far worse than a delayed answer. For the feed I would choose eventual consistency, because a post appearing a few seconds late is harmless and availability and low latency matter more. The decision is about the cost of a wrong or stale answer for each feature, not about the whole system.'),
      q('cap-pacelc', 'tradeoff', 'hard', 'Beyond CAP',
        'What does PACELC add to CAP?',
        'PACELC says that if there is a partition, you choose between availability and consistency, as in CAP, but else, in normal operation, you still choose between latency and consistency. Replicating data to keep copies in step takes time, so stronger consistency costs latency even when nothing is broken. It makes the trade-off visible all the time, not only during failures, which is why systems are described by both halves.'),
    ],
  },
};

export const PACK_KEYS = Object.keys(PACKS);

// A pack key is valid only if it is exactly one we ship (no matching by prefix, no inherited object keys).
export const isValidPackKey = (key) => typeof key === 'string' && Object.prototype.hasOwnProperty.call(PACKS, key);
export const getPack = (key) => (isValidPackKey(key) ? PACKS[key] : null);

// A Study Hub plan ID is a UUID. Anything else is not used.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isValidPlanId = (id) => typeof id === 'string' && UUID.test(id);

// Where "Back to study plan" goes. Built from the trusted origin for this environment and a validated plan ID: nothing else.
export function studyHubPlanUrl(planId, origin = studyHubOrigin()) {
  return isValidPlanId(planId) ? `${origin}/plans/${planId.toLowerCase()}` : null;
}

// What goes back to Study Hub about a finished linked session: counts only, never answers (Study Hub records it on the plan;
// docs/study-hub-integration.md, "Practice results"). null when nothing was answered, so there is nothing worth recording.
export function practiceReport(record) {
  if (!record || !record.results?.length) return null;
  const marks = (m) => record.results.filter((r) => r.mark === m).length;
  const cap = (n) => Math.max(0, Math.min(100, n));
  return {
    session: String(record.id),
    questions: cap(Math.max(record.total || 0, record.results.length)),
    answered: cap(record.results.filter((r) => outcomeOf(r).key === 'answered').length),
    got: cap(marks('got')),
    partly: cap(marks('partly')),
    missed: cap(marks('missed')),
  };
}

// "Back to study plan" after a linked session: the plan's address, plus the practice report when there is one.
export function studyHubReturnUrl(planId, packKey, report, origin = studyHubOrigin()) {
  const base = studyHubPlanUrl(planId, origin);
  if (!base || !report || !isValidPackKey(packKey)) return base;
  const params = new URLSearchParams({ practised: packKey, session: report.session });
  for (const k of ['questions', 'answered', 'got', 'partly', 'missed']) params.set(k, String(report[k]));
  return `${base}?${params}`;
}

// Read a link's query string. Returns:
//   { status: 'none' }                                   no pack in the link (ordinary standalone visit)
//   { status: 'unknown-pack', packKey }                  a pack key we do not have
//   { status: 'ok', pack, planId }                       planId is a valid lower-case UUID, or '' if missing or invalid
//   (and `planProblem: true` when a plan value was given but is not a valid UUID)
export function parseLink(search) {
  let params;
  try { params = new URLSearchParams(search); } catch { return { status: 'none' }; }
  if (!params.has('pack')) return { status: 'none' };
  const packKey = params.get('pack') || '';
  const pack = getPack(packKey);
  if (!pack) return { status: 'unknown-pack', packKey: packKey.slice(0, 60) };
  const rawPlan = params.get('plan');
  const valid = isValidPlanId(rawPlan);
  return { status: 'ok', pack, planId: valid ? rawPlan.toLowerCase() : '', planProblem: Boolean(rawPlan) && !valid };
}

// Which of the user's sets is this pack? By its key first (survives renaming); otherwise a set that has the
// pack's name and no key yet (made by hand or by an import) so it is not duplicated. Returns the set or undefined.
export function findPackSet(sets, pack) {
  return sets.find((s) => s.packKey === pack.key) || sets.find((s) => !s.packKey && normalize(s.name) === normalize(pack.name));
}

/* ---------- Putting a pack into a library, and updating it ---------- */
// Each installed question remembers `packQuestionId` (which pack question it came from) and `packHash` (a fingerprint of
// what was installed). The set remembers `packKey`, `packVersion` and `packSeen` (every pack question ID it has ever had, so
// a question the person deleted is not brought back). A question counts as "edited by the person" when its content no longer
// matches its fingerprint; sets from before IDs existed have no fingerprint, so their questions are always treated as edited
// and are never overwritten.

// A short fingerprint of a question's content (FNV-1a over question, answer, topic and level, trimmed).
export function questionHash(item) {
  const text = [item.question, item.answer, item.topic, item.level].map((v) => String(v || '').trim()).join('\u0001');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

// What putting `pack` into `set` would do. `set` may be undefined (nothing installed yet).
//   add         pack questions the set does not have (and never had)
//   refresh     questions the person never edited whose pack content has improved
//   keptEdited  questions the person edited that the pack has since changed (left exactly as written)
//   attach      existing questions that match a pack question by ID or text but carry no ID yet
export function planPack(set, pack) {
  const have = set ? set.questions : [];
  const seen = new Set(set?.packSeen || []);
  const plan = { add: [], refresh: [], keptEdited: [], attach: [] };
  for (const pq of pack.questions) {
    const match = have.find((x) => x.packQuestionId === pq.id) || have.find((x) => normalize(x.question) === normalize(pq.question));
    if (!match) { if (!seen.has(pq.id)) plan.add.push(pq); continue; }
    if (!match.packQuestionId) plan.attach.push({ match, pq });
    const shipped = questionHash(pq);
    if (questionHash(match) === shipped) continue; // already the same
    const untouched = Boolean(match.packHash) && questionHash(match) === match.packHash;
    if (untouched) plan.refresh.push({ match, pq }); else plan.keptEdited.push({ match, pq });
  }
  return plan;
}

// The state of a pack in a library, for the banner: 'missing' (not there), 'adoptable' (a set with the pack's name but no
// key), 'update' (installed, and a newer version has something to add or refresh), or 'ready'.
export function packStatus(sets, pack) {
  const set = findPackSet(sets, pack);
  if (!set) return { state: 'missing', set: null, plan: planPack(null, pack) };
  const plan = planPack(set, pack);
  if (set.packKey !== pack.key) return { state: 'adoptable', set, plan };
  return { state: plan.add.length || plan.refresh.length ? 'update' : 'ready', set, plan };
}

const installed = (pq) => ({ id: newId(), question: pq.question, answer: pq.answer, topic: pq.topic, level: pq.level, packQuestionId: pq.id, packHash: questionHash(pq) });

// Apply a pack to a COPY of the sets. A fresh or adopted set gets everything that is missing; an installed set is only changed
// when `update` is true. Never mutates `sets`, never deletes, never overwrites a question the person edited.
// Returns { sets, status: 'added' | 'adopted' | 'present' | 'updated', setId, plan, changed }.
export function applyPack(sets, pack, { update = false } = {}) {
  const next = clone(sets);
  let set = findPackSet(next, pack);
  let status;
  if (!set) { set = { ...createSet(pack.name), packKey: pack.key }; next.push(set); status = 'added'; }
  else if (set.packKey !== pack.key) { set.packKey = pack.key; status = 'adopted'; }
  else status = 'present';
  const plan = planPack(set, pack);
  const apply = status !== 'present' || update;
  if (!apply) return { sets, status: 'present', setId: set.id, plan, changed: false };
  for (const { match, pq } of plan.attach) {
    match.packQuestionId = pq.id;
    match.packHash = questionHash(match) === questionHash(pq) ? questionHash(pq) : null; // unknown origin: treated as edited
  }
  for (const { match, pq } of plan.refresh) {
    Object.assign(match, { question: pq.question, answer: pq.answer, topic: pq.topic, level: pq.level, packHash: questionHash(pq) });
  }
  for (const pq of plan.add) set.questions.push(installed(pq));
  set.packSeen = [...new Set([...(set.packSeen || []), ...pack.questions.map((x) => x.id)])];
  set.packVersion = pack.version;
  return { sets: next, status: status === 'present' ? 'updated' : status, setId: set.id, plan, changed: true };
}
