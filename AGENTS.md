# Repository Guidelines

## Project Structure & Module Organization

The Vite frontend lives in `src/`. Keep reusable UI in `src/components/`, API utilities in `src/lib/`, shared contracts in `src/types/`, and domain views in `src/features/` (`landing/`, `dashboard/`, `checkin/`, `marketing/`). Store bundled media in `src/assets/`. Keep frontend tests beside their subjects as `*.test.tsx`.

The FastAPI backend lives in `server/app/`. Request schemas belong in `schemas.py`; synthetic data, anomaly scoring, and aggregate state live under `server/app/services/`. Backend tests are in `server/tests/`.

## Build, Test, and Development Commands

- `npm install` — install locked frontend dependencies.
- `python3 -m venv .venv && .venv/bin/pip install -r server/requirements.txt` — prepare the API environment.
- `npm run dev` — start the website on port 5173.
- `npm run dev:api` — start FastAPI on port 8000.
- `npm run build` — type-check and create a production bundle.
- `npm run lint` — run ESLint.
- `npm test` — run Vitest and React Testing Library.
- `npm run test:api` — run the Python API and model tests.

## Coding Style & Naming Conventions

Use TypeScript, two-space indentation, semicolons, and single quotes. Name components in PascalCase (`UnitRosterTable.tsx`), hooks with a `use` prefix, and utilities in camelCase. Extract repeated Tailwind class groups into components. Run the formatter and linter before committing. Avoid `any`; document exceptions.

## Testing Guidelines

Use Vitest and React Testing Library for frontend behavior and Pytest/TestClient for backend routes. Cover loading and error states, chart filters, modal accessibility, check-in routing, and privacy boundaries. New behavior needs a focused regression test. Synthetic fixtures must be deterministic and clearly labeled.

## Commit & Pull Request Guidelines

Use Conventional Commits: `feat: add anomaly detail modal` or `fix: suppress small cohorts`. Keep commits independently reviewable. Pull requests should explain user impact, list verification, link issues, and include screenshots for visual changes. Call out privacy, accessibility, model, and data-boundary implications.

## Security & Privacy

Never expose individual identities or scores through officer analytics. Identity may enter only the voluntary consent queue, which must exclude model output and survey answers. Use synthetic data only. Keep secrets in ignored environment files and document safe variables in `.env.example`. Treat cohort thresholds, consent checks, and aggregate-only responses as enforceable backend requirements.
