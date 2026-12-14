# Question bank

38 questions in five pillars. Ask one at a time. Show the candidate only the **Prompt**. Keep the rest hidden until feedback.

## How to read an entry

- **ID**: stable; never reuse or renumber one. `lead-` and `star-` IDs come unchanged from the InterviewPal packs `engineering-leadership` and `behavioural-star`. `demo-` IDs are new names for questions from the InterviewPal demo set (it had no IDs). `m2-` and `ai-` questions are new.
- **Level**: `M1` (Engineering Manager: 1–3 teams, manages engineers directly), `M2` (Senior Engineering Manager: a multi-team org, manages managers or leads), or `Both`. For a `Both` question in an M2 interview, expect the same pattern across several teams and through managers.
- **Type**: `explain`, `scenario` or `tradeoff`. It decides the kind of follow-up probe (see SKILL.md).
- **Assertion**: what must be true about the candidate to hire them. Score evidence for or against it.
- **Probes**: two ready follow-ups. Use one, or adapt it to what the candidate said.
- **Strong signals**: what an at-bar or better answer contains. Use them as a check, not a script: a strong answer can get there another way.

---

## Pillar 1: People & Org Leadership

### `demo-one-to-ones` · M1 · explain
**Assertion:** Uses one-on-ones to support and grow each report, not to collect status.
**Prompt:** How do you run an effective one-on-one?
**Probes:**
1. Tell me about a one-on-one where you learned something you would otherwise have missed. What did you do with it?
2. One of your reports keeps cancelling, or turns up with nothing to discuss. What do you change?

**Strong signals:**
- The report owns the agenda; status updates happen elsewhere.
- Follows up on what was promised and tracks themes over months.
- A real example where a one-on-one caught a problem early (someone about to leave, friction, a stalled growth goal).

### `demo-delegation` · M1 · explain
**Assertion:** Grows the team's capacity by handing off real ownership instead of doing the critical work personally.
**Prompt:** How do you delegate effectively?
**Probes:**
1. Tell me about something you delegated that started going wrong. When did you step in, and how?
2. What do you still do yourself that you should hand off, and why haven't you?

**Strong signals:**
- Delegates outcomes and decisions, not just tasks, and matches them to each person's growth.
- Agrees check-in points up front, so stepping in is coaching rather than taking over.
- Gives the credit to the person who did the work.

### `demo-hard-feedback` · Both · scenario
**Assertion:** Gives direct, specific feedback early and follows through until the behavior changes.
**Prompt:** Describe a time you gave difficult feedback.
**Probes:**
1. How did they react in the moment, and what did you say next?
2. What changed afterwards, and how did you know?

**Strong signals:**
- Names the behavior and its impact, not the person's character.
- Gave it promptly, not saved up for a review.
- Shows the outcome and how they checked it.

### `demo-underperformer` · M1 · explain
**Assertion:** Handles underperformance fairly and decisively: checks the causes, sets clear expectations, and acts when nothing improves.
**Prompt:** How do you handle an underperforming engineer?
**Probes:**
1. Walk me through the last time you did this. How long did it take, and how did it end?
2. Your team is quietly frustrated and covering for this person. How does that change your timeline?

**Strong signals:**
- Rules out unclear expectations, wrong role fit and personal problems first.
- Written, measurable goals with a time limit; HR involved at the right point.
- Willing to reach a hard outcome, and weighs the effect on the rest of the team.

### `demo-hiring` · M1 · explain
**Assertion:** Hires to a consistent, evidence-based bar and treats candidates well.
**Prompt:** How do you hire engineers?
**Probes:**
1. Tell me about a hire who did not work out. What did your process miss, and what did you change?
2. You need to fill a role fast and the best candidate is borderline. What do you do?

**Strong signals:**
- Defines the role and the signals before interviewing; structured questions and a scorecard.
- Debriefs on evidence, not gut feel; names a process change made after a bad hire.
- Holds the bar under time pressure, or names the risk they chose to accept.

