# Google backend migration status

## Implemented in the repository

- Auth.js Google OAuth and server-only session checks.
- A same-origin Next.js API gateway; browser code no longer calls Spring Boot directly.
- HMAC signed Next.js-to-Apps-Script requests with nonce/timestamp replay checks.
- Modular Apps Script CRUD, listing moderation, dashboard, activity, website settings, admin roles, ImageKit authorization/verification/metadata and Drive backup functions.
- Google Sheets schema initializer and stable string identifiers.
- Super Admin administrator management screen and role-aware navigation.
- Google setup and operator guide.

## Still requires Google/business account setup

- Create the private spreadsheet, set Script Properties, run the schema/bootstrap functions, and deploy the Apps Script web app.
- Create Google OAuth credentials and configure Vercel environment variables.
- Confirm Workspace policy allows an anonymous web-app endpoint. If not, use an authenticated Cloud Run gateway.
- Configure a private Drive backup folder and verify a restore.
- Create the employee Google account and approve its email.
- Connect Vercel and confirm the commercial plan. No production deployment or DNS change has been made.

## Data migration status

No PostgreSQL data has been exported or modified. Live database rows could not be inspected because local DB authentication failed. Resolve that access, create and verify a full backup, then perform migration into a staging spreadsheet and reconcile row counts, IDs, relationships, and ImageKit file IDs before cutover.

Spring Boot and PostgreSQL remain in the repository and are not retired. Keep them until data migration and live acceptance tests have passed.
