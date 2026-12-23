# Google backend setup

The migration code keeps the existing Next.js UI and ImageKit delivery. Next.js server routes authenticate admins with Auth.js and send signed requests to Apps Script. Apps Script owns Sheets access and verifies admin status before private reads and writes.

## 1. Create the private spreadsheet

Create a private Google spreadsheet named `AKESHA_REAL_ESTATE_DATABASE`. Restrict editors to the business owner and trusted maintainers. Do not enable public link sharing. Open Apps Script from the spreadsheet (or create a standalone project), copy every `.gs` file from `google-apps-script/`, and copy `appsscript.json` into the project manifest.

In Apps Script **Project Settings → Script Properties**, set:

- `DATABASE_SPREADSHEET_ID`: the spreadsheet ID from its URL.
- `GATEWAY_HMAC_SECRET`: a randomly generated secret with at least 32 random bytes. Set the same value only in the Vercel server environment. Do not put it in the spreadsheet or browser environment.
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`: existing ImageKit values. Keep the private key in Script Properties only.
- `BACKUP_FOLDER_ID`: optional, private Drive folder used for timestamped database backups.
- `BACKUP_FREQUENCY_DAYS`: backup interval from 1 to 30 days (defaults to `1`).
- `BOOTSTRAP_SUPER_ADMIN_EMAIL`: temporary verified Google email for the owner’s first account.

Run `initializeDatabase()` once. It creates the schema sheets and five initial categories. Run `bootstrapSuperAdmin()` once to add the owner’s Google email as the first active Super Admin; it deletes the temporary email property after success. Do not manually add employee accounts until the owner can sign in.

## 2. Deploy Apps Script

Deploy as a Web App that executes as the project owner. The endpoint must accept anonymous POST requests because the Vercel server has no Google user OAuth token to pass through; every POST is HMAC signed, and Apps Script checks the active admin row for all private operations. The endpoint URL is not a secret. Keep the source project and spreadsheet owner-only.

Set access to “Anyone” only if the organization’s Google policy permits it. If anonymous web-app access is blocked, do not make the spreadsheet public or weaken auth. Use a small authenticated Google Cloud Run gateway with a service account and Sheets API instead; its billing and deployment require a separate account setup.

The script exposes only a health check and public reads through `doGet`. Business writes/private operations use the signed `doPost` operation router. Request timestamps, nonces, HMAC signatures, Apps Script role checks, a global per-operation request limit, input validation, and short public-read caching are included. Google quotas and Apps Script’s execution limits still apply.

## 3. Configure Google OAuth

In Google Cloud Console, create a Web OAuth client for the production Vercel hostname and local development hostname. Add the exact callback URLs:

- `https://YOUR_HOST/api/auth/callback/google`
- `http://localhost:3001/api/auth/callback/google` (default for `start-local.ps1`)

Port 3001 avoids clashing with other local apps on 3000. Add this URI alongside any existing ones; do not remove a callback that is still in use. To use another port, run `./start-local.ps1 -Port <number>` and register that exact callback too. Open the site as `localhost`, not `127.0.0.1`, because Google matches the callback exactly.

Keep scopes to basic identity (`openid`, `email`, `profile`). Do not grant the browser Sheets or Drive access. Use a separate OAuth client for production if possible.

## 4. Configure Next.js server environment

Set these values in the Vercel project’s server environment and in a private local `frontend/.env.local`:

```text
AUTH_SECRET=<random secret used only by Auth.js>
AUTH_GOOGLE_ID=<Google OAuth client ID>
AUTH_GOOGLE_SECRET=<Google OAuth client secret>
GOOGLE_APPS_SCRIPT_URL=<deployed Apps Script web app URL>
GATEWAY_HMAC_SECRET=<same value as Apps Script Script Properties>
NEXT_PUBLIC_SITE_URL=<public website URL>
```

Do not prefix any secret with `NEXT_PUBLIC_`. The `GATEWAY_HMAC_SECRET` is shared only between the Next.js server and Apps Script. The ImageKit private key stays only in Apps Script Script Properties.

## 5. Add an employee account

The owner creates the employee’s Google account and adds its verified email under Admin → Administrators with role `ADMIN`. The employee signs in with Google; no app password is created. Deactivation is checked by Apps Script on each admin request. Only a Super Admin can manage administrators or public website settings. Employee deletes are blocked at the Apps Script boundary.

## 6. Backups and recovery

Create a private Drive folder and set `BACKUP_FOLDER_ID`. Run `createDatabaseBackup()` to create a timestamped copy; set `BACKUP_FREQUENCY_DAYS` and run `enableScheduledBackups()` to schedule copies. Backups are not shared publicly and are not automatically deleted. Keep the folder in a business-controlled account with restricted access. To restore, make a copy of a selected backup, verify its sheets and records, then update `DATABASE_SPREADSHEET_ID` to the restored spreadsheet. Never overwrite the only backup.

## 7. Deployment and limitations

The GitHub Pages workflow is replaced with a validation workflow because Pages cannot host Auth.js or Next.js server API routes. Connect the repository to a commercially eligible Vercel project and configure the server variables above. Vercel Hobby is not for commercial use under its current terms. This change does not deploy anything or modify DNS.

Do not retire Spring Boot or PostgreSQL until access to the local PostgreSQL instance is restored, a full backup is verified, data is migrated and reconciled, and the Google backend passes production-like acceptance tests. Current repository access allowed schema inspection, but the local database credentials did not authenticate, so live row counts and migration data have not been verified.

Google Sheets does not enforce relational constraints or transactions. This implementation checks relationships in Apps Script and uses a script lock for writes, but it is intended for small-team, low-volume use. Apps Script quotas and execution time limits can stop operations; monitor the Apps Script dashboard and have a PostgreSQL migration path ready.
