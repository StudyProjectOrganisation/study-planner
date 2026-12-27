# What is this project about?

## Problem statement

- Imagine you're given a PDF let that be a syllabus or any content and you have to learn that content but don't know where to start
- StudyPlanner has got you.
- A study tool that uses RAG to chunk your documents identify how long it takes to learn a topic and maps it out on Google calendar.(All runs locally)
- We have identified that revising is very difficult because most students don't know where to start. However, once they do start they get in the zone and studies show that they become more productive.
- We are designing this app in a way that avoids burnout and groups similar tasks together to ensure its easier to start and also easier to follow the plan.

# Study Planner — Setup

A study planner that turns your syllabus into a schedule of study sessions on Google Calendar. It uses RAG to extract syllabus topics and estimate learning time, clusters them into groups, and adds the events to Google Calendar.

## Prerequisites

- [Bun](https://bun.sh) 1.4+
- [Docker](https://docs.docker.com/get-docker/) with Docker Compose (optional, for running the full stack in containers)
- [Python](https://www.python.org/) 3.12+ (optional, only for the AI scripts)

## 1. Install dependencies

```bash
bun ci
```

This also generates the Prisma client for the server.

## 2. Configure environment variables

Copy the example env file and fill in the values:

```bash
cp .env.example .env
```

All apps read from the root `.env`:

- Set `BETTER_AUTH_SECRET` to a random 32+ character string.
- Set `GOOGLE_ID` and `GOOGLE_SECRET` for Google Calendar integration.
- The database is SQLite. The default `DB_URL=file:./prisma/dev.db` works out of the box and stores the database in `app/server/prisma/dev.db`.

## 3. Run database migrations

```bash
bun run --filter server db:deploy
```

Use `bun run --filter server db:migrate` instead when you change the Prisma schema and need to create a new migration.

## 4. Run the apps

Start the server and client in separate terminals:

```bash
bun run --filter server start:dev
bun run --filter client dev
```

- Client: http://localhost:3000
- Server API: http://localhost:8000/api

### AI module 

The AI scripts in `app/ai/` require Python 3.12 and their Python dependencies (there is no `requirements.txt` in the repo yet; install the packages the scripts import).

## Run everything with Docker Compose

Once `.env` is in place:

```bash
docker compose up --build
```

This builds and starts the app, runs database migrations, and puts Caddy in front as a reverse proxy. The SQLite database is persisted in the `sqlite_data` volume. The app is served at `http://localhost` (or the `DOMAIN` set in `.env`). If `BETTER_AUTH_SECRET` is unset, the entrypoint generates one and stores it in the data volume.
