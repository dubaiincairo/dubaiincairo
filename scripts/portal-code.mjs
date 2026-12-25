// Creates a client access code.
// Usage: npm run portal-code -- "Client name" /proposals/client [/more/paths] [--expires=2027-06-30]

import { createHash, randomInt } from "node:crypto";

const args = process.argv.slice(2);
const expires = args.find((a) => a.startsWith("--expires="))?.slice("--expires=".length);
const [label, ...paths] = args.filter((a) => !a.startsWith("--"));

if (!label || paths.length === 0 || paths.some((p) => !/^\/(portal|proposals)(\/|$)/.test(p))) {
  console.error('Usage: npm run portal-code -- "Client name" /proposals/client [--expires=YYYY-MM-DD]');
  console.error("Paths must start with /portal or /proposals.");
  process.exit(1);
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0/O, 1/I/L
const code = Array.from({ length: 24 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const entry = {
  label,
  sha256: createHash("sha256").update(code).digest("hex"),
  paths: paths.map((p) => p.toLowerCase().replace(/\/+$/, "")),
  ...(expires ? { expires } : {}),
};
const pretty = code.match(/.{4}/g).join("-");

console.log(`Code: ${pretty}`);
console.log(`Link: https://dubaiincairo.com/portal/login#code=${pretty}`);
console.log(`\nAdd this line to server/portalCodes.ts, then deploy:\n  ${JSON.stringify(entry)},`);
