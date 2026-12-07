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
import { outcomeOf, finalAttempts } from './history.js';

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
  // ---------- Launch preparation (2026-11-28): five new packs, drafted for the owner's review ----------

  'system-design-caching': {
    key: 'system-design-caching',
    version: 1,
    name: 'System Design — Caching',
    goal: 'Choose a caching pattern, keep the cache honest when data changes, and protect the database when the cache fails.',
    estimatedMinutes: 15,
    review: {
      status: 'reviewed', reviewed: '2026-11-28',
      sources: ['Nishtala et al., Scaling Memcache at Facebook (NSDI 2013): leases, thundering herds, invalidation', 'AWS whitepaper, Database Caching Strategies Using Redis (2021)', 'RFC 9111, HTTP Caching (2022)'],
      notes: 'Drafted by Claude; reviewed and approved by the owner on 2026-11-28. Check: the stampede answer (leases follow the Memcache paper); the cache-aside race is the classic delete-then-stale-fill case.',
    },
    questions: [
      q('cache-aside', 'explain', 'easy', 'Patterns',
        'Explain cache-aside, and how it differs from write-through caching.',
        'In cache-aside the application reads the cache first; on a miss it reads the database, puts the result in the cache and returns it. On a write it updates the database and deletes the cached entry. In write-through every write goes to the cache and the database together, so the cache is always warm for written data but every write pays for both, and data that is never read still fills the cache. Cache-aside is the common default because the cache only holds what is actually read.'),
      q('cache-eviction', 'explain', 'easy', 'Eviction',
        'Your cache is full. How do LRU and LFU decide what to evict, and when is each a better fit?',
        'LRU evicts the entry that was used least recently, so it adapts quickly when the popular set changes, but one large scan can push out everything that was genuinely hot. LFU evicts the entry used least often, which protects long-lived favourites but is slow to forget items that were popular yesterday unless counts decay. Many caches use an approximation of either, such as sampled LRU, and a TTL on top so stale data ages out anyway.'),
      q('cache-stale', 'scenario', 'hard', 'Consistency',
        'Users sometimes see an old profile picture for minutes after changing it, even though you delete the cache entry on every update. What could be happening?',
        'A classic race: a reader misses, reads the old value from the database, then the writer updates the database and deletes the key, and only then does the slow reader put the old value back, where it stays until its TTL. Replicas can cause the same thing if the refill reads from a lagging replica. Fixes include a short TTL as a safety net, leases or version checks so a stale fill is rejected, delaying a second delete, or reading the primary right after a write.'),
      q('cache-stampede', 'scenario', 'hard', 'Failure handling',
        'A very popular key expires and thousands of requests hit the database at once. How do you stop this cache stampede?',
        'Make sure only one request rebuilds the value while the others wait or are served the old one. Options: a lock or lease per key so one caller refills it, serving stale data briefly while a single background refresh runs, and adding random jitter to TTLs so many keys do not expire together. For keys that are always hot, refresh them before they expire. Also protect the database itself with request coalescing and rate limits, because a cold cache after a restart causes the same flood.'),
      q('cache-down', 'scenario', 'hard', 'Failure handling',
        'The cache cluster goes down completely. What happens to the rest of the system, and how should you have designed for it?',
        'Every request now falls through to the database, which was sized for the cache\'s miss rate, so it can overload and turn a cache outage into a full outage. Design for it: treat the cache as optional, with timeouts and a circuit breaker so slow cache calls fail fast, shed or rate-limit load in front of the database, and keep enough database headroom or replicas for a degraded mode. When the cache comes back, warm it gradually rather than letting all clients refill it at once.'),
      q('cache-layers', 'tradeoff', 'hard', 'Where to cache',
        'Where would you cache for a read-heavy product page: the browser, a CDN, an application cache or the database? What are the trade-offs?',
        'Closer to the user is faster and cheaper but harder to invalidate. Browser and CDN caching with Cache-Control headers remove whole requests, which suits public, slowly changing content such as images and the page shell; invalidation relies on TTLs, versioned URLs or CDN purges. An application cache such as Redis holds computed data and personalised fragments and can be invalidated precisely. The database\'s own buffer cache helps every query but saves no round trip. A good design layers them and keeps per-user data out of shared caches.'),
      q('cache-when-not', 'tradeoff', 'easy', 'Patterns',
        'When would you decide not to add a cache at all?',
        'When the data changes on almost every read, when correctness requires the latest value (balances, stock counts at checkout), or when the real problem is a slow query that an index or better data model would fix. A cache adds a second copy that can be stale, a new failure mode and operational cost. Measure first: if the hit rate would be low or the database is not the bottleneck, a cache adds complexity without much gain.'),
    ],
  },

  'system-design-message-queues': {
    key: 'system-design-message-queues',
    version: 1,
    name: 'System Design — Message Queues',
    goal: 'Explain delivery guarantees, design idempotent consumers, keep ordering where it matters and handle failures with retries and dead-letter queues.',
    estimatedMinutes: 15,
    review: {
      status: 'reviewed', reviewed: '2026-11-28',
      sources: ['Apache Kafka documentation, Design: message delivery semantics', 'Kleppmann, Designing Data-Intensive Applications, chapter 11 (stream processing)', 'Amazon SQS Developer Guide: visibility timeout, FIFO queues and dead-letter queues'],
      notes: 'Drafted by Claude; reviewed and approved by the owner on 2026-11-28. Check: the exactly-once answer is deliberately cautious (effectively-once within one system, idempotency at the edges).',
    },
    questions: [
      q('mq-why', 'explain', 'easy', 'Basics',
        'Why put a message queue between two services instead of calling the second service directly?',
        'A queue decouples them in time and in load: the producer can carry on when the consumer is slow or down, bursts are absorbed and worked off at the consumer\'s pace, and you can add consumers to scale out. It also lets several consumers react to one event. The costs are an extra system to run, eventual rather than immediate results, harder debugging across the hop, and having to deal with duplicates and ordering yourself.'),
      q('mq-semantics', 'explain', 'easy', 'Delivery guarantees',
        'Explain at-most-once, at-least-once and exactly-once delivery.',
        'At-most-once means a message is never redelivered, so a crash can lose it; you acknowledge before processing. At-least-once means it is redelivered until acknowledged, so nothing is lost but a consumer that crashes after processing and before acknowledging sees it again; you acknowledge after processing. Exactly-once end to end is hard: systems such as Kafka transactions give it within their own boundaries, and elsewhere you get the same effect with at-least-once delivery plus idempotent processing.'),
      q('mq-idempotent', 'scenario', 'hard', 'Idempotency',
        'Your payment consumer sometimes charges a customer twice because a message is redelivered. How do you fix it?',
        'Make the consumer idempotent. Give each message a unique ID, ideally an idempotency key from the original request, and record processed IDs in the same transaction as the side effect, for example a unique constraint on the payment\'s idempotency key, so a redelivered message finds the record and does nothing. Pass the same key to the payment provider, since most support idempotency keys. Do not rely on the broker never redelivering: retries, rebalances and timeouts all cause duplicates.'),
      q('mq-ordering', 'scenario', 'hard', 'Ordering',
        'Order events for the same order must be processed in sequence, but you need many consumers in parallel. How do you get both?',
        'Order only within a key. Partition the topic by order ID, as Kafka does with keyed messages or SQS FIFO with a message group ID: all events for one order go to one partition, which is read by one consumer at a time, while different orders are processed in parallel. Keep per-key work in order inside the consumer too, and be careful with retries: retrying one message later can let the next one overtake it, so either block that key or carry a version number and ignore older updates.'),
      q('mq-dlq', 'scenario', 'easy', 'Failure handling',
        'One malformed message makes your consumer crash every time it is delivered. What happens, and what should the design include?',
        'With at-least-once delivery the message keeps coming back, so the consumer crash-loops and everything behind it on that partition or queue stalls: a poison message. The design needs a retry limit with backoff, after which the message goes to a dead-letter queue with the error, plus an alert and a way to inspect, fix and replay it. Validate messages early and catch errors per message, so one bad message cannot stop the rest.'),
      q('mq-backpressure', 'tradeoff', 'hard', 'Scaling',
        'Consumers are falling behind and the queue is growing by millions of messages. What are your options, and their trade-offs?',
        'First find out whether this is a spike or a steady overload, from lag and throughput. Options: add consumers, which only helps up to the number of partitions and if downstream systems can take the load; make each consumer faster with batching; shed or sample low-value messages; or slow producers down with backpressure or rate limits. Watch message retention: if lag outgrows it, data is lost. Long-term, plan partitions and consumer capacity for peak load, and alert on lag before it becomes an incident.'),
      q('mq-queue-vs-log', 'tradeoff', 'hard', 'Choosing a system',
        'Compare a traditional queue such as RabbitMQ or SQS with a log such as Kafka. When would you choose each?',
        'A queue hands each message to one consumer and deletes it once acknowledged, with per-message acknowledgement, retries and routing; it suits task distribution where order across messages matters little. A log keeps messages for a retention period in ordered partitions, consumers track their own offsets, and many consumer groups can read or replay the same stream; it suits event streams, several independent readers and rebuilding state. Logs give ordering per partition and replay; queues give simpler per-message work handling.'),
    ],
  },

  'system-design-rate-limiting': {
    key: 'system-design-rate-limiting',
    version: 1,
    name: 'System Design — Rate Limiting',
    goal: 'Pick a rate-limiting algorithm, make it work across many servers, and decide where it belongs and how clients should react.',
    estimatedMinutes: 15,
    review: {
      status: 'reviewed', reviewed: '2026-11-28',
      sources: ['Stripe engineering blog, Scaling your API with rate limiters (2017)', 'Cloudflare blog, How we built rate limiting capable of scaling to millions of domains (2017): the sliding window counter', 'RFC 6585 (429 Too Many Requests) and RFC 9110 (Retry-After)'],
      notes: 'Drafted by Claude; reviewed and approved by the owner on 2026-11-28. Check: the sliding-window counter formula and the Redis atomicity answer (INCR with EXPIRE, or a Lua script).',
    },
    questions: [
      q('rl-why', 'explain', 'easy', 'Basics',
        'Why do APIs rate limit, and what should a client receive when it is limited?',
        'To protect the service from overload, keep one client from starving the others, limit abuse such as credential stuffing or scraping, and control cost. A limited client should get HTTP 429 Too Many Requests, ideally with a Retry-After header and headers showing its limit and what is left, so it can slow down. Well-behaved clients then retry with exponential backoff and jitter instead of hammering the API immediately.'),
      q('rl-token-bucket', 'explain', 'easy', 'Algorithms',
        'Explain the token bucket algorithm.',
        'Each client has a bucket that holds up to B tokens and is refilled at a steady rate of R tokens per second. A request takes a token; if the bucket is empty it is rejected or delayed. So a client can burst up to B requests at once but averages at most R per second over time. It only needs two numbers per client, the token count and the last refill time, and refilling can be computed lazily when a request arrives.'),
      q('rl-windows', 'tradeoff', 'hard', 'Algorithms',
        'Compare a fixed window counter with a sliding window for limiting 100 requests per minute.',
        'A fixed window counts requests per calendar minute and resets at the boundary: cheap, but a client can send 100 at 12:00:59 and 100 more at 12:01:00, 200 in two seconds. A sliding window log stores every request time and counts the last 60 seconds: exact but memory-hungry. The sliding window counter is the usual compromise: weight the previous minute\'s count by how much of it still overlaps the window and add the current count, which is nearly exact with two counters per client.'),
      q('rl-distributed', 'scenario', 'hard', 'Distributed limits',
        'You have 20 API servers behind a load balancer. How do you enforce one limit of 1,000 requests per minute per customer across all of them?',
        'Keep the counters in a shared, fast store such as Redis, keyed by customer and window, and update them atomically: INCR with an expiry, or a small Lua script that checks and updates in one step so two servers cannot both let the last request through. Add timeouts and decide what happens if the store is down, usually fail open for a while. For very high traffic, servers can hold local allowances and sync with the central store periodically, trading a little accuracy for less load.'),
      q('rl-where', 'tradeoff', 'easy', 'Placement',
        'Where should rate limiting live: in the API gateway, in each service, or in the client?',
        'Usually in layers. The gateway or edge applies broad per-client and per-IP limits before traffic costs anything, which also blocks simple abuse. Individual services add limits that protect their own scarce resources, such as an expensive search endpoint or a database. Client-side limiting is a courtesy that reduces wasted calls but can never be trusted, since a client can ignore it. Keep the rules visible to clients through documentation and response headers.'),
      q('rl-fairness', 'scenario', 'hard', 'Fairness',
        'One large customer\'s batch job uses all your capacity every night and slows everyone else down. How do you handle it with rate limiting?',
        'Limit per customer, not just globally, and give each customer a quota based on their plan, so one tenant cannot take everything. Separate expensive batch traffic from interactive traffic, for example with its own lower-priority limit, queue or endpoint, so batch work slows down first. Concurrency limits protect against a few very slow requests as well as many fast ones. Talk to the customer too: a bulk export API or an off-peak window may serve them better than raising the limit.'),
      q('rl-login', 'scenario', 'easy', 'Abuse',
        'Attackers are trying thousands of passwords against your login endpoint. How would you use rate limiting here?',
        'Limit login attempts per account and per IP address, because attackers spread attempts across many IPs or many accounts. After a few failures, slow down further attempts or require a CAPTCHA rather than locking the account outright, since a lockout lets an attacker block real users. Return the same error whether the email exists or not, log and alert on spikes, and pair it with protections such as breached-password checks and two-factor authentication.'),
    ],
  },

  'behavioural-star': {
    key: 'behavioural-star',
    version: 1,
    name: 'Behavioural — STAR Stories',
    goal: 'Answer common behavioural questions with a clear STAR story: a specific situation, your own actions, and a measurable result.',
    estimatedMinutes: 15,
    review: {
      status: 'reviewed', reviewed: '2026-11-28',
      sources: ['The STAR method (Situation, Task, Action, Result) as described in common interview guidance, for example Amazon\'s published interview preparation pages', 'McDowell, Cracking the Coding Interview, the behavioural questions chapter'],
      notes: 'Drafted by Claude; reviewed and approved by the owner on 2026-11-28. These reference answers describe what a strong answer contains, with a short example, since the real story must be the person\'s own.',
    },
    questions: [
      q('star-structure', 'explain', 'easy', 'Structure',
        'How do you structure an answer to a "tell me about a time" question?',
        'Use STAR: one or two sentences of Situation for context, then the Task you were responsible for. Spend most of the answer on the Action, what you did in the first person and why you chose it. Finish with the Result, with numbers where possible, and what you learned. Keep it to about two minutes. A weak answer spends most of its time on background, says "we" throughout, and ends without a result.'),
      q('star-failure', 'scenario', 'easy', 'Failure',
        'Tell me about a time you failed.',
        'Pick a real failure that mattered, not a disguised strength. Briefly set the scene, then own your part plainly: what you decided, what you missed and why. Spend the most time on what you did next to recover and limit the damage, and on what you changed afterwards, such as a new check or habit, ideally with evidence it worked later. Interviewers look for ownership without excessive self-blame, and for learning that changed your behaviour.'),
      q('star-conflict', 'scenario', 'hard', 'Conflict',
        'Tell me about a time you disagreed with a colleague or your manager.',
        'Choose a disagreement about something that mattered, such as a design or a priority, not a personality clash. Show that you understood their view first, then how you made your case with data or a small experiment rather than authority, and how the decision was made. A strong answer includes either changing your mind for good reasons, or disagreeing and committing once decided. Finish with the result and how the working relationship held up.'),
      q('star-influence', 'scenario', 'hard', 'Influence',
        'Describe a time you had to influence people you had no authority over.',
        'Show a deliberate approach: you worked out what the other team cared about, framed your proposal in their terms, brought evidence, found an early ally, and made the first step small and low-risk, for example a pilot. Mention a setback and how you adapted, which makes the story credible. End with the concrete outcome, such as the change being adopted and what it achieved, and what you would do differently.'),
      q('star-ambiguity', 'scenario', 'hard', 'Ambiguity',
        'Tell me about a project where the goal or requirements were unclear.',
        'Describe how you created clarity rather than waiting for it: talking to users or stakeholders to find the real problem, writing down assumptions and a definition of done, agreeing priorities, and delivering a first version early to learn from it. Show how you handled requirements changing along the way. A strong result shows the right thing was built, not just that something shipped, and what the early feedback changed.'),
      q('star-prioritise', 'tradeoff', 'hard', 'Prioritisation',
        'Tell me about a time you had to choose between two important pieces of work.',
        'Make the trade-off explicit: what each option was worth, what it would cost, and what would happen if it waited. Explain the criteria you used, such as customer impact, deadlines or risk, who you consulted, and how you told the people whose work was deprioritised. A strong answer shows the reasoning held up, or what you learned if it did not, rather than claiming you simply did both by working longer hours.'),
      q('star-weak-answers', 'tradeoff', 'easy', 'Structure',
        'Should a behavioural answer be about a team success or about your own contribution, and how do you balance the two?',
        'Interviewers are assessing you, so the story must make your own actions clear: say "I" for what you did and "we" only for the team\'s shared work. Credit others honestly, but do not hide behind them. Equally, do not claim the whole team\'s result as yours. A good balance is one sentence on the team effort and most of the answer on your decisions, your actions and the difference they made.'),
    ],
  },

  'engineering-leadership': {
    key: 'engineering-leadership',
    version: 1,
    name: 'Engineering Leadership',
    goal: 'Handle the leadership questions an engineering manager or lead meets beyond people management: change, direction, scaling and trust.',
    estimatedMinutes: 15,
    review: {
      status: 'reviewed', reviewed: '2026-11-28',
      sources: ['Fournier, The Manager\'s Path (2017)', 'Larson, An Elegant Puzzle: Systems of Engineering Management (2019)', 'Skelton and Pais, Team Topologies (2019)'],
      notes: 'Drafted by Claude; reviewed and approved by the owner on 2026-11-28. Written not to repeat the Demo: Engineering Manager set (no one-to-ones, hiring, underperformance, tech debt or incidents here).',
    },
    questions: [
      q('lead-direction', 'explain', 'easy', 'Technical direction',
        'How do you make big technical decisions that affect several teams?',
        'Use a lightweight, written process: a design document or RFC that states the problem, the options considered and the trade-offs, shared early with the people affected and with time for comments. Be clear about who decides and by when, so discussion does not drag on. Record the decision and its reasoning, for example as an architecture decision record. The goal is good decisions people understand and support, not consensus on everything.'),
      q('lead-split-team', 'scenario', 'hard', 'Scaling teams',
        'Your team has grown from 6 to 14 engineers and things are slowing down. How do you decide whether and how to split it?',
        'Look for the signs first: long stand-ups, unclear ownership, everyone needing context on everything, and work waiting on a few people. Split along ownership boundaries that keep each team as independent as possible, such as a product area or a service, rather than by skill, so teams can ship without constant coordination. Each new team needs a clear mission, a lead and its own backlog. Plan how shared code and on-call are handled, and involve the team in the design so the change is understood.'),
      q('lead-build-buy', 'tradeoff', 'hard', 'Technical direction',
        'How do you decide whether to build something in-house or buy a vendor product?',
        'Start with whether it is core to what makes the product different: build what differentiates you, buy what is commodity, such as authentication, payments or monitoring. Compare total cost over a few years, including the engineers to build and maintain it, against licence and integration costs. Weigh time to market, the vendor\'s lock-in, security and data handling, and an exit plan if the vendor fails. Make the decision reversible where you can, and write down the reasoning.'),
      q('lead-burnout', 'scenario', 'hard', 'Team health',
        'After months of deadline pressure your team is visibly burnt out. What do you do?',
        'Act on it as a real risk, not a mood. Talk to people individually to understand what is driving it, then reduce the load: cut or move scope with stakeholders, protect time for rest and recovery, and stop the practices that caused it, such as constant weekend work. Explain upwards what continuing would cost in attrition and quality. Then fix the planning that led there, for example more realistic estimates and buffer, and check in over the following weeks.'),
      q('lead-reorg', 'scenario', 'hard', 'Leading change',
        'You have to announce a reorganisation that your team does not want. How do you lead them through it?',
        'Understand the reasons well enough to explain them honestly, including what is not yet decided. Tell the team directly and early, before rumours, and speak to the most affected people one to one first. Acknowledge what they lose, answer questions plainly, and avoid pretending to agree with everything if you raised concerns. Then focus on what helps them: clear new responsibilities, a plan for the transition, and regular check-ins to fix problems as they show up.'),
      q('lead-promotion', 'tradeoff', 'easy', 'Growing people',
        'How do you decide whether an engineer is ready to be promoted to senior?',
        'Use the written expectations for the level and look for sustained evidence that they already work at it, not potential alone: owning ambiguous problems end to end, technical judgement others rely on, and raising the people around them. Gather examples over months and input from peers and partners, not only your own view. If they are not ready, be specific about the gaps and give them opportunities to show those skills, so the next decision is clear.'),
      q('lead-scope-push', 'scenario', 'easy', 'Working with product',
        'Product wants a feature in six weeks and your team estimates twelve. What do you do?',
        'Do not just agree or refuse. Find out what the six-week date protects, such as a launch or a customer commitment, then look for options together: cut the feature to the smallest version that meets that need, phase the rest, add people only if it really helps, or move the date. Make the trade-offs and risks explicit and agree in writing what will be delivered. Then track progress openly so a surprise never comes at the end.'),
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
// A question answered again counts once, by its final try (finalAttempts), so retries never inflate the counts.
export function practiceReport(record) {
  if (!record || !record.results?.length) return null;
  const results = finalAttempts(record.results);
  const marks = (m) => results.filter((r) => r.mark === m).length;
  const cap = (n) => Math.max(0, Math.min(100, n));
  return {
    session: String(record.id),
    questions: cap(Math.max(record.total || 0, results.length)),
    answered: cap(results.filter((r) => outcomeOf(r).key === 'answered').length),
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
