# What is this project about?

## Problem statement

- Imagine you're given a PDF let that be a syllabus or any content and you have to learn that content but don't know where to start
- StudyPlanner has got you.
- A study tool that uses RAG to chunk your documents identify how long it takes to learn a topic and maps it out on Google calendar.(All runs locally)
- We have identified that revising is very difficult because most students don't know where to start. However, once they do start they get in the zone and studies show that they become more productive.
- We are designing this app in a way that avoids burnout and groups similar tasks together to ensure its easier to start and also easier to follow the plan.

# Study Planner — Run with Docker

A study planner that turns your syllabus into a schedule of study sessions on Google Calendar. It uses RAG to extract syllabus topics and estimate learning time, clusters them into groups, and adds the events to Google Calendar.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose
- A [Google Cloud](https://console.cloud.google.com/) project with the Google Calendar API enabled and OAuth credentials

## 1. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Then edit `.env` and fill in:

- `GOOGLE_ID` and `GOOGLE_SECRET` — your Google OAuth credentials.
- `BETTER_AUTH_SECRET` — a random string of at least 32 characters. If you leave it empty, the container generates one and stores it in the data volume.
- `DOMAIN` — the address you will open the app on. Leave it as `localhost` to run locally.

## 2. Start the app

```bash
docker compose up --build
```

This builds the app, runs the database migrations, and starts everything behind a reverse proxy. The SQLite database is stored in a persistent Docker volume (`sqlite_data`), so your data survives restarts.

## 3. Open Study Planner

Go to:

- `http://localhost` (or `https://your-domain` if you set `DOMAIN` to a real domain)

That's it. The API is served at the same address under `/api`.

## AI module

- The AI scripts in `app/ai/` run on Python and are still not part of the Docker image. To use them directly, you need Python 3.12, [Ollama](https://ollama.com/) with the `nomic-embed-text` embedding model also ensure you have the `qwen2.5-coder:3b`, and the Python packages required to run the script which is stored in `requirements.txt`
### How to install `requirements.txt`

- Install `requirements.txt` with
```bash
pip install -r requirements.txt
```
## Common commands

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
