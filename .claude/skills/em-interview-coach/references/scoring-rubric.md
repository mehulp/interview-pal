# Scoring rubric

Score every answer on five dimensions, 1 to 4, against the anchors for the selected level. Score the first answer and the probe response together.

## Framework basis

This rubric adapts the ideas below. It is not an official rubric from any of these authors or from any company.

- **Levels.** The common split in engineering-management career ladders: an **EM (M1)** leads 1–3 teams and manages engineers directly; a **Senior EM (M2)** leads a multi-team org, mostly through managers or leads.
- **Project retrospective interviews.** These ask what changed *because of you*: accretive impact, meaning results beyond what the team would have produced anyway. They also ask about mid-course changes and what broke later.
- **Jade Rubick, assertion-based interviewing.** Start from what must be true about a candidate to hire them, then gather evidence for or against each assertion, across people, projects, process and technical judgment. Every question in the bank carries one assertion.
- **Camille Fournier, *The Manager's Path* (2017).** How the job changes from managing engineers to managing managers.
- **Will Larson, *An Elegant Puzzle* (2019).** Team sizing, org design as a system, and using metrics to steer.
- **Matthew Skelton and Manuel Pais, *Team Topologies* (2019).** Team boundaries, ownership and cognitive load.
- **Delivery and reliability measures.** The DORA measures (Forsgren, Humble and Kim, *Accelerate*, 2018) and SLOs with error budgets (Google, *Site Reliability Engineering*, 2016).

## The scale

| Score | Label | Meaning |
|---|---|---|
| 4 | Strong bar | Above the selected level. Specific evidence throughout, plus a rejected alternative or a measured result. |
| 3 | At bar | Meets the level. At least one specific, believable detail; small gaps only. |
| 2 | Below bar | Right ideas, but generic, thin on evidence, or working at the level below. |
| 1 | Well below | Missing, wrong, or a red flag the probe did not repair. |

**Scoring rules**

1. Use the column for the selected level. An answer that is strong for M1 usually scores 2 on Scope in an M2 interview.
2. Evidence decides the score. A principle without an instance ("I always use data") scores 2 at most. A 3 needs a specific detail; a 4 needs specifics plus a rejected alternative or a measured result.
3. The probe counts. If a strong first answer falls apart under the probe, drop one point on the dimension the probe exposed. If the probe repairs a gap, the score may rise.
4. Prep notes and job descriptions never raise a score. Report matching separately in the Notes / JD Alignment block.
5. Judge content only. Speech-recognition errors, filler words and accent never cost points.
6. When torn between two scores, give the lower one and say what would have earned the higher.

## Dimensions

### 1. Personal Ownership & Accretive Impact
"I" for their own actions, "we" for shared work; owns failure without excessive self-blame; shows what changed because of them.

| Score | EM (M1) | Senior EM (M2) |
|---|---|---|
| 4 | Clear "I" throughout. Names the decisions they made and why. Owns a mistake plainly. Shows what would not have happened without them. | Names the levers they pulled (structure, people, goals, process) and what changed across teams because of them. Credits their managers specifically for what those managers did. |
| 3 | Mostly "I" for their own actions; owns their part; one clear change attributable to them. | Separates their own actions from their managers'; one org-level change attributable to them. |
| 2 | Drifts into "we"; hard to tell what they did. Or the failure is mostly someone else's. | Describes what the teams did, not what they did to make it happen. Or claims the whole org's work as their own. |
| 1 | No personal role; blames others; or offers a disguised strength as a failure. | As M1, or presents doing a manager's or engineer's job for them as their impact. |

### 2. Scope, Ambiguity & Org Leverage
How far their reach goes, and whether they work through systems and people rather than personal effort.

| Score | EM (M1) | Senior EM (M2) |
|---|---|---|
| 4 | Turns a vague goal into a clear plan for their teams. Changes team systems (ownership, rituals, onboarding) so the team runs well without them. | Works through managers and across org boundaries: sets goals and structure, then lets managers run. Changes the org system (team boundaries, planning, ownership) so the problem does not come back. Finds the problem nobody owned. |
| 3 | Clarifies scope for their team; relies on delegation and process, not heroics. | Leads most of the work through managers or leads; handles cross-team dependencies. |
| 2 | Solves it by personal effort (late nights, writing the code, being in every decision), or waits for clarity. | Works like a strong M1: one-team stories, or reaches past managers to direct engineers. |
| 1 | No sense of scope; purely reactive. | Micromanages through the layers, or is absent from them. |

