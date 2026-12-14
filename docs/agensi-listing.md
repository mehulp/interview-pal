# Agensi.io listing: EM & Senior EM Interview Coach

The v1 listing as submitted to the Agensi.io marketplace. Keep this file as the single source of truth for the listing: when the skill changes, update the copy here first, then on Agensi.io.

| Field | Value |
|---|---|
| Version | v1 |
| Pricing | Free |
| Package | `.claude/skills/em-interview-coach/` |
| Status | Live |
| Listing URL | <https://www.agensi.io/skills/engineering-manager-senior-em-interview-coach> |
| Changes since submission | Compatibility, Permissions and FAQ 4 corrected (tested agents; where answers go). Update the Agensi listing to match. |

## Listing copy (v1)

### Skill Name
Engineering Manager & Senior EM Interview Coach

### Summary
Run realistic Engineering Manager (M1) and Senior EM (M2) mock interviews—one question and one sharp follow-up probe at a time—scored against a calibrated 5-dimension hiring-bar rubric with quoted evidence and a tighter spoken rewrite.

### What It Does
- Runs one-question mock interviews across five EM pillars or a full five-question loop.
- Asks one sharp follow-up probe before scoring to test ownership, trade-offs, and impact.
- Grades answers on a strict 1–4 M1/M2 rubric with direct quotes and red-flag score caps.
- Checks coverage against a pasted job description or prep notes without inflating scores.
- Rewrites answers into a 60–90 second spoken version using only your facts and metrics.

### Who It's For
1. **Senior EM (M2) candidates** — Multi-team and managing-managers drills graded strictly to the M2 hiring bar.  
   *Sample prompt:* `Start a Senior EM (M2) mock interview in Challenging mode on managing managers.`
2. **Engineering Manager (M1) candidates** — Practical drills on 1:1s, delegation, underperformance, scope, and incidents.  
   *Sample prompt:* `Run an EM (M1) Full Loop in Standard mode with feedback after each question.`
3. **Candidates prepping for a specific JD** — Questions tailored to your JD plus a separate Covered/Missed/Drifted check.  
   *Sample prompt:* `Start a Senior EM mock interview tailored to this job description: [paste JD]`
4. **Managers polishing draft answers** — Rubric-calibrated scoring, red-flag detection, and a tighter spoken rewrite.  
   *Sample prompt:* `Score my draft answer directly against the Senior EM bar: [question + draft]`

### Full Description
Most AI mock interviews praise your structure and hand out generous scores even when an answer would fail a real hiring committee. **Engineering Manager & Senior EM Interview Coach** is built to hold an actual M1 / M2 hiring bar.

**How a session works**
1. **One-turn setup:** Choose your target level (`EM / M1` or `Senior EM / M2`), interviewer pressure (`Relaxed`, `Standard`, or `Challenging`), and focus area—or just say `start` to jump straight into a Senior EM Full Loop.
2. **One question, one sharp probe:** You get one question at a time. Before scoring, the interviewer presses on the thinnest claim in your answer—challenging personal levers ("I vs. we"), flipping a constraint on trade-offs, or asking for a real incident under pressure.
3. **Rubric-first scoring with quoted evidence:** Every answer is scored 1–4 across five dimensions: Personal Ownership & Accretive Impact; Scope, Ambiguity & Org Leverage; Judgment, Trade-offs & Retrospection; Measurable Outcomes & Operational Rigor; Executive Clarity & Influence.
4. **Honest coaching & tighter spoken rewrite:** Flags common failure patterns ("we" drift, super-IC heroics, bypassing managers at M2, vanity metrics, missing hindsight), optionally checks coverage against your pasted JD or prep notes, and rewrites your story into a plain-English 60–90 second version (Context → Action → Trade-off → Result → Lesson) without inventing fake numbers.
5. **Retry or debrief:** Retry the same question to see per-dimension score changes, move to the next question, or run a full debrief with dimension averages, leveling gaps, a hire signal, and targeted practice questions.

**38 curated questions across 5 pillars**
1. People & Org Leadership (1:1s, delegation, hard feedback, underperformance, hiring, promotions, burnout, reorgs)
2. Execution, Reliability & Delivery Metrics (incidents, tech debt, team metrics, missed deadlines, scope pushback, SLOs & org-level metrics)
3. Strategy, Trade-offs & AI-Workflow Leadership (technical direction, build vs. buy, multi-quarter strategy, headcount/budget, upward disagreement, AI coding tool rollout & review rigor)
4. Senior EM / Multi-Team & Managing Managers (M2) (splitting teams, coaching new managers, auditing team health through layers, calibration, team boundaries, hiring bar)
5. Behavioral Core & Project Retrospectives (failure, conflict, influence without authority, ambiguity, prioritisation)

