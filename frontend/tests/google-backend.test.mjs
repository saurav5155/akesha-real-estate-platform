import assert from "node:assert/strict";
import crypto from "node:crypto";
import { beforeEach, test } from "node:test";
import { createAppsScript } from "./support/apps-script-runtime.mjs";
import { ApiError, callBackend } from "../lib/backend.ts";
import { loginErrorForCode, loginErrorMessage, loginErrorPath } from "../lib/auth-errors.ts";

const OWNER = "owner@example.com";
const EMPLOYEE = "employee@example.com";
let script, sessions, sent;

beforeEach(() => {
  process.env.NEXT_PUBLIC_APPS_SCRIPT_URL = "https://script.invalid/exec";
  script = createAppsScript();
  sessions = new Map();
  globalThis.fetch = async (url, init) => {
    sent = { url, ...init };
    return Response.json(init.method === "GET" ? script.get(Object.fromEntries(new URL(url).searchParams)) : script.post(init.body));
  };
});

const signIn = (email, claims) => callBackend({ method: "POST", path: "/auth/google", body: { credential: script.googleToken(email, claims) } });
async function call(method, path, email = "", body = {}, query = {}) {
  if (email && !sessions.has(email)) sessions.set(email, (await signIn(email)).token);
  return callBackend({ method, path, body, query }, sessions.get(email));
}
const failure = async (promise) => { const e = await promise.then(() => assert.fail("expected a rejection"), (x) => x); assert.ok(e instanceof ApiError, e); return e; };
const enquiry = (extra) => ({ contactName: "Test", mobileNumber: "+919876543210", message: "Hi", privacyConsent: true, ...extra });

const awkward = ['=IMPORTXML("https://evil.invalid","//a")', "=1+1", "+1+1", "-2+3", "@SUM(A1)", "'=1+1", "'quoted'", "\t=1+1", "10-20", "007", "1e5", "TRUE", "₹50 लाख – ₹1 करोड़", "सौरव कुमार 🏠👨‍👩‍👧", "a\n=b", "\"x\", <b>&amp;"];

for (const text of awkward) {
  test(`enquiry text is stored literally: ${JSON.stringify(text)}`, async () => {
    await call("POST", "/enquiries", "", enquiry({ message: text, budget: text, preferredLocation: text, email: text }));
    const row = script.lastRow("Enquiries");
    for (const field of ["message", "budget", "preferredLocation", "email"]) assert.equal(row[field], text);
  });
}

test("phone numbers keep their plus sign, leading zeros and spacing", async () => {
  for (const phone of ["+919876543210", "09876543210", "+91 98765 43210", "(0612) 222-3333"]) {
    await call("POST", "/enquiries", "", enquiry({ mobileNumber: phone }));
    assert.equal(script.lastRow("Enquiries").phoneNumber, phone);
  }
});

test("listing requests are literal, and survive approval and conversion", async () => {
  const [category] = await call("GET", "/categories");
  const title = '=HYPERLINK("https://evil.invalid","घर")';
  const { id } = await call("POST", "/listing-requests", "", { ownerName: "=1+1", mobileNumber: "+919876543210", title, location: "+5", description: "=2", email: "=3", categoryId: category.id, offerType: "SALE", price: 5000000 });
  let row = script.lastRow("ListingRequests");
  assert.deepEqual([row.ownerName, row.phoneNumber, row.propertyTitle, row.location, row.description, row.email, row.expectedPrice], ["=1+1", "+919876543210", title, "+5", "=2", "=3", 5000000]);
  await call("PATCH", `/admin/listing-requests/${id}/decision`, OWNER, { status: "APPROVED", reviewNote: "=4" });
  await call("POST", `/admin/listing-requests/${id}/convert`, OWNER);
  row = script.lastRow("ListingRequests");
  assert.deepEqual([row.ownerName, row.propertyTitle, row.adminNotes], ["=1+1", title, "=4"]);
  assert.equal(script.lastRow("Properties").title, title);
});

test("non-string JSON values cannot smuggle in a formula", async () => {
  await call("POST", "/enquiries", "", enquiry({ propertyId: ["=1+1"], preferredCategoryId: { a: 1 } }));
  assert.equal(script.lastRow("Enquiries").propertyId, "=1+1");
});

test("booleans and numbers keep their types", async () => {
  await call("POST", "/enquiries", "", enquiry());
  assert.equal(script.lastRow("Enquiries").privacyConsent, true);
  assert.equal(typeof script.sheets.Categories.data[1][5], "number");
});

