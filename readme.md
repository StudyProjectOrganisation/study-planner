# Study Planner — Setup

A study planner that turns your syllabus into a schedule of study sessions on Google Calendar. It uses RAG to extract syllabus topics and estimate learning time, clusters them into groups, and adds the events to Google Calendar.

## Prerequisites

- [Bun](https://bun.sh) 1.4+
- [Docker](https://docs.docker.com/get-docker/) with Docker Compose
- [Python](https://www.python.org/) 3.12+ (only for the AI scripts)

## 1. Install dependencies

```bash
bun install
```

## 2. Configure environment variables

Copy the example env files and fill in the values:

```bash
cp .env.example .env
cp app/client/.env.example app/client/.env
cp app/server/.env.example app/server/.env
```

- Root `.env`: used by Docker Compose (domain, database settings).
- `app/client/.env`: frontend config (`NEXT_PUBLIC_API_URL`).
- `app/server/.env`: backend config. Set `BETTER_AUTH_SECRET` to a random 32+ character string and make sure `DB_URL` is a valid Postgres URL:

  ```env
  DB_URL=postgresql://study_planner:change_me@localhost:5432/study_planner
  ```

## 3. Start the database

With Docker:

```bash
docker compose up -d database
```

Or use any local PostgreSQL instance matching the values in `app/server/.env`.

## 4. Run database migrations

```bash
bun run --filter server db:migrate
```

## 5. Run the apps

Start the server and client in separate terminals:

```bash
bun run --filter server start:dev
bun run --filter client dev
```

- Client: http://localhost:3000
- Server API: http://localhost:8000/api

### AI module (optional)

The AI scripts in `app/ai/` require Python 3.12 and their Python dependencies (install from `app/ai/requirements.txt` if present).

## Run everything with Docker Compose

Once the env files are in place:

```bash
docker compose up --build
```

This builds and starts the client, server, database, and Caddy reverse proxy. The app is served at `http://localhost` (or the `DOMAIN` set in the root `.env`).
