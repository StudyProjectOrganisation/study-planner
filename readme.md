<p align="center">
  <img src="docs/assets/hero.png" alt="Study Planner — Turn any syllabus into a study plan that fits your week" width="100%" />
</p>

<p align="center">
  <strong>Study Planner is a local-first study planner that turns course PDFs into a balanced week of study blocks.</strong>
</p>

<p align="center">
  <a href="https://github.com/StudyProjectOrganisation/study-planner/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/StudyProjectOrganisation/study-planner/ci.yml?branch=main&label=CI" alt="CI" /></a>
  <a href="https://github.com/StudyProjectOrganisation/study-planner/commits/main"><img src="https://img.shields.io/github/last-commit/StudyProjectOrganisation/study-planner" alt="Last commit" /></a>
  <a href="https://insights.github.com/activity"><img src="https://img.shields.io/github/commits-month/StudyProjectOrganisation/study-planner" alt="Commit activity" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-black" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/NestJS-%E0234E" alt="NestJS" />
  <img src="https://img.shields.io/badge/Python-3.12-3776AB" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/License-ISC-blue" alt="License: ISC" />
</p>

<p align="center">
  <a href="#getting-started"><strong>Getting Started</strong></a> ·
  <a href="#feature--status"><strong>Features</strong></a> ·
  <a href="#how-it-works"><strong>How It Works</strong></a> ·
  <a href="https://github.com/StudyProjectOrganisation/study-planner/issues"><strong>Bug reports</strong></a> ·
  <a href="https://github.com/StudyProjectOrganisation/study-planner/discussions"><strong>Discussions</strong></a>
</p>

Study Planner is a study planning tool built for students — one of the most overwhelmed groups alive. Study Planner combines RAG-based topic extraction with the calm of a week view. It chunks your documents, identifies how long it takes to learn a topic, clusters related topics, and packs them into balanced study blocks — all locally, with no cloud AI.

Unlike spreadsheet gymnastics, Study Planner removes the hardest part of revising: knowing where to start. It avoids burnout by grouping similar tasks together, makes starting easier, and makes the plan easier to follow once you do. Copying notes ≠ learning. Study Planner helps you identify your **weaknesses** and **high-priority topics**, then start learning in balanced blocks and practising with a plan that fits your week — so you can aim for top scores.

> Imagine you're given a PDF — a syllabus, lecture notes, a slide deck — and you have to learn all of it, but don't know where to start. Study Planner has got you.

## Feature & Status

- **Course PDFs:** Drop in syllabi, lecture notes, or slide decks. Study Planner extracts the course and its topics for you.
- **Time estimates:** Every topic is sized in minutes, so the plan is realistic instead of optimistic.
- **Topic clusters:** Related topics across your courses are grouped, so nothing gets studied in isolation.
- **Week plan:** Topics are packed into focus blocks of up to 90 minutes with 15-minute breaks, spread evenly across your week.
- **Local-first AI:** The RAG pipeline (`app/ai/`) runs on Ollama — no cloud, no API keys, no data leaving your machine.
- **Google sign-in:** Continue with Google via Better Auth OAuth. _(Google Calendar sync is planned, not yet implemented.)_

<p align="center">
  <img src="docs/assets/features.png" alt="Study Planner features — Course PDFs, Time estimates, Topic clusters, Week plan" width="100%" />
</p>

## How It Works

<p align="center">
  <img src="docs/assets/how-it-works.png" alt="Three steps from syllabus to study session" width="100%" />
</p>

1. **Upload your materials** — Add the PDFs you already have, from syllabi and lecture notes to slide decks. The course title and topic list are pulled out automatically.
2. **Get realistic time estimates** — Each topic is sized in minutes, then related topics across your courses are clustered so nothing gets studied in isolation.
3. **Follow a balanced plan** — Topics are packed into focus blocks of up to 90 minutes with 15-minute breaks. Open your plan and start the next block.

## Preview

Everything in one calm, clear view — see your week at a glance, spot the topics that belong together, and follow a block structure that protects your focus.

<p align="center">
  <img src="docs/assets/preview.png" alt="Study Planner week view — balanced study blocks across five days" width="100%" />
</p>

> Sample plan shown on the landing page — illustrative data, not a live account.

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose
- A [Google Cloud](https://console.cloud.google.com/) project with OAuth credentials — if you want Google sign-in
- _(AI module only)_ Python 3.12 and [Ollama](https://ollama.com/)

### 1. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env` and fill in:

| Variable                      | What it is                                        |
| ----------------------------- | ------------------------------------------------- |
| `GOOGLE_ID` / `GOOGLE_SECRET` | Your Google OAuth credentials                     |
| `BETTER_AUTH_SECRET`          | A random string of at least 32 characters         |
| `CLIENT_PORT`                 | Port the app is published on — defaults to `3000` |
| `SERVER_PORT`                 | Internal API server port — defaults to `8000`     |

### 2. Start the app

```bash
docker compose up --build -d
```

This builds the app, runs the database migrations (`migrate` service), and starts everything. Only Next.js is published — it proxies `/api` to the API server — and the SQLite database and uploaded files live in persistent Docker volumes (`sqlite_data`, `uploads_data`), so your data survives restarts.

### 3. Open Study Planner

Go to <http://localhost:3000> (or `http://localhost:${CLIENT_PORT}` if you changed the port).

## AI Module

The AI scripts in `app/ai/` run on Python and are **not** part of the Docker image yet. They use RAG to chunk your documents, identify how long it takes to learn a topic, and cluster related topics — all locally, with no cloud AI.

```bash
# 1. Install Ollama (https://ollama.com/), then pull the models
ollama pull nomic-embed-text      # embeddings
ollama pull qwen2.5-coder:3b      # topic extraction

# 2. Install the Python dependencies (Python 3.12)
pip install -r requirements.txt
```

## Project Structure

```
app/
├── client/   # Next.js 16 frontend (React 19, Tailwind, shadcn/ui)
├── server/   # NestJS API — Prisma + SQLite, Better Auth
├── shared/   # Shared types between client and server
└── ai/       # Python RAG pipeline (Ollama, topic extraction, clustering)
```

## Common Commands

```bash
# Start in the background
docker compose up --build -d

# Stop the app
docker compose down

# Stop and remove all data (including the database)
docker compose down -v

# View logs
docker compose logs -f

# Update to the latest code
git pull && docker compose up --build -d
```

## License

ISC — see [LICENCE](LICENCE).
