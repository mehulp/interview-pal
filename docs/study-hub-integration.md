# Study Hub ↔ InterviewPal: the shared contract

Both repos follow this page. If you change it, change it in both (`interviewpal/docs/study-hub-integration.md` and `study-hub/docs/interviewpal-integration.md`). It covers saved pairings and the round trip only. AI generation and syncing practice results back are separate work.

## The idea

A Study Hub learning plan can be paired with an InterviewPal practice pack. The plan then shows **Practise in InterviewPal**. InterviewPal opens its normal setup with that pack ticked for the visit, the person chooses how to practise and presses Start, and afterwards **Back to study plan** returns to the same plan.

## The packs

A pack is one focused practice session (6 to 8 questions, about 15 minutes). A plan can be paired with several, one per daily session. Packs ship in InterviewPal (`src/packs.js`); how they are written and checked is in `pack-authoring.md`.

| Stable key | Display name | Questions |
|---|---|---|
| `system-design-consistent-hashing` | System Design — Consistent Hashing | 7 |
| `system-design-cap-consistency` | System Design — CAP and Consistency | 7 |
| `system-design-week-1` | System Design — Week 1 (mixed review) | 6 |
| `system-design-caching` | System Design — Caching | 7 |
| `system-design-message-queues` | System Design — Message Queues | 7 |
| `system-design-rate-limiting` | System Design — Rate Limiting | 7 |
| `behavioural-star` | Behavioural — STAR Stories | 7 |
| `engineering-leadership` | Engineering Leadership | 7 |

The last five were added on 28 Nov 2026 and reviewed by the owner the same day.

Study Hub stores only the keys (a list per plan). Supported keys are explicit on both sides: Study Hub's items service accepts only keys in `schemas.InterviewPalPackKey` (anything else, or a repeat, is rejected with 422) and its form offers only the labels in `web/src/lib/interviewpalPacks.ts`; InterviewPal ignores keys it does not ship. To add a pack: add it to `src/packs.js` (InterviewPal), then to those two Study Hub places.

Each pack has a **version**, and each question a stable ID. Opening a pack's link when a newer version exists offers **Update this question set**: new questions are added and questions you never edited are refreshed; anything you edited is kept, deleted questions stay deleted, nothing is removed.

## The link (Study Hub → InterviewPal)

    <InterviewPal base URL>?pack=<pack key>&plan=<Study Hub plan UUID>

- `pack` must be a shipped key. An unknown key changes nothing and shows a message.
- `plan` must be a UUID. Anything else is ignored (the pack still opens; there is no Back button).
- The base URL keeps any base path and a trailing slash: `http://localhost:8010/` locally, `https://mehulp.github.io/interview-pal/` hosted.
- One pack per link. Study Hub builds one link per pack in the plan's **saved** list; the base URL comes from `VITE_INTERVIEWPAL_URL` at build time (or its build default).

## The way back (InterviewPal → Study Hub)

InterviewPal never uses an address from the link. It builds `<trusted origin>/plans/<validated plan UUID>`.

| InterviewPal running on | Trusted Study Hub origin |
|---|---|
| localhost, 127.0.0.1, [::1] | `http://localhost:5173` |
| anywhere else (hosted) | `https://study-hub.mehul-patankar.workers.dev` |

These two values are `STUDY_HUB_ORIGINS` in `src/packs.js`. Change them there if Study Hub moves.

**Back to study plan** is offered on the Interview setup screen and the Questions page (each asks "without practising?" first) and on the summary of a session started from the link. Leaving follows the existing safeguards: an unsaved question edit asks Save / Discard / Stay, and the browser asks before leaving with an unsaved recording.

## Practice results (InterviewPal → Study Hub)

After a session started from a link, **Back to study plan** on the summary also tells the plan how the session went, so the plan can show "Practised 2× · last 28 Nov · 5 of 6 answered, 3 got it". Counts only: never the questions' text, never answers.

```
<trusted origin>/plans/<plan UUID>?practised=<pack key>&session=<session ID>&questions=6&answered=5&got=3&partly=1&missed=1
```

