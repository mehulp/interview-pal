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
