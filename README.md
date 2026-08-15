# AI-Based Diet Planner

A full-stack web application that generates personalized daily meal plans from a calorie target, fitness goal, and dietary preferences. A rule-based scoring agent ranks foods from a static nutrition dataset and assembles a four-meal plan with nutrition totals and a quality score; star ratings are persisted to MongoDB.

Built with **React + Vite**, **NestJS**, **Flask (Python)**, and **MongoDB**.

<!-- Add screenshots here -->

## What It Does

The user picks a fitness goal (**weight loss**, **muscle gain**, or **maintenance**), sets a daily calorie target (1000–5000 kcal), selects dietary restrictions (**Vegetarian**, **Vegan**, **No Dairy**, **No Gluten**), and lists disliked foods. The system:

1. Filters the food dataset by restrictions and disliked foods.
2. Scores every remaining food against the selected goal using a utility function.
3. Picks one food per meal — Breakfast 25%, Lunch 35%, Snack 15%, Dinner 25% of the calorie target — and scales portions to hit each meal's target.
4. Returns the four meals, daily nutrition totals, and a plan score.

After generating a plan, the user can rate it from 1–5 stars; the rating is stored in MongoDB and the average is exposed via the API.

## Features

- **Goal-aware meal generation** — three goal modes, each with its own food-scoring heuristic.
- **Constraint handling** — dietary restrictions and disliked foods are filtered before scoring.
- **Calorie-targeted planning** — portion scaling and a per-meal calorie split keep the plan close to the target.
- **Nutrition transparency** — per-meal and daily totals for calories, protein, carbs, and fats, plus macro balance and plan score metrics on the results page.
- **Plan feedback** — 1–5 star ratings persisted to MongoDB, with an average-rating endpoint.
- **Responsive UI** — Tailwind CSS layout with dedicated pages for the intake form and the generated plan.

## Architecture

The application is split across three services and one database. The React client talks only to the NestJS backend; the backend validates requests, proxies plan generation to the Python agent, and persists ratings to MongoDB.

```mermaid
flowchart LR
    U[User / Browser] --> C[React + Vite client :5173]
    C -->|POST /api/diet/generate| N[NestJS backend :3000]
    C -->|POST /api/feedback| N
    N -->|POST /generate-plan| F[Flask planning agent :5001]
    F --> CSV[(food_data.csv)]
    N --> M[(MongoDB :27017)]
```

The backend acts as an API facade: it owns validation (class-validator DTOs with a whitelist-enabled `ValidationPipe`), maps agent failures to `502 Bad Gateway` with the agent's error message, and restricts CORS to the client's origin (`http://localhost:5173`).

### The planning agent

The Flask agent is a **deterministic, rule-based scorer** — there is no external ML or LLM dependency. Scoring is goal-specific:

- **Weight loss** — rewards low-calorie, high-protein foods; penalizes fat.
- **Muscle gain** — rewards protein and calorie density.
- **Maintenance** — rewards protein and closeness to one third of the daily target.

