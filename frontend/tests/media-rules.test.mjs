import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { mediaProblem, mediaRules } from "../lib/media-rules.ts";

const photo = { name: "front.jpg", type: "image/jpeg", size: 1000 };

test("media files are checked before upload", () => {
  assert.equal(mediaProblem("IMAGE", [photo], 9), "");
  assert.match(mediaProblem("IMAGE", [photo, photo], 9), /up to 10 photos. You can add 1 more/);
  assert.match(mediaProblem("VIDEO", [photo], 0), /supported format/);
  assert.match(mediaProblem("IMAGE", [{ ...photo, size: 0 }], 0), /empty/);
  assert.match(mediaProblem("IMAGE", [{ ...photo, size: 21 * 1024 * 1024 }], 0), /larger than 20 MB/);
});

test("limits match the ones Apps Script enforces", () => {
  const source = fs.readFileSync(new URL("../../google-apps-script/ImageKit.gs", import.meta.url), "utf8");
  for (const { types, maxBytes } of Object.values(mediaRules)) {
    assert.ok(source.includes(JSON.stringify(types)));
    assert.ok(source.includes(String(maxBytes)));
  }
  assert.ok(source.includes(`type==="IMAGE"?${mediaRules.IMAGE.max}:${mediaRules.VIDEO.max}`));
});