test("different Hindi searches do not share a cached result", async () => {
  const [category] = await call("GET", "/categories");
  for (const location of ["पटना", "राँची"]) await call("POST", "/admin/properties", OWNER, { title: "T", slug: location === "पटना" ? "a" : "b", categoryId: category.id, location, publicationStatus: "PUBLISHED" });
  assert.equal((await call("GET", "/properties", "", {}, { location: "पटना" })).content[0].slug, "a");
  assert.equal((await call("GET", "/properties", "", {}, { location: "राँची".slice(0, 4) })).content[0].slug, "b");
});

test("employees cannot use Super Admin operations", async () => {
  const { adminId } = await call("POST", "/admin/users", OWNER, { email: EMPLOYEE, role: "ADMIN" });
  await call("GET", "/admin/customers", EMPLOYEE);
  for (const [method, path] of [["GET", "/admin/users"], ["PATCH", `/admin/users/${adminId}`], ["PUT", "/admin/website-settings"], ["DELETE", "/admin/categories/x"]]) {
    assert.equal((await failure(call(method, path, EMPLOYEE, { role: "SUPER_ADMIN" }))).status, 403);
  }
});

test("outages in every form report as unavailable without detail", async () => {
  for (const reply of [() => new Response("<html>secret-id</html>"), () => new Response("secret-id", { status: 500 }), () => Response.json(null), () => Response.json({ status: 500, data: { error: "No access to secret-id", code: "REQUEST_FAILED" } })]) {
    globalThis.fetch = async () => reply();
    const error = await failure(callBackend({ method: "POST", path: "/auth/google" }));
    assert.equal(error.code, "BACKEND_UNAVAILABLE");
    assert.doesNotMatch(JSON.stringify(error), /secret-id/);
  }
});

test("Apps Script hides unexpected runtime errors", async () => {
  script.context.SpreadsheetApp.openById = () => { throw new Error("No permission for spreadsheet secret-id"); };
  for (const reply of [script.get({ path: "/categories" }), script.get({ path: "/properties" })]) {
    assert.deepEqual(reply, { status: 500, data: { error: "Request failed", code: "INTERNAL_ERROR" } });
  }
});

test("missing ImageKit settings are reported with their own code", async () => {
  const [category] = await call("GET", "/categories");
  const property = await call("POST", "/admin/properties", OWNER, { title: "T", categoryId: category.id, location: "Patna" });
  const error = await failure(call("POST", "/admin/media/upload-auth", OWNER, { propertyId: property.id, mediaType: "IMAGE", mimeType: "image/png", fileSize: 10 }));
  assert.deepEqual([error.status, error.code], [503, "IMAGEKIT_NOT_CONFIGURED"]);
});

