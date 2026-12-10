# Folio

> _Read. Reflect. Share._

Folio is a social web platform for book readers. It’s a space to reflect on what you read, share insights and quotes, and talk about how you put ideas from books into practice. Think LinkedIn for intellectual growth, with a less formal, more human tone and the idea that what you read shapes who you become.

## What It Is

Most social media rewards reaction. Folio rewards reflection.

Post about a book you finished. Share a quote that stopped you mid-page. Tell people how you implemented an idea from a chapter into your daily life. Follow readers whose taste you trust. Build a library that says something about you.

## Tech Stack

| Layer          | Technology              |
| -------------- | ----------------------- |
| Frontend       | Web app in `web/`       |
| Backend        | Bun + ElysiaJS REST API |
| Database       | PostgreSQL              |
| ORM            | Drizzle                 |
| Auth           | JWT + Google OAuth      |
| Book lookup    | Google Books API        |
| Local services | Docker Compose          |

## Project Structure

```text
folio/
├── web/                  # Web frontend
├── types/                # TypeScript types shared by web and backend
└── backend/              # Bun + ElysiaJS REST API
    ├── drizzle/          # Database migrations
    ├── src/
    │   ├── routes/       # Endpoint definitions
    │   ├── controllers/  # Request handlers
    │   ├── services/     # Business logic
    │   ├── database/     # Drizzle client and schema
    │   ├── middleware/   # Auth and error handling
    │   └── lib/          # Google Books and Google OAuth integrations
    ├── tests/            # Endpoint test scripts
    ├── docker-compose*   # Local API and PostgreSQL services
    ├── drizzle.config.ts
    └── .env.example     # Backend environment variable template
```

## Getting Started

### Backend

Install Docker with Docker Compose. From the repository root, prepare the backend environment:

```bash
cd backend
cp .env.example .env
```

Fill in `backend/.env` using the environment template and Compose configuration. Then, from `backend/`, start the API and PostgreSQL:

```bash
docker compose up -d
docker compose ps
```

Use the API port published by Compose. Check the Compose configuration for migration startup behavior. If migrations are a separate step, run the backend’s `bun run db:migrate` command in the configured environment before testing endpoints. For a backend running in Docker, use the PostgreSQL service name from the Compose file as the database host.

### Web

From the repository root, open `web/`. Use its package manifest and lockfile to install dependencies and identify the development command. Configure the frontend to use the API URL and host port published by Compose.

### Endpoint Tests

Endpoint test scripts live in `backend/tests/`. Run them against the local API once the backend and database are ready. Use disposable test data in the local database.

## Backend Environment Variables

Use `backend/.env.example` as the template for `backend/.env`.

| Variable               | Purpose                                                          |
| ---------------------- | ---------------------------------------------------------------- |
| `DATABASE_URL`         | PostgreSQL connection URL for the environment where the API runs |
| `JWT_SECRET`           | Access token signing secret                                      |
| `JWT_REFRESH_SECRET`   | Refresh token signing secret                                     |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID                                           |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret                                       |
| `GOOGLE_BOOKS_API_KEY` | API key for Google Books lookups                                 |

Keep backend secrets in the backend environment.

## Status

Active development. The web MVP is in progress.