### `lead-promotion` · Both · tradeoff
**Assertion:** Makes promotion calls on sustained evidence against written expectations, and handles a "not yet" well.
**Prompt:** How do you decide whether an engineer is ready to be promoted to senior?
**Probes:**
1. Change the situation: your strongest engineer will leave if they're not promoted this cycle, but the evidence is thin. What do you do?
2. Tell me about a promotion you pushed for that was turned down, or one you blocked. What happened next?

**Strong signals:**
- Uses the level guide and months of evidence, including peer and partner input.
- Keeps retention pressure separate from the promotion bar, and says what that choice costs.
- Gives specific gaps and real opportunities when the answer is no.

### `lead-burnout` · Both · scenario
**Assertion:** Treats team health as a delivery risk and fixes the cause, not only the symptoms.
**Prompt:** After months of deadline pressure your team is visibly burnt out. What do you do?
**Probes:**
1. Your director says the date cannot move. What do you cut, and how do you make that case?
2. Three months later, how do you know it worked, and what stops it happening again?

**Strong signals:**
- Talks to people one by one, then reduces the load (scope or date) rather than offering perks.
- Explains the cost upward in terms of attrition and quality.
- Fixes the planning that caused it, and checks back weeks later.

### `lead-reorg` · Both · scenario
**Assertion:** Leads people through unwanted change honestly, without hiding behind leadership or undermining it.
**Prompt:** You have to announce a reorganization that your team does not want. How do you lead them through it?
**Probes:**
1. You disagreed with the reorg yourself. What do you say when someone asks if you support it?
2. Your strongest engineer says they will leave over it. What do you do that week?

**Strong signals:**
- Tells the most affected people first, one-on-one, before the group hears it.
- Honest about what is decided and what is not; disagrees and commits without pretending.
- A concrete transition plan and regular check-ins.

### `demo-inclusive-team` · Both · explain
**Assertion:** Builds fair systems for hiring, voice and opportunity, and checks them with data.
**Prompt:** How do you build a team that is diverse and inclusive?
**Probes:**
1. Tell me about a pattern you noticed in who got opportunities on your team. What did you change?
2. How would you know your efforts are working, rather than just feeling good about them?

**Strong signals:**
- Concrete mechanisms: wider sourcing, structured interviews, rotating high-visibility work.
- Looks at who gets promotions, projects and speaking time, not only hiring numbers.
- A specific change they made and its result.

---

## Pillar 2: Execution, Reliability & Delivery Metrics

### `demo-incident` · Both · scenario
**Assertion:** Stays calm in an incident, restores service first, and turns it into lasting fixes without blame.
**Prompt:** Tell me about a production incident you led.
**Probes:**
1. What did you personally do during the incident, as opposed to the engineers on call?
2. Which follow-up action from the review did not get done, and what did that cost later?

**Strong signals:**
- Clear roles (incident lead, communications); restore first, root cause after.
- A blameless review with owned, tracked actions.
- Evidence the fixes worked: fewer repeats, faster detection or recovery.

### `demo-tech-debt` · M1 · tradeoff
**Assertion:** Treats technical debt as a business risk and wins agreed capacity for it with evidence.
**Prompt:** How do you balance technical debt against new features?
**Probes:**
1. Change the situation: the business asks you to pause all debt work for two quarters to hit a launch. What do you agree to, and what do you insist on?
2. Tell me about debt work you funded that did not pay off. What did you learn?

**Strong signals:**
- Makes the cost visible in terms others care about (incidents, lead time, onboarding time).
- Agrees a standing share of capacity and picks the debt that blocks important work.
- Knows which debt is fine to leave alone.

### `demo-team-metrics` · M1 · explain
**Assertion:** Measures a team with a balanced set of outcome, delivery and health signals, and uses them to learn, not to rank people.
**Prompt:** How do you measure the performance of your team?
**Probes:**
1. Tell me about a time a metric told you something was wrong before anyone said it. What did you do?
2. Someone starts gaming one of your metrics. How would you notice, and what would you do?

**Strong signals:**
- A mix: delivery (lead time, deploy frequency), reliability (change failure rate, time to restore), customer outcomes and team health.
- Uses numbers to start conversations; never ranks individuals by output.
- Names a decision a metric changed.