test("photos and videos can be authorized, uploaded and registered", async () => {
  Object.assign(script.properties, { IMAGEKIT_PUBLIC_KEY: "public_x", IMAGEKIT_PRIVATE_KEY: "private_x", IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/test" });
  const [category] = await call("GET", "/categories");
  const property = await call("POST", "/admin/properties", OWNER, { title: "T", categoryId: category.id, location: "Patna" });
  const upload = async (mediaType, mimeType, fileType) => {
    const auth = await call("POST", "/admin/media/upload-auth", OWNER, { propertyId: property.id, mediaType, mimeType, fileSize: 10, fileName: "घर 1.x" });
    assert.equal(auth.signature, crypto.createHmac("sha1", "private_x").update(auth.token + auth.expire).digest("hex"));
    assert.ok(!JSON.stringify(auth).includes("private_x"));
    const filePath = `${auth.folder}/${auth.fileName}`;
    script.imageKitAssets[mediaType] = { fileId: mediaType, name: auth.fileName, filePath, url: `https://ik.imagekit.io/test${filePath}?updatedAt=1`, fileType, mime: mimeType, size: 10 };
    return call("POST", `/admin/properties/${property.id}/media/${mediaType}`, OWNER, { fileId: mediaType, displayOrder: 0, primary: mediaType === "IMAGE" });
  };
  assert.equal((await upload("IMAGE", "image/png", "image")).images[0].primary, true);
  const media = await upload("VIDEO", "video/mp4", "non-image");
  assert.deepEqual([media.images.length, media.videos.length], [1, 1]);
  assert.match(media.images[0].thumbnailUrl, /^[^?]+\?tr=[^?]+$/);
  assert.match(media.videos[0].thumbnailUrl, /^[^?]+\/ik-thumbnail\.jpg\?tr=[^?]+$/);
  // Moving the primary photo leaves exactly one.
  script.imageKitAssets.IMAGE2 = { ...script.imageKitAssets.IMAGE, fileId: "IMAGE2" };
  const second = (await call("POST", `/admin/properties/${property.id}/media/IMAGE`, OWNER, { fileId: "IMAGE2", displayOrder: 1 })).images[1];
  const moved = await call("PUT", `/admin/media/IMAGE/${second.id}`, OWNER, { displayOrder: 1, primary: true });
  assert.deepEqual(moved.images.map((image) => image.primary), [false, true]);
  const error = await failure(call("POST", `/admin/properties/${property.id}/media/IMAGE`, OWNER, { fileId: "missing" }));
  assert.equal(error.code, "IMAGEKIT_UNAVAILABLE");
});

test("non-ASCII text survives the trip in bodies and searches", async () => {
  for (const text of ["पटना में घर", "₹50,00,000", "🏠🔑👩🏽‍💼", "العربية 中文 é e\u0301"]) {
    await call("POST", "/enquiries", "", enquiry({ message: text }));
    assert.equal(script.lastRow("Enquiries").message, text);
    await call("GET", "/properties", "", {}, { location: text });
  }
});

test("browser requests avoid preflight checks and never put a session in the address", async () => {
  await call("GET", "/admin/customers", OWNER);
  assert.deepEqual([sent.method, sent.url, sent.headers], ["POST", "https://script.invalid/exec", { "Content-Type": "text/plain;charset=utf-8" }]);
  await call("GET", "/categories", OWNER);
  assert.deepEqual([sent.method, sent.headers], ["GET", undefined]);
  assert.ok(!sent.url.includes(sessions.get(OWNER)));
});

test("an approved Google account gets a six-hour session", async () => {
  const session = await signIn("Owner@Example.com");
  assert.match(session.token, /^[0-9a-f]{64}$/);
  assert.equal(session.role, "SUPER_ADMIN");
  assert.ok(Math.abs(session.expiresAt - Date.now() - 6 * 3600e3) < 5000);
  assert.ok(script.lastRow("AdminUsers").lastLoginAt);
  assert.equal((await callBackend({ method: "POST", path: "/auth/session" }, session.token)).role, "SUPER_ADMIN");
  assert.ok(!JSON.stringify(script.properties).includes(session.token), "only a hash of the session is stored");
});

test("forged, expired, foreign, unverified and reused Google tokens are refused", async () => {
  const past = String(Math.floor(Date.now() / 1000) - 10);
  for (const claims of [{ genuine: false }, { aud: "another-site" }, { iss: "https://evil.invalid" }, { exp: past }, { email_verified: "false" }, { email_verified: undefined }, { email: "" }]) {
    assert.equal((await failure(signIn(OWNER, claims))).code, "INVALID_GOOGLE_LOGIN", JSON.stringify(claims));
  }
  const credential = script.googleToken(OWNER);
  const use = () => callBackend({ method: "POST", path: "/auth/google", body: { credential } });
  await use();
  assert.equal((await failure(use())).code, "INVALID_GOOGLE_LOGIN");
  assert.equal(Object.keys(script.properties).filter((k) => k.startsWith("SESSION_")).length, 1);
});

test("Google's answer is trusted over what the token claims about itself", async () => {
  const token = script.googleToken("stranger@example.com");
  const [head, , signature] = token.split(".");
  const altered = [head, Buffer.from(JSON.stringify({ aud: "test-client", iss: "accounts.google.com", exp: 9e9, email: OWNER, email_verified: true })).toString("base64url"), signature].join(".");
  assert.equal((await failure(callBackend({ method: "POST", path: "/auth/google", body: { credential: altered } }))).code, "INVALID_GOOGLE_LOGIN");
});

test("junk sign-ins never reach Google, and plausible ones are limited", async () => {
  for (const credential of ["", "x", "a.b.c", "x".repeat(9000), null, {}, script.googleToken(OWNER, { aud: "other" })]) await failure(callBackend({ method: "POST", path: "/auth/google", body: { credential } }));
  assert.equal(script.requests.length, 0);
  for (let i = 0; i < 70; i++) await failure(signIn(OWNER, { genuine: false }));
  assert.ok(script.requests.length <= 60);
});

test("private operations refuse missing, fake, expired and signed-out sessions", async () => {
  const { token } = await signIn(OWNER);
  const attempt = (session, path = "/admin/customers", method = "GET") => callBackend({ method, path }, session);
  await attempt(token);
  for (const bad of [undefined, "", OWNER, "0".repeat(64), token.slice(1), `${token}0`, [token], { email: OWNER }, "__proto__"]) {
    for (const [method, path] of [["GET", "/admin/customers"], ["POST", "/admin/properties"], ["DELETE", "/admin/properties/x"], ["POST", "/auth/session"], ["GET", "/admin/../categories"]]) {
      const error = await failure(attempt(bad, path, method));
      assert.deepEqual([error.status, error.code], [401, "SIGN_IN_REQUIRED"]);
    }
  }
  assert.equal(script.get({ path: "/admin/customers", session: token }).status, 401);
  const old = JSON.stringify({ request: { method: "GET", path: "/admin/customers" }, actorEmail: OWNER, timestamp: Date.now(), nonce: "n".repeat(36), signature: "" });
  assert.equal(script.post(old).status, 401);

  await callBackend({ method: "POST", path: "/auth/logout" }, token);
  assert.equal((await failure(attempt(token))).code, "SIGN_IN_REQUIRED");

  const second = (await signIn(OWNER)).token;
  const key = Object.keys(script.properties).find((k) => k.startsWith("SESSION_"));
  script.properties[key] = JSON.stringify({ email: OWNER, expiresAt: Date.now() - 1 });
  assert.equal((await failure(attempt(second))).code, "SIGN_IN_REQUIRED");
  await signIn(OWNER);
  assert.ok(!(key in script.properties), "expired sessions are cleaned up");
});

test("deactivating an administrator ends access immediately", async () => {
  const { adminId } = await call("POST", "/admin/users", OWNER, { email: EMPLOYEE, role: "ADMIN" });
  await call("GET", "/admin/customers", EMPLOYEE);
  await call("PATCH", `/admin/users/${adminId}`, OWNER, { status: "INACTIVE" });
  assert.equal((await failure(call("GET", "/admin/customers", EMPLOYEE))).code, "ADMIN_INACTIVE");
});

test("each sign-in failure has its own login message", async () => {
  const shown = async (promise) => loginErrorForCode((await failure(promise)).code);
  const { adminId } = await call("POST", "/admin/users", OWNER, { email: EMPLOYEE, role: "ADMIN" });
  await call("PATCH", `/admin/users/${adminId}`, OWNER, { status: "INACTIVE" });
  const seen = [await shown(signIn(OWNER, { genuine: false })), await shown(signIn("stranger@example.com")), await shown(signIn(EMPLOYEE))];
  delete script.properties.GOOGLE_CLIENT_ID;
  seen.push(await shown(signIn(OWNER)));
  globalThis.fetch = async () => { throw new TypeError("fetch failed"); };
  seen.push(await shown(signIn(OWNER)));
  [/wasn't completed/, /isn't registered/, /inactive/, /isn't fully configured/, /temporarily unavailable/].forEach((pattern, i) => assert.match(seen[i], pattern));
});

test("login page ignores untrusted error values", () => {
  for (const value of ["<script>", "constructor", "__proto__", "Configuration"]) assert.equal(loginErrorMessage(value), "Sign-in couldn't be completed. Please try again.");
  assert.match(loginErrorPath("constructor"), /SignInFailed$/);
  assert.equal(loginErrorMessage(null), "");
});

test("public forms refuse bots, oversized posts and floods", async () => {
  assert.equal((await failure(call("POST", "/enquiries", "", enquiry({ contactUrl: "http://spam.invalid" })))).status, 400);
  assert.equal((await failure(call("POST", "/enquiries", "", enquiry({ email: "x".repeat(31000) })))).status, 413);
  const results = await Promise.allSettled(Array.from({ length: 40 }, () => call("POST", "/enquiries", "", enquiry())));
  const refused = results.filter((r) => r.status === "rejected");
  assert.ok(refused.length >= 10 && refused.every((r) => r.reason.status === 429));
});

test("malformed requests are refused cleanly", () => {
  for (const raw of ["", "{", "null", "[]", '{"request":null}', '{"request":"x"}', '{"request":{"method":"POST","path":["/admin/users"],"body":null}}']) {
    const { status } = script.post(raw);
    assert.ok(status === 400 || status === 401, `${raw} gave ${status}`);
  }
});
