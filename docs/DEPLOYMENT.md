# Deployment preparation

> This guide describes the legacy Spring Boot/PostgreSQL container deployment. The approved Google backend target is documented in [GOOGLE_BACKEND_SETUP.md](GOOGLE_BACKEND_SETUP.md). Keep this route available for rollback until migration validation is complete.

This repository is prepared for container-based deployment with Docker Compose. Nothing in this guide deploys the application, changes DNS, or configures a production provider account.

## Required production values

Create a private root `.env` from `.env.example`. Keep it out of source control. Configure:

- `POSTGRES_PASSWORD`: a newly generated, unique database password.
- `ADMIN_BOOTSTRAP_USERNAME` and `ADMIN_BOOTSTRAP_PASSWORD`: a temporary first-admin account. Use a unique password of 12–72 UTF-8 bytes.
- `SPRING_PROFILES_ACTIVE=prod` and `SESSION_COOKIE_SECURE=true`.
- `FRONTEND_ORIGIN`: the exact HTTPS origin serving the Next.js application.
- `NEXT_PUBLIC_SITE_URL`: the public HTTPS website URL.
- `NEXT_PUBLIC_API_BASE_URL`: the HTTPS Spring Boot API base URL ending in `/api`.
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, and `IMAGEKIT_URL_ENDPOINT`: backend provider values. Never set the private key in a `NEXT_PUBLIC_*` variable.

Set the host ports only if required by the host reverse proxy. Compose binds PostgreSQL, Spring Boot and Next.js to loopback by default so they are not directly exposed to the public network. Put a TLS reverse proxy or managed ingress in front of the application and configure firewall rules for the host.

## Start and verify

On a host with Docker Compose installed:

```powershell
docker compose --env-file .env config
docker compose --env-file .env up --build -d
docker compose ps
```

The PostgreSQL data is stored in the named `akesha_postgres_data` volume. Flyway applies schema migrations during backend startup. Take a database backup before deploying a release that introduces migrations, and verify `/actuator/health` and the public website after startup.

The browser-facing API URL is baked into the Next.js build. Set `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_SITE_URL` before building the frontend image. Set `FRONTEND_ORIGIN` to the same exact origin used by the browser so Spring Security CORS and session cookies work.

## First admin and secrets

After the first successful backend startup, sign in with the temporary bootstrap account and confirm the account works. Remove both bootstrap values from `.env`, then restart the backend. Bootstrap settings only create the account when the username does not already exist; they do not reset an existing password.

Use a secrets manager for production database and ImageKit credentials when the chosen host supports one. Rotate any credential that has been exposed or reused elsewhere. Never commit `.env`, database backups, PostgreSQL data directories, or provider credentials.

## Before public launch

- Confirm database backups and a tested restore procedure.
- Confirm the reverse proxy forwards HTTPS and the application host ports remain private.
- Confirm production website/API origins, secure session cookies, and admin sign-in.
- Verify property CRUD, owner listing moderation, enquiry handling, ImageKit upload verification and deletion retries against production-like credentials.
- Check ImageKit storage, bandwidth and video processing usage and configure provider alerts.
- Verify privacy, terms, public contact details and owner consent text with the business.
