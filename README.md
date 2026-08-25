# Kavach Welfare Intelligence

Kavach is a full-stack SIH26186 prototype for proactive personnel welfare without surveillance. It treats administrative friction—leave changes, hardship duration, duty variance, transfers, training engagement, peer activity, and workload—as operational signals.

The website includes three switchable views:

- A public landing page explaining the mission and two-tier privacy firewall.
- A Welfare Officer dashboard with aggregate unit analytics, a control-limit chart, explainable unit alerts, a consent-only escalation queue, and simulated intervention routing.
- A voluntary personnel check-in with optional buddy support and Welfare Officer outreach.

All records, outcomes, unit names, and performance metrics are synthetic or simulated.

## Architecture

```text
src/
  components/              Shared privacy and data notices
  features/landing/        Public website
  features/dashboard/      Aggregate Welfare Officer view
  features/checkin/        Voluntary personnel flow
  lib/                     Typed API helpers
  types/                   Frontend API contracts
server/app/
  main.py                  FastAPI routes
  schemas.py               Request validation
  services/
    synthetic_data.py      500-person, 12-month generator
    anomaly_model.py       Per-person Isolation Forest scoring
    platform.py            Aggregate analytics and consent routing
server/tests/              API, model, and privacy tests
```

## Run Locally

Install dependencies:

```bash
npm install
python3 -m venv .venv
.venv/bin/pip install -r server/requirements.txt
```

Start the services in separate terminals:

```bash
npm run dev:api
npm run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). FastAPI documentation is available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## Verify

```bash
npm run build
npm run lint
npm test
npm run test:api
```

The internal model evaluates injected synthetic drift labels and exposes precision/recall only as a clearly labeled synthetic benchmark. Officer analytics never return person identifiers. Voluntary outreach records contain consented display information but exclude individual model scores and check-in answers.
