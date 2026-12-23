# Google backend setup

```
Browser (GitHub Pages)  ->  Apps Script web app  ->  private Google Sheet
                        ->  ImageKit (photos and videos)
```

The website is a static export with no server and no secrets. Apps Script runs as the spreadsheet owner, so nobody else needs access to the Sheet. It verifies who an admin is and authorizes every private request.

| Value | Where it lives | Secret? |
|---|---|---|
| ImageKit private key | Apps Script Script Properties | Yes |
| `GOOGLE_CLIENT_ID` | Script Properties and the website | No |
| Apps Script URL | The website | No |
| Google client secret, `AUTH_SECRET`, `GATEWAY_HMAC_SECRET` | Not used any more | n/a |

## 1. Create the private spreadsheet

Create a private Google spreadsheet named `AKESHA_REAL_ESTATE_DATABASE`. Restrict editors to the business owner and trusted maintainers. Do not enable public link sharing. Open Apps Script from the spreadsheet (or create a standalone project), copy every `.gs` file from `google-apps-script/`, and copy `appsscript.json` into the project manifest.

In Apps Script **Project Settings → Script Properties**, set:

- `DATABASE_SPREADSHEET_ID`: the spreadsheet ID from its URL.
- `GOOGLE_CLIENT_ID`: the Google OAuth client ID from step 3. It must match the website's exactly.
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`: existing ImageKit values. Keep the private key in Script Properties only.
- `BACKUP_FOLDER_ID`: optional, private Drive folder used for timestamped database backups.
- `BACKUP_FREQUENCY_DAYS`: backup interval from 1 to 30 days (defaults to `1`).
- `BOOTSTRAP_SUPER_ADMIN_EMAIL`: temporary verified Google email for the owner's first account.

Properties starting with `SESSION_` are created automatically, one per signed-in admin tab. Deleting one signs that tab out.

Run `initializeDatabase()` once. It creates the schema sheets and five initial categories. Run `bootstrapSuperAdmin()` once to add the owner's Google email as the first active Super Admin; it deletes the temporary email property after success.

## 2. Deploy Apps Script

Deploy as a Web App that executes as the owner, with access set to "Anyone". The browser calls it directly, so its address is public. Every private operation needs a valid admin session.

How sign-in works:

1. Google's button gives the browser a signed token for this site.
2. Apps Script asks Google whether the token is genuine, checks that it was issued for `GOOGLE_CLIENT_ID`, has not expired, has a verified email and has not been used before, then looks up the email in `AdminUsers`.
3. It returns a random session token that lasts six hours. Only a hash of it is stored.
4. Each private request sends that token. Apps Script checks the session, that the administrator is still active, and the role.

Public form posts are limited to 15 a minute for each form across all visitors, and include a hidden field that catches simple bots. Apps Script cannot see visitors' IP addresses, so add a CAPTCHA if spam becomes a problem. Google quotas and execution limits still apply.

## 3. Configure Google sign-in

In Google Cloud Console, open the Web OAuth client and add these **Authorized JavaScript origins** (an origin has no path and no trailing slash):

- `https://saurav5155.github.io` (or the custom domain)
- `http://localhost:3001` and `http://localhost` for local development

Redirect URIs and the client secret are not used. Keep scopes to basic identity. Do not grant the browser Sheets or Drive access.

## 4. Website settings

See [DEPLOYMENT.md](DEPLOYMENT.md) for GitHub. For local development, set these in `frontend/.env.local`:

```text
NEXT_PUBLIC_APPS_SCRIPT_URL=<deployed Apps Script web app URL>
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<Google OAuth client ID>
```

Every `NEXT_PUBLIC_` value becomes part of the public website. Never put a secret in one.

## 5. Add an employee account

The owner adds the employee's Google email under Admin → Administrators with role `ADMIN`. The employee signs in with Google; no app password is created. Deactivation takes effect on their next request. Only a Super Admin can manage administrators or public website settings, or delete anything.

## 6. Backups and recovery

Create a private Drive folder and set `BACKUP_FOLDER_ID`. Run `createDatabaseBackup()` to create a timestamped copy; set `BACKUP_FREQUENCY_DAYS` and run `enableScheduledBackups()` to schedule copies. Backups are not shared publicly and are not automatically deleted. Keep the folder in a business-controlled account with restricted access. To restore, make a copy of a selected backup, verify its sheets and records, then update `DATABASE_SPREADSHEET_ID` to the restored spreadsheet. Never overwrite the only backup.

## 7. Limitations

- The admin session is readable by scripts running on the site, and every GitHub Pages project under the same `github.io` account shares one origin. Don't publish untrusted code there. A custom domain avoids sharing the origin.
- Listings load in the browser, so individual properties have no link previews of their own and may rank less well in search.
- Google Sheets does not enforce relational constraints or transactions. This is intended for small-team, low-volume use.
- Do not retire Spring Boot or PostgreSQL until a full backup is verified and the data is migrated and reconciled.
