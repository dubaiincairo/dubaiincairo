import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Vercel runs api/ files unbundled in Node, where `import "./x"` without the
// file extension crashes the function. Bundlers and tests don't notice.
const files = ["api", "server"].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".ts"))
    .map((name) => join(dir, name)),
);

describe("server code imports", () => {
  it.each(files)("%s uses full file names", (file) => {
    const imports = [...readFileSync(file, "utf8").matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)].map((m) => m[1]);
    expect(imports.filter((path) => !path.endsWith(".js"))).toEqual([]);
  });
});