### `demo-missed-deadline` · M1 · explain
**Assertion:** Raises bad news early, with options, and learns from the miss.
**Prompt:** How do you handle a deadline you know will be missed?
**Probes:**
1. Tell me about the last time this happened. When did you first know, and when did you tell people?
2. The stakeholder is furious and asks who is to blame. What do you say?

**Strong signals:**
- Tells people as soon as they know, with facts and options (scope, date, support).
- Takes accountability for the team and names no individual.
- Changes estimating or planning afterwards.

### `lead-scope-push` · M1 · scenario
**Assertion:** Negotiates scope and dates with product through explicit trade-offs, neither caving nor refusing.
**Prompt:** Product wants a feature in six weeks and your team estimates twelve. What do you do?
**Probes:**
1. Halfway through, even the smaller version is behind. What do you do, and who do you tell first?
2. What did you give up to make the smaller version, and who paid for it?

**Strong signals:**
- Finds out what the date protects before negotiating.
- Offers options (smallest useful version, phasing, a later date) and agrees the result in writing.
- Tracks progress openly, so there is no surprise at the end.

### `m2-slo-incident-trends` · M2 · scenario
**Assertion:** Runs reliability across several teams through SLOs and trends, and gets shared problems fixed across team boundaries.
**Prompt:** Across your four teams, incidents are up 40% over two quarters, but each team says its own services are fine. How do you find out what is going on and fix it?
**Probes:**
1. The root cause sits in a shared component no team wants to own. What do you do?
2. Fixing it means pausing a feature you promised your VP. How do you handle that conversation?

**Strong signals:**
- Looks at org-level data: incidents by service, SLO error budgets, change failure rate, repeat causes.
- Fixes ownership and shared dependencies, not just individual bugs.
- Uses error budgets to make the speed-versus-reliability trade-off explicit, and shows the trend changing.

### `m2-delivery-metrics` · M2 · tradeoff
**Assertion:** Chooses delivery metrics that improve the system, and stops them being used to rank teams.
**Prompt:** Your VP wants one dashboard comparing the story points each of your teams ships. What do you propose instead, and why?
**Probes:**
1. Change the situation: the VP insists on a team comparison for the board next month. What do you give them, and what risks do you name?
2. Six months in, lead time has improved but customers are no happier. What does that tell you?

**Strong signals:**
- Proposes flow and outcome measures (lead time, deploy frequency, change failure rate, time to restore, customer results) over story points.
- Explains why output comparisons invite gaming and why story points do not compare across teams.
- Gives the VP something useful instead of a flat refusal.

---

## Pillar 3: Strategy, Trade-offs & AI-Workflow Leadership

### `lead-direction` · Both · explain
**Assertion:** Makes cross-team technical decisions through a clear, written process with a named decision-maker.
**Prompt:** How do you make big technical decisions that affect several teams?
**Probes:**
1. Tell me about a decision made this way that turned out wrong. How did you find out, and what did you do?
2. A respected senior engineer keeps reopening a decided proposal. What do you do?

**Strong signals:**
- A written proposal with options and trade-offs, shared early with the people affected.
- A clear decision-maker and deadline; the decision is recorded.
- Revisits decisions on new evidence, not on persistence.

### `lead-build-buy` · Both · tradeoff
**Assertion:** Decides build versus buy on differentiation and total cost, with a way out.
**Prompt:** How do you decide whether to build something in-house or buy a vendor product?
**Probes:**
1. Change the situation: a new compliance rule says customer data cannot leave your region, and the vendor cannot comply for a year. What now?
2. Tell me about a build-or-buy decision you made. What did it cost a year later that you did not expect?

**Strong signals:**
- Builds what makes the product different; buys what is commodity.
- Multi-year total cost, including the people to maintain it; lock-in, security and data handling.
- Keeps the decision reversible where it can, with an exit plan.

### `demo-design-disagreement` · M1 · scenario
**Assertion:** Resolves technical conflict between strong engineers on evidence, and gets the team moving again.
**Prompt:** Two senior engineers disagree strongly about a technical design. What do you do?
**Probes:**
1. You pick one approach and the other engineer disengages. What do you do?
2. In a real case like this, what would have happened if you had decided a week earlier?