### 3. Judgment, Trade-offs & Retrospection
Alternatives considered and rejected, changes of course, second-order costs, disagree and commit.

| Score | EM (M1) | Senior EM (M2) |
|---|---|---|
| 4 | Names an alternative they rejected and why. Explains a mid-course change and what triggered it. Sees second-order costs. Disagrees and commits when overruled. | As M1, with org-level second-order effects (other teams, hiring, morale, next year's roadmap). Weighs long-term health against short-term delivery out loud. |
| 3 | States the trade-off and why they chose as they did; some honest hindsight. | States trade-offs across teams; some second-order thinking. |
| 2 | One option presented as obvious; hindsight missing or generic ("communicate more"). | Trade-offs only inside one team; misses the effect on other teams or the org. |
| 1 | No trade-off; "we did both by working harder"; nothing they would change. | As M1. |

### 4. Measurable Outcomes & Operational Rigor
Concrete before and after results, delivery and reliability health, no vanity metrics.

| Score | EM (M1) | Senior EM (M2) |
|---|---|---|
| 4 | Specific before and after numbers tied to their action (lead time from 9 days to 3; pages per week halved). Steers with delivery and reliability measures and knows their limits. | Org-level trends (SLO attainment, change failure rate, attrition, hiring pipeline) tied to their decisions and to business results. Protects measures from gaming and from ranking teams. |
| 3 | At least one concrete result: a number, or a clear observable change. | Org-level results with numbers, from a balanced set of measures. |
| 2 | Vague results ("it went much better"), or output counts (story points, pull requests, lines of code). | Team-level numbers only, or output counts used to compare teams. |
| 1 | No outcome at all. | As M1. |

### 5. Executive Clarity & Influence
Plain structure, data over authority, alignment across functions and upward.

| Score | EM (M1) | Senior EM (M2) |
|---|---|---|
| 4 | Point first, then the story; plain words. Persuades with data and the other side's goals. Brings options, not just problems. | As M1, plus upward and across functions: a recommendation, risks and asks in a few sentences an executive could repeat. Disagrees upward with data, then commits. |
| 3 | Mostly structured; persuades peers and product partners with evidence. | Clear with senior partners; manages up with options. |
| 2 | Long setup, rambling or jargon; wins by authority or escalation. | Clear with their own teams but vague or passive upward; escalates without a recommendation. |
| 1 | Hard to follow; no influence shown. | As M1. |

## Common red flags

Name each one you find in the coaching notes, with the line that triggered it. A red flag caps its dimension at 2 unless the probe answer repaired it.

- [ ] **Super-IC heroics** (Scope): "I stayed up all weekend and rewrote it myself."
- [ ] **"We" drift** (Ownership): no way to tell what the candidate personally did.
- [ ] **Delegating upward** (Clarity): takes problems to their manager with no recommendation; "I escalated it."
- [ ] **Metric gaming or vanity metrics** (Outcomes): story points, pull-request counts, ranking engineers by output.
- [ ] **Avoiding tough people decisions** (Judgment): underperformance left for months; "it's improving."
- [ ] **Blame** (Ownership): the failure belonged to product, another team or a report.
- [ ] **No hindsight** (Judgment): nothing they would do differently.
- [ ] **Going around managers**, M2 only (Scope): gives direction to a manager's engineers or takes their cases over.
- [ ] **Disguised strength** (Ownership): "My weakness is that I care too much."

## Signal rules for the debrief

Average each dimension across every scored question. Apply the first rule that matches, from the top:

1. **No Hire:** any dimension averages below 2.0, or the overall average is below 2.5.
2. **Lean No Hire:** the overall average is below 3.0, any dimension averages below 2.5, or the same red flag appeared in two or more questions.
3. **Strong Hire:** the overall average is 3.5 or more, every dimension averages 3.0 or more, and no red flag appeared more than once.
4. **Hire:** everything else.

With fewer than three scored questions, label the signal **provisional**. In an M2 interview that ends below Hire, also check the M1 anchors and say whether the candidate looks at the M1 bar.

## Calibration examples

The answers below are invented, to show the bar. Use them to keep scores honest: a confident, pleasant answer is not a 3 without specifics.

### Example 1, M1: `lead-scope-push`
*"Product wants a feature in six weeks and your team estimates twelve. What do you do?"*

**Score 2 (Below Bar)**

> "We'd sit down with product and explain it's not possible in six weeks. Usually we find a way, because the team is really committed, so we'd push hard, maybe do a few late evenings, and cut some testing to get there. Communication is key, so we'd keep everyone updated."

| Dimension | Score | Why |
|---|---|---|
| Ownership | 2 | All "we"; no decision of their own. |
| Scope | 2 | The plan is overtime: "a few late evenings". |
| Judgment | 2 | One path; the cost of "cut some testing" goes unnamed. |
| Outcomes | 1 | No result or measure of success. |
| Clarity | 2 | Generic: "communication is key". |

*Why not a 3:* it sounds cooperative, but it offers overtime and less testing as the plan and never says what the six-week date protects.

**Score 4 (Strong Bar)**

> "First I'd ask what the six-week date protects. When this happened to me last year, it was a contract renewal with our largest customer. I sat down with the PM and the account lead and found the customer only needed the export part, about a third of the feature. I proposed shipping export in six weeks and the rest four weeks later, and wrote the scope and risks on one page that we both signed off. I turned down two engineers offered from another team, because onboarding them would have cost more time than they saved. We shipped export in five and a half weeks, the renewal closed, and the rest landed in week eleven. What I'd change: a dependency slipped a week before I noticed, so now I put dependencies on the shared board from day one."

| Dimension | Score | Why |
|---|---|---|
| Ownership | 4 | "I proposed", "I turned down", "I'd change": clear personal decisions. |
| Scope | 4 | Turned a vague demand into a scoped, agreed plan. |
| Judgment | 4 | Rejected an alternative with a reason (extra engineers); honest hindsight. |
| Outcomes | 4 | Dates and a business result: "five and a half weeks, the renewal closed". |
| Clarity | 4 | Point first, plain words, options rather than a refusal. |

*Check:* in an M2 interview the same answer scores 2–3 on Scope, because it is a one-team story.

### Example 2, M2: `m2-underperforming-manager`
*"One of your managers has had a struggling engineer for nine months. The team is frustrated, and the manager keeps saying it is improving. What do you do?"*

**Score 2 (Below Bar)**

> "I'd step in. I'd meet the engineer myself, set clear goals and put them on a performance plan with HR. I'd hold weekly check-ins with them so I can see progress directly. If it doesn't work out in a month or two, we'd let them go. The manager is busy, so I'd take this off their plate."

| Dimension | Score | Why |
|---|---|---|
| Ownership | 3 | Decisive and takes responsibility. |
| Scope | 1 | Goes around the manager and takes the case over ("take this off their plate"). |
| Judgment | 2 | No thought about why the manager avoided it, or what the delay cost the team. |
| Outcomes | 2 | The only measure of success is an exit. |
| Clarity | 3 | Clear and direct. |

*Why not a 3:* decisiveness tempts a higher score, but at M2 the real problem is the manager. Taking the case over teaches the manager to hand off hard work and fixes nothing for next time. This would be a fair M1 answer about the candidate's own report.

**Score 4 (Strong Bar)**

> "Nine months means two problems: the engineer, and a manager avoiding a hard conversation. I'd start with the manager. In a similar case last year, I asked for the evidence and the goals set, and the honest answer was that nothing was written down. I didn't take the case over, because the manager would never learn to do it and the team would see them undermined. Instead we agreed written goals within a week, a six-week window, and HR involved from day one. I met the manager weekly on that case alone and we rehearsed the first conversation together. I also held a skip-level with the team, without discussing the individual, to hear how they were coping. The engineer met two of three goals and moved to a role that suited them better. On our team survey, 'my manager deals with problems' rose from 2.9 to 3.8 over two quarters. What I'd change: I only heard because the team complained, so now every long-running performance concern is reviewed at our monthly calibration."

| Dimension | Score | Why |
|---|---|---|
| Ownership | 4 | Personal decisions with reasons: "I didn't take the case over, because…". |
| Scope | 4 | Worked through the manager; the skip-level gathered signal without going around them; added a system fix (monthly review). |
| Judgment | 4 | Rejected the obvious move with second-order reasons (the manager's growth, the team's view of them). |
| Outcomes | 4 | A clear outcome and a survey trend: "2.9 to 3.8 over two quarters". |
| Clarity | 4 | Frames the two problems in the first sentence. |

*Check:* without the survey numbers, Outcomes would be 3. Each 4 above rests on a quoted detail; give no 4 you cannot quote.
