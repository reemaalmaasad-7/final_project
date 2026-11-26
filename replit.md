# وكيل تجهيز المراجعة الأسبوعية

واجهة عربية لطالبة تراجع ثلاثة أسئلة من ملاحظات Markdown، مع مقتطفات موثّقة ومسودات محلية قابلة للتنزيل.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server through its managed workflow
- `pnpm --filter @workspace/weekly-review run dev` — frontend, managed workflow
- `python3 app.py --fixture` — offline training fixture through the shared runner
- `python3 app.py` — model generation through the shared runner
- `pnpm --filter @workspace/api-server test:review` — runner/source/Markdown tests
- `pnpm --filter @workspace/weekly-review test` — DOM interaction tests
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Model generation uses Replit-managed OpenAI integration configuration. Never print credentials.
- The proposed weekly time is Sunday 18:00 Asia/Riyadh (15:00 UTC). **No schedule is enabled.** Preview never schedules runs. A separate scheduled job can invoke `python3 app.py`; do not activate publishing or scheduling without the user requesting it.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- Review persistence: local JSON and source snapshots, not PostgreSQL
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/weekly-review/` — RTL web interface, matches the supplied reference image
- `artifacts/api-server/src/review/` — shared CLI/web runner, validation, fixture, model and Markdown serialization
- `artifacts/api-server/src/routes/review.ts` — API boundary
- `lib/api-spec/openapi.yaml` — API source of truth; regenerate after changes
- `data/` — permitted training Markdown notes only
- `prompts/agent.md` — generation instructions
- `drafts/` — private local archives, source snapshots, latest state and run history; ignored by Git
- `docs/verification-v2.md` — actual checks, limitations and evidence instructions

## Architecture decisions

- Source excerpts must come from the generation snapshot, never the current file or a model-authored quote. Old drafts with no excerpt must remain readable.
- Fixture mode is explicitly offline and separate from model mode; fixture output must never be represented as AI generation.
- Keep drafts on the local filesystem as explicitly requested. Do not replace local storage with a database or App Storage without permission, and do not assume shared storage across separate deployments.

## Product

- Three questions, one at a time, each with required work, one hint and a source.
- Expand source to see saved filename and exact paragraph as literal text.
- Empty inputs fail before model invocation, log the exact Arabic message and preserve the previous valid draft.
- Download the latest valid draft as Arabic UTF-8 Markdown; no valid draft disables the button.
- Local notes editor and persistent run history, including manual CLI runs.

## User preferences

- Use Arabic UI and responses; preserve the supplied reference layout.
- Training data belongs in `data` only. Save drafts locally. No automatic external publication or sending outputs.
- Implement the three improvements in order, testing each before the next. Report expected vs actual results and where to capture evidence.
- No measurement files existed in the supplied project. Preserve any added later; do not invent timing or quality measurements.

## Gotchas

- Local downloads are served from the API, not from stale browser state.
- Browser verification environment constraints: see `.agents/memory/browser-verification.md`.
- Replit creates checkpoints automatically; named manual checkpoints are not available through the current tooling.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
