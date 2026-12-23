// Fails when the finished website contains anything that looks like a secret. Prints names and files, never values.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = path.resolve(root, process.argv[2] ?? "out");
const patterns = {
  "Google client secret": /GOCSPX-[\w-]{10,}/,
  "Google API key": /AIza[\w-]{30,}/,
  "ImageKit private key": /private_[A-Za-z0-9+/]{16,}/,
  "GitHub token": /gh[pousr]_[A-Za-z0-9]{30,}/,
  "private key file": /-----BEGIN [A-Z ]*PRIVATE KEY/,
  "server-only setting": /AUTH_SECRET|AUTH_GOOGLE_SECRET|GATEWAY_HMAC_SECRET|IMAGEKIT_PRIVATE_KEY/,
};

// On a developer's computer, also look for the exact private values in .env.local.
const local = path.join(root, ".env.local");
const settings = fs.existsSync(local) ? [...fs.readFileSync(local, "utf8").matchAll(/^\s*([A-Z_]+)\s*=\s*["']?(.*?)["']?\s*$/gm)].map((match) => [match[1], match[2]]) : [];
const publicValues = new Set(settings.filter(([name]) => name.startsWith("NEXT_PUBLIC_")).map(([, value]) => value));
const secrets = settings.filter(([name, value]) => /SECRET|PRIVATE|PASSWORD/.test(name) && value.length >= 8 && !publicValues.has(value));

const files = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
if (!files.some((file) => file === path.join(out, "index.html"))) throw new Error(`No website found in ${out}`);
const problems = [];
for (const file of files) {
  const name = path.relative(out, file);
  if (path.basename(file).startsWith(".env") || file.endsWith(".map")) problems.push(`${name}: this file should not be published`);
  const text = fs.readFileSync(file, "latin1");
  for (const [label, pattern] of Object.entries(patterns)) if (pattern.test(text)) problems.push(`${name}: ${label}`);
  for (const [label, value] of secrets) if (text.includes(value)) problems.push(`${name}: value of ${label}`);
}
if (problems.length) { console.error(`Secrets check failed:\n${problems.join("\n")}`); process.exit(1); }
console.log(`Secrets check passed: ${files.length} files.`);