| Parameter | Meaning |
|---|---|
| `practised` | the pack key the session practised (one of the supported keys) |
| `session` | InterviewPal's ID for the session (letters, digits and dashes, 8 to 64 characters), so a repeated return is recorded once |
| `questions` | how many questions the session had (1 to 100) |
| `answered` | how many got a response with words (not skipped, not empty) |
| `got`, `partly`, `missed` | the person's own self-marks; 0 when they did not mark themselves; together never more than `answered` |

- A question answered more than once in the session (**Answer again**) counts once, by its final try, so retries never raise these numbers.

- No report when nothing was answered: the address is then just the plan's.
- InterviewPal builds it in `src/packs.js` (`practiceReport`, `studyHubReturnUrl`). Study Hub checks it (`parsePracticeReturn` in `web/src/lib/interviewpalPacks.ts`), records it with `POST /plans/{id}/practice` (items service, migration `0006`), and then removes it from the address. The backend checks it again and ignores a session it has already recorded.
- Only the signed-in owner of the plan can record against it. A made-up report can only add a row to your own plan.

## What InterviewPal guarantees

- The link ticks the pack **for that visit only**; the usual saved selection is untouched, even after a linked session.
- The person still chooses Guided rehearsal or Mock interview and presses Start.
- Adding the pack to the library is one explicit click, safe to repeat (no duplicates, no overwriting edits; a renamed set is still found by its key).
- A link that arrives during a running session does not touch it.

## Setting it up

Local: InterviewPal `scripts/interviewpal.sh start` (port 8010) and Study Hub on 5173. Study Hub needs no setting if InterviewPal is at `http://localhost:8010/` (the default for `npm run dev`). Hosted: a Study Hub production build already points at `https://mehulp.github.io/interview-pal/` (override with `VITE_INTERVIEWPAL_URL` if needed), and InterviewPal needs no setting (it picks the hosted Study Hub origin because it is not on localhost). The Study Hub database changes are migrations `0004` and `0005` in the items service (see Study Hub's `docs/interviewpal-integration.md`).

## Compatibility and release order

- **Existing single-pack links keep working.** `?pack=system-design-week-1&plan=<id>` is unchanged (the key and the parameters are the same); the contract is still one pack per link. A library set installed by the first pilot is found by its key and handled by the update rules above.
- **Release order: Study Hub backend, then InterviewPal, then Study Hub frontend.** Each step works with the old and the new of the other side: the new backend still accepts the old single-key request form and still returns the old single-key field (so the frontend from before the list can still read and write one pack); the new InterviewPal accepts every link the old Study Hub frontend produces; and the new frontend only sends links InterviewPal already understands once InterviewPal has been released.
- **Rollback.** Migration `0005` only adds the list column and keeps the old single-key column in step with its first pack, so rolling the items service back to the release before `0005` needs no database change. Rolling the frontend back after plans have several packs shows only the first pack's button (and saving a plan from that old form would keep only that pack): avoid editing plans on a rolled-back frontend.

## Shared look

Both apps keep one look, so moving between them feels like one product. Change a value in both repos together.

| What | Value |
| --- | --- |
| Colour themes | Sage & Forest (default), Warm Teal, Muted Plum, Classic Blue: the same palettes and values (InterviewPal `styles.css`, Study Hub `web/src/index.css`) |
| Font | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (no web font) |
| Corners | controls 8px, cards 12px, dialogs 14px |
| Cards | 1px border, shadow `0 1px 3px rgba(0, 0, 0, 0.08)` |
| Buttons | primary filled with the accent; secondary outlined, accent on hover; text weight 600 |
| Focus ring | 3px solid, the theme's focus colour, 2px offset |
| Header | white bar, bottom border; accent icon, app name (bold, text colour), one-line subtitle; navigation on the right, current page tinted and underlined |
| Base text | InterviewPal 16px (practice at arm's length), Study Hub 14px (denser library): different on purpose |
