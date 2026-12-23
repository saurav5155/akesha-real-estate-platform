import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { apiFetch, signInWithGoogle, signOut } from "../lib/api-client.ts";
import { currentSession, saveSession, sessionEndReason } from "../lib/session.ts";

process.env.NEXT_PUBLIC_APPS_SCRIPT_URL = "https://script.invalid/exec";
const store = new Map();
globalThis.window = { sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) } };
const reply = (data, status = 200) => Response.json({ status, data });
const session = (token, ms = 60000) => ({ token, expiresAt: Date.now() + ms, role: "ADMIN" });
beforeEach(() => { store.clear(); });

test("simultaneous reads share a request, but never across a change", async () => {
  const calls = [];
  globalThis.fetch = async (_url, { method }) => { calls.push(method); await new Promise((r) => setTimeout(r, 5)); return reply(calls.length); };
  await Promise.all([apiFetch("/a"), apiFetch("/a"), apiFetch("/b")]);
  assert.equal(calls.length, 2);
  await apiFetch("/a");
  assert.equal(calls.length, 3);
  const stale = apiFetch("/a");
  await apiFetch("/a", { method: "POST" });
  await Promise.all([stale, apiFetch("/a")]);
  assert.deepEqual(calls.slice(3), ["GET", "POST", "GET"]);
});

test("a failed read is not remembered", async () => {
  globalThis.fetch = async () => reply({ error: "no", code: "X" }, 503);
  await assert.rejects(Promise.all([apiFetch("/a"), apiFetch("/a")]), { status: 503, code: "X" });
  globalThis.fetch = async () => reply("ok");
  assert.equal(await apiFetch("/a"), "ok");
});

test("private calls send the session; public calls don't", async () => {
  let body;
  globalThis.fetch = async (_url, init) => { body = init.body && JSON.parse(init.body); return reply(null); };
  saveSession(session("t1"));
  await apiFetch("/admin/customers?q=%E0%A4%98%E0%A4%B0&page=0");
  assert.deepEqual([body.session, body.request], ["t1", { method: "GET", path: "/admin/customers", query: { q: "घर", page: "0" }, body: {} }]);
  await apiFetch("/enquiries", { method: "POST", body: "{}" });
  assert.equal(body.session, undefined);
});

test("signed-out and expired tabs don't call the backend", async () => {
  globalThis.fetch = async () => assert.fail("should not be called");
  await assert.rejects(apiFetch("/admin/customers"), { status: 401 });
  saveSession(session("t1", -1));
  await assert.rejects(apiFetch("/admin/customers"), { status: 401 });
  assert.equal(sessionEndReason(), "SIGN_IN_REQUIRED");
});

test("a rejected session ends, but not a newer one, and not for other errors", async () => {
  globalThis.fetch = async () => reply({ error: "no", code: "ADMIN_INACTIVE" }, 403);
  saveSession(session("t1"));
  const late = apiFetch("/admin/a");
  saveSession(session("t2"));
  await assert.rejects(late);
  assert.equal(currentSession().token, "t2");
  await assert.rejects(apiFetch("/admin/a"));
  assert.deepEqual([currentSession(), sessionEndReason()], [null, "ADMIN_INACTIVE"]);

  saveSession(session("t3"));
  globalThis.fetch = async () => reply({ error: "Super Admin access required", code: "REQUEST_FAILED" }, 403);
  await assert.rejects(apiFetch("/admin/users"));
  globalThis.fetch = async () => { throw new TypeError("offline"); };
  await assert.rejects(apiFetch("/admin/users"), { code: "BACKEND_UNAVAILABLE" });
  assert.equal(currentSession().token, "t3");
});

test("signing in saves the session and signing out revokes it", async () => {
  let body;
  globalThis.fetch = async (_url, init) => { body = JSON.parse(init.body); return reply(session("t1")); };
  await signInWithGoogle("google-token");
  assert.equal(currentSession().token, "t1");
  signOut();
  assert.equal(currentSession(), null);
  assert.deepEqual([body.request.path, body.session], ["/auth/logout", "t1"]);
});