Selection is greedy and non-repeating: for each meal, the agent ranks available foods by a *fit score* (utility minus a penalty for deviation from the meal's calorie target) and picks the best. Portion sizes are then scaled so each meal lands on its calorie ratio.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, React Router 6, Tailwind CSS 3, Axios, lucide-react |
| Backend | NestJS 10, Mongoose 8, class-validator / class-transformer |
| Planning agent | Python 3.12, Flask, Flask-CORS, pandas, NumPy |
| Database | MongoDB |
| Tooling | npm (client/server), Python venv + pip (agent), Bash orchestration scripts |

## Project Structure

```text
diet-planner/
├── client/          # React + Vite frontend (port 5173)
│   └── src/
│       ├── components/   # Navbar, GoalForm, MealPlanCard, MealPlanTable, RatingWidget
│       ├── pages/        # Home (form), PlanPage (results)
│       └── services/     # Axios API client
├── server/          # NestJS backend (port 3000)
│   └── src/
│       ├── diet/         # Plan-generation endpoint, proxies to the agent
│       ├── feedback/     # Rating schema, persistence, average aggregation
│       └── food/         # Food listing endpoint (MongoDB-backed)
├── ai-agent/        # Flask planning agent (port 5001)
│   ├── app.py           # HTTP entrypoint + validation
│   ├── meal_planner.py  # Filtering, scoring, meal selection
│   ├── agent.py         # Utility scoring functions
│   └── data/food_data.csv
├── .mongo/          # MongoDB binaries + data (downloaded by run.sh on first run, gitignored)
├── run.sh           # Starts all services (idempotent)
├── stop.sh          # Stops all services
└── README.md
```

## Engineering Highlights

- **Multi-service composition** — the client, API, and planning service each have a single, testable responsibility; the NestJS backend isolates the frontend from the Python service.
- **A real planning algorithm** — constraint filtering, goal-specific utility scoring, greedy selection with calorie-deviation penalties, and portion scaling to hit per-meal targets — rather than random or hard-coded meal picks.
- **Validation and error propagation** — DTO-level validation on the API, whitelist stripping of unknown fields, and consistent mapping of agent errors into HTTP responses.
- **Self-contained developer experience** — `run.sh` downloads and manages its own MongoDB, Python dependencies live in a project venv, and `run.sh`/`stop.sh` bring the whole stack up or down in one command.

## Setup and Installation

### Prerequisites

- Node.js 18+ (tested with 24)
- Python 3.10+ (tested with 3.12)
- Bash. MongoDB is not required as a system install — `run.sh` downloads the official MongoDB Community tarball into `.mongo/` on first run (~100 MB) and manages the `mongod` process.

### Quick start

```bash
./run.sh
```

On first run this downloads MongoDB into `.mongo/` (gitignored), then starts MongoDB, the Flask agent, the NestJS backend, and the Vite client (skipping any service already running) and prints the URLs. Open **http://localhost:5173**.

```bash
./stop.sh   # stops everything
```

Logs: `/tmp/diet-planner-{ai-agent,server,client}.log` and `.mongo/mongod.log`.

### Running services manually

**1. MongoDB (once per boot)**

If `.mongo/` is not present, populate it first by running `./run.sh` once (it downloads the tarball), or install MongoDB yourself and run:

```bash
.mongo/mongodb-linux-x86_64-ubuntu2404-8.0.4/bin/mongod \
  --dbpath .mongo/data --port 27017 --bind_ip 127.0.0.1 \
  --logpath "$PWD/.mongo/mongod.log" --pidfilepath "$PWD/.mongo/mongod.pid" --fork
```

**2. Planning agent (port 5001)**

```bash
cd ai-agent
venv/bin/pip install -r requirements.txt   # first time only
venv/bin/python app.py
```

**3. Backend (port 3000)**

```bash
cd server
npm install          # first time only
npm run start:dev    # or: npm run build && node dist/main.js
```

**4. Frontend (port 5173)**

```bash
cd client
npm install          # first time only
npm run dev
```

## Usage

1. Start the stack (`./run.sh`).
2. Open **http://localhost:5173**.
3. Choose a goal, calorie target, dietary restrictions, and disliked foods; submit the form.
4. Review the generated plan — meals, nutrition totals, and quality metrics (calorie deviation, macro balance, plan score).
5. Rate the plan with 1–5 stars. The rating is stored in MongoDB; the aggregate is available at `GET /api/feedback/average`.

## API

The frontend consumes the NestJS API on port 3000. Body fields are camelCase (validated DTOs).

| Method | Endpoint | Purpose | Request body |
| --- | --- | --- | --- |
| `POST` | `/api/diet/generate` | Generate a meal plan (proxied to the agent) | `{ goal, calorieTarget, restrictions?, dislikedFoods? }` |
| `POST` | `/api/feedback` | Save a 1–5 star rating | `{ rating, goal }` |
| `GET` | `/api/feedback/average` | Average rating + count | — |
| `GET` | `/api/food` | List foods from MongoDB | — |

The agent also exposes its own endpoint directly:

| Method | Endpoint | Purpose | Request body |
| --- | --- | --- | --- |
| `POST` | `/generate-plan` | Generate a plan (snake_case payload) | `{ goal, calorie_target, restrictions?, disliked_foods? }` |

Validation rules: `goal` must be `weight_loss`, `muscle_gain`, or `maintenance`; `calorieTarget` must be between 1000 and 5000; `rating` must be 1–5.

## Database

MongoDB persists plan ratings through Mongoose:

- **Feedback** — `rating` (1–5), `goal`, `timestamp`. The average is computed with a MongoDB aggregation pipeline (`$group`/`$avg`).

A **Food** schema (`name`, `calories`, `protein`, `carbs`, `fats`, `category`) and its `GET /api/food` endpoint exist, but no seeding script populates it — the planner reads `ai-agent/data/food_data.csv` directly, so the food listing endpoint returns an empty collection unless data is added manually.

## Environment Variables

None. Configuration — MongoDB URI, service ports, and the CORS origin — is hardcoded in `server/src/app.module.ts` and `server/src/main.ts`.

## Testing

Automated tests are not currently included.

## Limitations & Possible Improvements

- **No authentication or user accounts** — plans and ratings are not tied to a user.
- **Small static dataset** — 36 foods in `food_data.csv`; the food collection in MongoDB is unused by the planner.
- **Hardcoded configuration** — MongoDB URI, ports, and CORS origin are constants rather than environment-driven.
- **Dev-oriented** — the agent runs Flask's development server (`debug=True`); there is no deployment or CI configuration.
- Natural next steps: automated tests for the scoring and selection logic, seeding the MongoDB food collection, and extracting configuration into environment variables.