**Strong signals:**
- Makes each engineer state the other's case; focuses on goals and constraints.
- Uses data or a small experiment, and sets a deadline.
- Decides or delegates the decision, explains why, and records it.

### `m2-multi-quarter-strategy` · M2 · scenario
**Assertion:** Sets a multi-quarter direction across teams that ties to business goals and survives change.
**Prompt:** You have taken over a 30-person org with no shared roadmap; each team plans its own quarter. Walk me through how you build a 12-month plan.
**Probes:**
1. Two quarters in, the company changes strategy and half your plan no longer matters. What do you do?
2. What did you decide not to do in that plan, and who was unhappy about it?

**Strong signals:**
- Starts from business goals and current limits (system health, people), not a feature list.
- Builds it with managers, tech leads and product partners; a few clear bets and named non-goals.
- Has review points, changes the plan on evidence, and tells people why.

### `m2-headcount-budget` · M2 · tradeoff
**Assertion:** Makes headcount and budget trade-offs on impact and risk, and explains them plainly up and down.
**Prompt:** Your budget allows four new hires next year, but your teams are asking for eleven. How do you decide where they go?
**Probes:**
1. Change the situation: finance cuts you to zero new hires and asks for 10% savings. What changes?
2. A team you gave nobody misses a commitment. How do you handle it?

**Strong signals:**
- Ties each hire to a goal, a risk or a bottleneck; considers moving people, contractors or cutting work.
- Writes down for leadership what will not happen without the extra people.
- Tells the teams that got nobody why, and changes their commitments to match.

### `m2-upward-disagree` · M2 · scenario
**Assertion:** Disagrees with senior leaders clearly and with data, then commits fully once the decision is made.
**Prompt:** Your VP announces that all your teams will move to a new platform this year. You think it will hurt reliability and delay two launches. What do you do?
**Probes:**
1. You make your case and lose. What do you tell your managers and their teams?
2. Six months later, you turn out to be right. What do you do then?

**Strong signals:**
- Brings evidence and options, privately first, in the VP's terms (cost, risk, dates).
- A short, structured message: recommendation, reasons, risks, what they need.
- Commits visibly after the decision (no "they made us do it") and raises new risks early.

### `ai-adoption-rollout` · M2 · scenario
**Assertion:** Brings AI coding assistants and agents into engineering teams with clear guardrails, and measures their real effect on delivery and quality.
**Prompt:** Leadership wants every engineer using AI coding assistants and agents within a quarter. You lead several teams. How do you roll this out?
**Probes:**
1. Two months in, pull requests per engineer are up 30%, but change failure rate and review times are up too. What do you do?
2. One team lets an agent open pull requests that change authentication code. What rules do you set, and how do you check they are followed?

**Strong signals:**
- Pilots with a few teams, records a baseline, and measures outcomes (lead time, change failure rate, escaped defects, review time) rather than usage counts.
- Clear rules: a named human owns every change, review stays rigorous, secrets and customer data stay out of prompts, security-critical code gets extra checks.
- Invests in tests, CI and review capacity so extra code does not swamp reviewers; shares what works across teams.

### `ai-review-rigor` · Both · tradeoff
**Assertion:** Keeps code review and quality standards meaningful when much of the code is AI-generated.
**Prompt:** Your engineers now produce far more code with AI help, and reviewers are skimming large pull requests. How do you balance speed against review quality?
**Probes:**
1. Change the situation: launch is two weeks away and the team asks to approve AI-generated changes with lighter review until then. What do you say?
2. Three months later, how would you know whether your review policy is working?

**Strong signals:**
- Smaller pull requests, the author answerable for every line, tests required, review depth matched to risk.
- Automates what it can (linters, tests, security scans) so people review design and risk.
- Tracks escaped defects, incidents, rework and review time, and adjusts the policy.

---

## Pillar 4: Senior EM / Multi-Team & Managing Managers (M2)

### `lead-split-team` · Both · scenario
**Assertion:** Designs team boundaries around ownership so teams can ship independently.
**Prompt:** Your team has grown from 6 to 14 engineers and things are slowing down. How do you decide whether and how to split it?
**Probes:**
1. After the split, one new team keeps waiting on the other. What went wrong, and what do you change?
2. Who led the new team, and how did you choose and support them?

