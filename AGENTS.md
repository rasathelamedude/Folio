# Folio agent instructions

## Product context

Folio is a social platform for book readers to reflect on what they read and share their thoughts. Readers can post insights, share memorable quotes, describe how they applied ideas from books in daily life, follow readers whose taste they trust, and build a personal library. Folio’s motto is _Read. Reflect. Share._ Use that purpose to guide product decisions. Prioritize helping readers articulate their thoughts and discover other readers’ perspectives.

## Project priorities

Folio is in active MVP development, and most of the backend already exists. Prioritize the web frontend and its integrations. Use the existing backend as the starting point and complete missing backend work when it is required for the current feature. Keep unrelated refactors out of the change.

## Technology and repository layout

- `web/` contains the web frontend. Inspect its package manifest and configuration to identify the framework and commands. `backend/` contains the Bun and ElysiaJS REST API, backed by PostgreSQL and Drizzle. Authentication uses JWT and Google OAuth.
- Define TypeScript types in the root `types/` directory. Import those definitions from both `web/` and `backend/` using the repository’s existing import conventions. Reuse shared request and response types across the API boundary and keep runtime validation where the backend handles incoming requests.
- Within `backend/src/`, start with `routes/` for endpoints, `controllers/` for request handlers, `services/` for business logic, `database/` for the Drizzle client and schema, `middleware/` for auth and error handling, and `lib/` for provider integrations such as Google Books and Google OAuth. Drizzle migrations live in `backend/drizzle/`. Verify these conventions against the actual code before editing.

## Start with the repository

- Read the root README, existing agent instructions, and any available product specs, design references, and API docs. Check setup instructions against the current tree and package scripts. Check the working tree and preserve changes already in progress.
- Before implementing a feature, trace a comparable backend flow from its route through authentication, authorization, validation, business logic, persistence, and response handling. Read its tests and the relevant schema or migrations.
- Learn the author's conventions from representative code. Follow the existing folder structure, naming, module boundaries, response and error shapes, and testing patterns. Where patterns differ, use the closest maintained implementation. Prefer clear names, small focused changes, and existing helpers.
- Use the existing package manager, test configuration, and local environment. If a product decision affects shared architecture or user-facing behavior, state the decision needed and continue work that can proceed independently.

## Frontend and integrations

- Build one complete user flow at a time, from the screen through the real API and back. Reuse existing frontend components, tokens, and interaction patterns. Use approved screens and workflows as the reference and edit existing screens in place.
- Verify endpoint paths, methods, payloads, response fields, pagination, authorization, and error behavior in the backend code and tests. If the implementation and documentation disagree, record the discrepancy and resolve it against the intended behavior before relying on it.
- Reuse the project's API client and auth/session handling. If neither exists, add only the shared behavior the current flows need. Keep credentials and privileged operations server-side.
- For Google sign-in, verify the browser redirect and callback flow and how the web app handles cancelled sign-in, expired sessions, and sign-out. For book lookup, use the existing backend Google Books integration and follow its book identifiers and metadata shape. Keep backend secrets out of client-side code and logs.
- Cover the states users can encounter, including loading, empty results, validation errors, expired sessions, denied access, and failed requests. Preserve keyboard access and responsive layouts. Use realistic sample content where fixtures are needed and call out any flow still using mocked data.
- Follow established product rules for visibility, permissions, notifications, and moderation. When those rules are unclear, surface the specific gap before introducing behavior that affects who can see or change user data.
- Use each external integration's local or test mode where available. For callbacks and mutations that can be retried, verify that repeated requests have the intended effect.

## Review the backend while integrating

- Start with the code the frontend will call. Review relevant authorization and ownership checks, visibility rules, validation, pagination, duplicate writes, media handling, and error responses. Focus on paths and edge cases present in the repository.
- For each finding, give the file and line, affected flow, expected and observed behavior, and impact. Separate confirmed defects from suspected issues. Verify through code, existing tests, or a focused test with local data.
- Fix confirmed defects that block the current flow when the intended behavior is clear. Keep the fix focused and add a regression test when existing coverage would miss it. Report confirmed issues outside the current task with enough detail to locate and prioritize them.
- Use local or disposable data for verification. Preserve compatibility for existing callers and stored data. Flag changes to public contracts, permissions, or schema that require a product or migration decision.

## Verify and report

- Start the local API and database containers with Docker Compose from `backend/`. Read the Compose file and environment example first, then run `docker compose up -d` with the required local configuration. Use the API port published by Compose. Wait for the database and API to be ready and follow the repository’s migration setup before running endpoint tests.
- Put endpoint test scripts in `backend/tests/`. Follow existing scripts for setup and execution, and exercise the real local API over HTTP. Use disposable test data and cover the success and failure cases relevant to the change.
- Run the relevant repository checks. Exercise the integrated flow with the real local backend and check the failure paths that matter for the change. For web UI work, verify narrow and wide browser layouts, keyboard navigation, and focus behavior.
- Report what works end to end, which backend findings were fixed or remain open, and which checks ran. Identify any check blocked by missing services, credentials, or environment setup.
