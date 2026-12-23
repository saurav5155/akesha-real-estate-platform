// Runs the real google-apps-script/*.gs files against in-memory stand-ins for the Google services.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const defaultDir = fileURLToPath(new URL("../../../google-apps-script/", import.meta.url));
const signed = (buffer) => Array.from(buffer, (x) => (x > 127 ? x - 256 : x));
// Google doesn't document the charset used when none is passed, so assume the worst (ASCII).
const encode = (text, charset) => Buffer.from(charset === "UTF-8" ? text : text.replace(/[^\x00-\x7f]/g, "?"), "utf8");

/** Mimics how Sheets interprets a written value: apostrophe = literal text, otherwise parsed like typed input. */
export function sheetValue(value) {
  if (typeof value !== "string" || value === "") return value;
  if (value.startsWith("'")) return value.slice(1);
  if (value.startsWith("=")) return "#EXECUTED_FORMULA";
  if (/^[+-]?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (/^\d{1,4}[-/]\d{1,2}([-/]\d{1,4})?$/.test(value)) return new Date(0);
  return value;
}

function createSheet() {
  const data = [];
  return {
    data,
    getLastRow: () => data.length,
    getLastColumn: () => (data[0] ?? []).length,
    setFrozenRows() {},
    appendRow: (row) => data.push(row.map(sheetValue)),
    deleteRow: (n) => data.splice(n - 1, 1),
    getDataRange: () => ({ getValues: () => data.map((row) => [...row]) }),
    getRange: (row, column, _rows, width) => ({
      getValues: () => [data[row - 1].slice(column - 1, column - 1 + width)],
      setValues: ([values]) => { data[row - 1] = values.map(sheetValue); },
    }),
  };
}

export function createAppsScript({ clientId = "test-client", owner = "owner@example.com", dir = process.env.APPS_SCRIPT_DIR ?? defaultDir } = {}) {
  const properties = { GOOGLE_CLIENT_ID: clientId, DATABASE_SPREADSHEET_ID: "test", BOOTSTRAP_SUPER_ADMIN_EMAIL: owner };
  const cache = new Map();
  const sheets = {};
  const imageKitAssets = {};
  const googleTokens = new Map();
  const requests = [];
  const context = vm.createContext({
    console: { error() {}, log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => properties[k] ?? null, getProperties: () => ({ ...properties }), setProperty: (k, v) => { properties[k] = String(v); }, deleteProperty: (k) => { delete properties[k]; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => { const hit = cache.get(k); return hit && hit.until > Date.now() ? hit.value : null; }, put: (k, value, seconds = 600) => cache.set(k, { value, until: Date.now() + seconds * 1000 }) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: (n) => sheets[n] ?? null, insertSheet: (n) => (sheets[n] = createSheet()) }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text) => ({ text, setMimeType() { return this; } }) },
    // Stands in for Google's token check and ImageKit's file details API.
    UrlFetchApp: { fetch: (url, options) => {
      requests.push(url);
      if (url === "https://oauth2.googleapis.com/tokeninfo") {
        const claims = googleTokens.get(options.payload.id_token);
        return { getResponseCode: () => (claims ? 200 : 400), getContentText: () => JSON.stringify(claims ?? { error: "invalid_token" }) };
      }
      const asset = imageKitAssets[url.match(/^https:\/\/api\.imagekit\.io\/v1\/files\/([^/]+)\/details$/)?.[1]];
      return { getResponseCode: () => (asset ? 200 : 404), getContentText: () => JSON.stringify(asset ?? { message: "not found" }) };
    } },
    Utilities: {
      Charset: { UTF_8: "UTF-8", US_ASCII: "US-ASCII" },
      DigestAlgorithm: { SHA_256: "sha256" },
      MacAlgorithm: { HMAC_SHA_1: "sha1" },
      getUuid: () => crypto.randomUUID(),
      base64Encode: (data) => Buffer.from(typeof data === "string" ? data : data.map((x) => x & 255)).toString("base64"),
      base64DecodeWebSafe: (text) => signed(Buffer.from(text, "base64url")),
      newBlob: (bytes) => ({ getDataAsString: () => Buffer.from(bytes.map((x) => x & 255)).toString("utf8") }),
      base64EncodeWebSafe: (bytes) => Buffer.from(bytes.map((x) => x & 255)).toString("base64url"),
      computeDigest: (algorithm, value, charset) => signed(crypto.createHash(algorithm).update(encode(value, charset)).digest()),
      computeHmacSignature: (algorithm, value, key, charset) => signed(crypto.createHmac(algorithm, encode(key, charset)).update(encode(value, charset)).digest()),
      computeHmacSha256Signature: (value, key, charset) => signed(crypto.createHmac("sha256", encode(key, charset)).update(encode(value, charset)).digest()),
    },
  });
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".gs")).sort();
  vm.runInContext(files.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n"), context);
  context.initializeDatabase();
  context.bootstrapSuperAdmin();
  return {
    context,
    properties,
    sheets,
    imageKitAssets,
    requests,
    /** A token as Google would issue it. `genuine: false` gives one that Google doesn't recognise. */
    googleToken(email, { genuine = true, ...claims } = {}) {
      const now = Math.floor(Date.now() / 1000);
      // tokeninfo returns every value as text.
      const all = { iss: "https://accounts.google.com", aud: clientId, sub: email, email, email_verified: "true", iat: String(now), exp: String(now + 3600), jti: crypto.randomUUID(), ...claims };
      const token = ["{}", JSON.stringify(all), "signature"].map((part) => Buffer.from(part).toString("base64url")).join(".");
      if (genuine) googleTokens.set(token, all);
      return token;
    },
    post: (raw) => JSON.parse(context.doPost({ postData: { contents: raw } }).text),
    get: (parameter) => JSON.parse(context.doGet({ parameter }).text),
    lastRow(name) {
      const [headers, ...rows] = sheets[name].data;
      return Object.fromEntries(headers.map((h, i) => [h, rows.at(-1)[i]]));
    },
  };
}