**Strong signals:**
- Reads the signs first: long stand-ups, unclear ownership, work waiting on a few people.
- Splits by ownership (a product area or service), not by skill; each team gets a mission, a lead and a backlog.
- Plans shared code and on-call, and involves the team in the design.

### `m2-coach-new-manager` · M2 · scenario
**Assertion:** Develops new managers by coaching them to own the job, without taking their team back.
**Prompt:** Six months ago you promoted a strong tech lead to manager. Their team likes them, but they still write most of the critical code and keep cancelling one-on-ones. What do you do?
**Probes:**
1. They say, "Shipping is what matters right now; I'll do the people side after launch." How do you respond?
2. What would you do differently in the first month after their promotion?

**Strong signals:**
- Names the super-IC pattern directly, with examples, and agrees what success as a manager looks like.
- Coaches rather than stepping in: regular one-on-ones, skip-levels for a wider view, clear time-boxed goals.
- Arranges support (training, a peer manager, a mentor) and a fallback, including an honest route back to an IC role.

### `m2-health-through-layers` · M2 · explain
**Assertion:** Knows the real health of teams two levels down without micromanaging the managers in between.
**Prompt:** How do you know what is really going on in the teams that report to your managers, not to you?
**Probes:**
1. Tell me about a problem you found this way that the manager had not told you about. What did you do about the manager?
2. A manager says your skip-level meetings make them look bad. How do you respond?

**Strong signals:**
- Several sources: skip-levels, team surveys, delivery and incident data, attrition, sitting in on a few meetings.
- Takes what they hear back through the manager instead of going around them or directing their team.
- Uses gaps between the manager's account and the data as coaching material.

### `m2-underperforming-manager` · M2 · scenario
**Assertion:** Deals with a manager who is avoiding a performance problem, directly and in time, while protecting the team.
**Prompt:** One of your managers has had a struggling engineer for nine months. The team is frustrated, and the manager keeps saying it is improving. What do you do?
**Probes:**
1. Do you take the case over yourself? Why or why not?
2. The engineer eventually leaves. What do you do about how the manager handled it?

**Strong signals:**
- Treats it as a manager problem as well as an engineer problem: asks for evidence, sets a deadline, coaches the manager to run the process.
- Stays out of managing the engineer directly, but checks progress and makes sure HR is involved.
- Weighs the team's trust and what the delay has already cost.

### `m2-calibration` · M2 · scenario
**Assertion:** Runs performance calibration across teams so a rating means the same thing whoever the manager is.
**Prompt:** In calibration, one of your managers rates almost everyone "exceeds" and another almost never does. How do you make calibration fair?
**Probes:**
1. A manager argues hard for a rating you think the evidence does not support. What do you do in the room?
2. After calibration, an engineer's rating is lowered. Who tells them, and what do they say?

**Strong signals:**
- Shared written expectations and evidence (examples, impact), not adjectives or who argues loudest.
- Compares rating distributions by manager and challenges outliers in both directions.
- Prepares managers to explain a changed rating honestly; keeps ratings consistent with promotion decisions.

### `m2-team-boundaries` · M2 · tradeoff
**Assertion:** Draws team boundaries that cut dependencies, and knows what each structure costs.
**Prompt:** You own five teams that all change the same monolith, and most features need three teams to coordinate. Would you organize the teams by product area or by technical layer, and why?
**Probes:**
1. Change the situation: you cannot add headcount and must keep on-call coverage the same. Does your answer change?
2. A year later, what new problem has your structure created?

**Strong signals:**
- Aligns teams to product or customer flows with clear ownership; a platform team only where it removes load from others.
- Names the costs: duplicated skills, migration effort, a team inheriting old code, on-call changes.
- Moves in steps, lets the architecture follow the team design over time, and tracks cross-team dependencies.

### `m2-hiring-bar` · M2 · tradeoff
**Assertion:** Holds one hiring bar across several hiring managers, even under pressure to fill seats.
**Prompt:** You have eight open roles across three teams and a deadline from leadership to fill them this quarter. Your managers want to lower the bar to hit the number. What do you do?
**Probes:**
1. Change the situation: if the roles are not filled, the headcount is taken away next year. Does that change your answer?
2. Tell me about a time a below-bar hire got through. What did it cost the team?

