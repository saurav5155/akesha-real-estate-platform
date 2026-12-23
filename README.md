# Akesha Real Estate

Responsive property listing and management application for Akesha Real Estate, Patna. The approved target uses Next.js, Auth.js Google OAuth, a signed server-to-server Apps Script gateway, private Google Sheets, and ImageKit. The previous Spring Boot/PostgreSQL runtime remains available during migration and rollback.

Migration setup: [docs/GOOGLE_BACKEND_SETUP.md](docs/GOOGLE_BACKEND_SETUP.md). Current implementation limits and external setup still required: [docs/MIGRATION_STATUS.md](docs/MIGRATION_STATUS.md).

## Repository layout

- `frontend/` — Next.js App Router customer site and admin dashboard.
- `backend/` — Spring Boot REST API and modular business services.
- `docs/PRD.md` — product and technical requirements (Version 1.4).
- `docs/CODEX_INSTRUCTIONS.md` — implementation constraints and workflow.
- `docker-compose.yml` — local PostgreSQL service.
- `docs/DEPLOYMENT.md` — production environment and deployment preparation.

## Prerequisites

- Node.js 20.9 or newer and npm.
- Java 21.
- Maven 3.6.3 or newer.
- Docker Desktop (for the provided local PostgreSQL service), or a PostgreSQL 15+ instance.

## Local setup

### Legacy Spring Boot/PostgreSQL local stack

The following Docker instructions are retained for rollback and migration validation. They do not run the new Google backend.

1. Copy `.env.example` to `.env`; set a unique local `POSTGRES_PASSWORD` and temporary first-admin username/password.
2. Add ImageKit values to the root `.env` if you want to use direct media uploads. The private key is passed to Spring Boot only.
3. Run `docker compose up --build` from the repository root.
4. Open `http://localhost:3000`. OpenAPI docs are available at `http://localhost:8080/swagger-ui/index.html`.
5. After the first successful admin account creation, remove both bootstrap values from `.env` and restart `backend`.

### Run services separately

Use Java 21, Maven and Node 20.9+. Start the database with `docker compose up -d postgres`. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`, then export the backend values into the Spring Boot process environment and run `mvn spring-boot:run` from `backend/`. Run `npm ci` and `npm run dev` from `frontend/`.

The current implementation includes the Next.js customer site, public property/category/detail routes, SEO metadata/sitemap/robots, admin authentication, property/category/customer/enquiry management, direct ImageKit uploads, provider-side asset verification, CDN delivery, responsive image transformations, and video playback. Flyway migration `V1` creates the domain schema and seeds the five agreed categories.

The API specification and interactive UI are available at `http://localhost:8080/swagger-ui/index.html` after the backend starts. The OpenAPI JSON is at `http://localhost:8080/v3/api-docs`.

## Legacy password admin account

There is no public admin registration. For the initial setup only, set `ADMIN_BOOTSTRAP_USERNAME` and `ADMIN_BOOTSTRAP_PASSWORD` in the backend runtime environment, then start Spring Boot. The backend creates the account if that username does not already exist and stores only a BCrypt password hash. Use a password of at least 12 characters and within BCrypt's 72-byte input limit. Remove both bootstrap variables after the account is created. If neither variable is set, no admin account is created.

Admin authentication uses a server-side session and an `HttpOnly` session cookie. The frontend obtains a CSRF token from `GET /api/auth/csrf`, sends it with login/logout and other state-changing requests, and checks the session with `GET /api/auth/me`. Admin APIs require an authenticated `ADMIN` session.

## Legacy configuration and secrets

Never commit `.env`, `.env.local`, database passwords, or ImageKit API credentials. `IMAGEKIT_PRIVATE_KEY` must only be configured in the Spring Boot runtime environment or a production secrets manager. Never use a `NEXT_PUBLIC_` variable for private credentials.

For production, configure HTTPS and set `SESSION_COOKIE_SECURE=true`; replace local origins and database settings with the project owner's authorized deployment values.

## Legacy ImageKit setup and operations

See [docs/IMAGEKIT_OPERATIONS.md](docs/IMAGEKIT_OPERATIONS.md) for account setup, upload flow, provider usage monitoring, current plan limits, and cost controls. ImageKit credentials belong in the Spring Boot environment only. The frontend uses a public key only in the authenticated upload flow and never receives the private key.

Set `MAX_IMAGES_PER_PROPERTY`, `MAX_VIDEOS_PER_PROPERTY`, `MAX_IMAGE_SIZE_BYTES`, `MAX_VIDEO_SIZE_BYTES`, and `IMAGEKIT_STORAGE_ALERT_BYTES` in the backend environment to adjust upload and local usage thresholds. The admin dashboard reports registered media storage; monitor bandwidth and video processing in ImageKit Usage Analytics and configure usage alerts in the provider account.

Production preparation and the current deployment boundary are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Docker Compose runs the full local stack; the production owner must provide hosted database, domain and secret-store access before a live deployment.

## Previous GitHub Pages deployment

The prior static Pages build remains available until a new Vercel project is configured. The new Auth.js and Apps Script routes require a Next.js server and cannot be deployed as a static Pages export. The current GitHub Actions workflow now validates the app only; it does not change the production site.

## Runtime notes

The backend build targets Java 21. Confirm `java --version` reports 21 before starting Spring Boot. The currently installed Java runtime on the development workstation may need to be upgraded. Backend migrations run automatically on startup through Flyway; Hibernate validates the schema rather than modifying it.
