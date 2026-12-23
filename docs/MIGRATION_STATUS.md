# Google backend migration status

## Implemented in the repository

- Static Next.js site for GitHub Pages; the browser calls Apps Script directly and holds no secrets.
- Google sign-in verified by Apps Script, with six-hour sessions checked on every private request.
- GitHub Actions workflow that tests, builds and publishes to `gh-pages`.
- Modular Apps Script CRUD, listing moderation, dashboard, activity, website settings, admin roles, ImageKit authorization/verification/metadata and Drive backup functions.
- Google Sheets schema initializer and stable string identifiers.
- Super Admin administrator management screen and role-aware navigation.
- Google setup and operator guide.

## Still required before launch

- Publish the updated Apps Script code and set `GOOGLE_CLIENT_ID`.
- Follow the setup steps in [DEPLOYMENT.md](DEPLOYMENT.md).
- Configure a private Drive backup folder and verify a restore.

## Data migration status

No PostgreSQL data has been exported or modified. Live database rows could not be inspected because local DB authentication failed. Resolve that access, create and verify a full backup, then perform migration into a staging spreadsheet and reconcile row counts, IDs, relationships, and ImageKit file IDs before cutover.

Spring Boot and PostgreSQL remain in the repository and are not retired. Keep them until data migration and live acceptance tests have passed.