**Strong signals:**
- Keeps the standard and speeds up the process: sourcing, interviewer time, decision speed.
- Calibrates interviewers across teams (shared rubrics, joint debriefs, a cross-team interviewer).
- If they accept a risk, they name it and plan how to support the hire, or part ways, if it does not work out.

---

## Pillar 5: Behavioral Core & Project Retrospectives

### `star-failure` · Both · scenario
**Assertion:** Owns real failures plainly and shows behavior that changed because of them.
**Prompt:** Tell me about a time you failed.
**Probes:**
1. When did you realize it was going wrong, and what did you do in the next two days?
2. What did you change in how you work, and when was that change next tested?

**Strong signals:**
- A real failure that mattered, not a disguised strength.
- Owns their part without excessive self-blame, and focuses on recovery.
- A lasting change, with evidence it worked later.

### `star-conflict` · Both · scenario
**Assertion:** Disagrees on substance with evidence, and either changes their mind for good reasons or commits.
**Prompt:** Tell me about a time you disagreed with a colleague or your manager.
**Probes:**
1. What was the strongest point on the other side?
2. What was the working relationship like three months later?

**Strong signals:**
- A disagreement about something that mattered (design, priority), not a personality clash.
- Understood the other view first; argued with data or a small experiment, not authority.
- Changed their mind, or disagreed and committed; the relationship held.

### `star-influence` · Both · scenario
**Assertion:** Gets other teams to act without authority by framing the work in their terms.
**Prompt:** Describe a time you had to influence people you had no authority over.
**Probes:**
1. What was the first thing that did not work, and how did you change your approach?
2. Which part of the outcome would not have happened without you specifically?

**Strong signals:**
- Worked out what the other team cared about and framed the proposal in those terms.
- Found an early ally and made the first step small, for example a pilot.
- A setback and an adjustment, then a concrete outcome.

### `star-ambiguity` · Both · scenario
**Assertion:** Creates clarity in a vague situation instead of waiting for it.
**Prompt:** Tell me about a project where the goal or requirements were unclear.
**Probes:**
1. What did you assume early on that turned out to be wrong, and when did you find out?
2. How do you know you built the right thing, not just something?

**Strong signals:**
- Talked to users or stakeholders to find the real problem; wrote down assumptions and a definition of done.
- Shipped a first version early to learn, and adapted as requirements changed.
- Shows the right thing was built, and what early feedback changed.

### `star-prioritise` · Both · tradeoff
**Assertion:** Chooses between important pieces of work with explicit criteria, and tells the people who lose out.
**Prompt:** Tell me about a time you had to choose between two important pieces of work.
**Probes:**
1. Change the situation: the work you put second became urgent a month later. What did you do?
2. Who was most unhappy with your choice, and what did you say to them?

**Strong signals:**
- Explicit criteria: customer impact, deadlines, risk, cost of waiting.
- Consulted the right people and told those whose work was put second.
- Says whether the reasoning held up, and avoids claiming they did both by working longer hours.

### `demo-why-management` · M1 · explain
**Assertion:** Chose management for reasons that show in how they lead, and understands what the job gives up.
**Prompt:** Why did you move into engineering management?
**Probes:**
1. Give me an example from the last year where you achieved more through others than you could have alone.
2. Which part of engineering work was hardest to give up, and how do you stay technical enough now?

**Strong signals:**
- Motivation centered on the team's results, not on status or control.
- A concrete example of results achieved through other people.
- Honest about the trade-off and how they keep enough technical depth to judge well.

### `demo-improve-style` · Both · explain
**Assertion:** Knows their real weaknesses as a manager and is working on them, with evidence.
**Prompt:** Where do you see your management style needing to improve?
**Probes:**
1. Who told you this, and what exactly did they say?
2. Describe a situation in the last three months that you handled differently because of it.

**Strong signals:**
- A genuine, specific weakness (for example, giving feedback too late), not a disguised strength.
- Describes how they found out and what they are doing about it.
- A recent example showing the change.