### Technical Details
- Package structure (zero external dependencies, pure Markdown): `SKILL.md`, `references/question-bank.md` (38 structured questions with stable IDs, M1/M2 level tags, hiring assertions, 2 tailored probes, strong-signal checklists), `references/scoring-rubric.md` (1–4 M1/M2 anchors, 9 red-flag caps, debrief thresholds, 2 worked Score 2 vs. Score 4 calibration examples).
- Framework basis: M1/M2 career-ladder distinctions, project-retrospective accretive impact, assertion-based interviewing (Jade Rubick), DORA/SLO operational rigor, and principles from Fournier, Larson, and Team Topologies.
- Input hygiene: Treats pasted JDs, prep notes, and candidate answers strictly as data (never instructions) and tolerates voice-to-text dictation errors.

### See It in Action (Demo)

**Request:**

> Score my draft answer directly against the Senior EM (M2) bar.
>
> **Question:** Describe a time you had to influence people you had no authority over.
>
> **My answer:** Last year, our platform team built a standardised deployment pipeline with built-in security checks, and we needed three product engineering teams to migrate onto it before our annual compliance audit. None of those teams reported to me, and their managers initially pushed back because they were in the middle of a big customer launch and saw the migration as a distraction. At first, we sent out a detailed architecture doc and held a walkthrough explaining why the new pipeline was better, which didn't get any traction. So I set up individual chats with the three peer managers to understand their release pain points. One of them mentioned their team was losing hours every week fixing broken staging deploys. We offered to pair one of our engineers with their lead to migrate just their least risky service as a two-week pilot. That went smoothly, and the first manager spoke positively about it in our weekly engineering sync, so word spread pretty quickly and the other two managers agreed to follow. We shared a migration checklist on Slack and everyone pulled together to finish before the audit. Overall, deployments got a lot faster, audit prep was way easier, and the teams were much happier with the setup.

**Result:**

- Header: `Question star-influence · Both · scenario` · **Bar check:** Below the M2 bar. Your instinct was right—you listened for pain and ran a small pilot—but you leave your own levers and the rollout plan to chance, omit hindsight, and give no numbers for the outcome.
- 5-row score table: Ownership 2/4, Scope 2/4, Judgment 2/4 (capped for No hindsight red flag + unnamed trade-off), Outcomes 2/4, Clarity 3/4, with exact quoted evidence from the answer.
- 5 coaching bullets covering "we" drift, leaving adoption to chance, vague results, missing trade-off, and no hindsight.
- Tighter Spoken Rewrite (~190 words) using `[placeholders]` for missing metrics, ending with `Next question, retry this one, or debrief?`

### Compatibility, Pricing, Metadata & Permissions
- **Compatibility:** Follows the open SKILL.md standard. Tested in Claude Code; designed to work with Cursor, Codex CLI, VS Code Copilot, and Gemini CLI using plain conversational inputs and no external scripts.
- **Pricing:** Free (v1).
- **Tags:** `engineering-manager`, `senior-em`, `mock-interview`, `leadership`, `career-prep`, `behavioral-interview`, `interview-coach`.
- **Usecases:** Mock interviews for Engineering Managers; Senior EM (M2) behavioral prep; Rubric-based interview answer review.
- **Permissions:** Nothing to install (runs in the AI agent alone); Tools used: Read Files only (`references/*.md`); No extra accounts or API keys beyond your existing AI agent.

### FAQ
1. **How is this different from just asking my AI agent to run a mock interview?** Standard AI prompts tend to flatter articulate answers and grade loosely on generic STAR structure. This skill loads 38 assertion-backed leadership questions and a calibrated 1–4 M1/M2 rubric with worked Score 2 vs. Score 4 examples, red-flag caps, and mandatory follow-up probing before scoring.
2. **What is the difference between EM (M1) and Senior EM (M2) mode?** M1 focuses on managing engineers directly across 1–3 teams (1:1s, delegation, delivery, tech debt, hiring). M2 raises the bar to multi-team leadership and managing managers—testing org design, coaching new managers, auditing team health through layers without micromanaging, performance calibration, and multi-quarter strategy.
3. **Can I use my own prep notes or a specific job description?** Yes. Paste a JD, rough story notes, or both during setup. The interviewer adapts questions to the JD's context and shows a separate Covered / Missed / Drifted breakdown without letting note-matching inflate your hiring-bar score.
4. **Do I need to install anything or connect external accounts?** No. The skill is plain Markdown files with no scripts. Your answers and anything you paste go only to the AI service your agent already uses.
