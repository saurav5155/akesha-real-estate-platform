import assert from "node:assert/strict";
import { test } from "node:test";
import { apiFetch } from "../lib/api-client.ts";

test("simultaneous reads share a request, but never across a change", async () => {
  const calls = [];
  globalThis.fetch = async (url, { method }) => { calls.push(method); await new Promise((r) => setTimeout(r, 5)); return Response.json(calls.length); };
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
  globalThis.fetch = async () => Response.json({ message: "no", code: "X" }, { status: 503 });
  await assert.rejects(Promise.all([apiFetch("/a"), apiFetch("/a")]), { status: 503, code: "X" });
  globalThis.fetch = async () => Response.json("ok");
  assert.equal(await apiFetch("/a"), "ok");
});
