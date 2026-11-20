# Writing a practice pack

A pack is **one focused practice session's worth of questions**: a small, reviewed set you can do in one sitting (about 15 to 20 minutes). Packs ship inside InterviewPal (`src/packs.js`) and are reached from a Study Hub plan (see `study-hub-integration.md`). This page is the template and the checklist: use it for every new pack and every revision.

## What a pack contains

| Field | Meaning |
|---|---|
| `key` | Stable ID in kebab-case, e.g. `system-design-cap-consistency`. Never changes, even if the name does. Study Hub stores this, never the name. |
| `version` | Whole number. Raise it whenever a question or answer is improved or a question is added. |
| `name` | What people see. May change. |
| `goal` | One sentence: what you can do after this pack ("explain how a ring finds a key and what happens when a node fails"). |
| `estimatedMinutes` | Realistic time for one pass (about 2 minutes per question). |
| `questions` (6 to 8) | Each: stable `id` (never reused), `type` (`explain`, `scenario` or `tradeoff`), `level` (`easy` or `hard`), `topic`, `question`, `answer`. |
| `review` | Not shown while practising: `status` (`draft` or `reviewed`), `reviewed` date, `sources`, and any `notes` about answers to double-check. |

## Designing the questions

- **Mix the types.** Each topic gets an explanation ("what is X, how does it work?"), a scenario ("your system does Y, what happens?") and a trade-off ("when would you choose A over B?"). A pack needs at least one of each.
- **Build up.** Easy first, then harder. The `level` tag drives the complexity filter.
- **Write for speaking.** Each question should be answerable aloud in 1 to 2 minutes.
- **Test the edges.** Include the common misconception or the follow-up an interviewer would actually ask, not just the definition.
- **Avoid trivia.** Prefer "why" and "what breaks" to "what is the default".
- **No duplicates** inside a pack, and do not reuse another pack's question text (a question that appears in two ticked sets is only asked once).

## Writing the reference answers

- 3 to 5 sentences. Lead with the key points a strong answer hits; end with the trade-off or the common mistake.
- Say what a weak answer misses.
- Check every answer against a primary source and list it under `review.sources`. Mark anything you are less sure of in `review.notes`.
- Have a second reviewer try to find errors and gaps. Accuracy is still your judgement or a source check.

## Checklist before shipping (or changing) a pack

- [ ] The goal is one sentence and the questions serve it.
- [ ] 6 to 8 questions, unique IDs, at least one `explain`, one `scenario` and one `tradeoff`, a mix of easy and hard.
- [ ] Every answer is 150 to 700 characters, accurate, and has a source or a note.
- [ ] You have practised the pack cold once, aloud, and the time estimate holds.
- [ ] `version` is raised if this is a revision, and the changes are in `review.notes`.
- [ ] `tests/packs.test.js` passes (it checks all of the structure above).
- [ ] If it is new: add its key and label to Study Hub's `InterviewPalPackKey` and `web/src/lib/interviewpalPacks.ts`.

## After real use

InterviewPal records self-marks (got it, partly, missed) and timings. After 3 to 5 sessions: a question nearly always "missed" is too hard or badly worded; one always "got it" is too easy. Revise, raise the version, and ship.

## How updates reach existing libraries

Adding a pack copies its questions into the library as an ordinary set that remembers the pack key, the pack version and each question's ID. When a pack improves, opening its link offers **Update this question set**: new questions are added, questions you never edited are refreshed, and anything you edited is left exactly as you wrote it. Questions you deleted stay deleted, and nothing is ever removed.
