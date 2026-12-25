// @vitest-environment node
import { readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  allowedPaths,
  allowedPathsForCookie,
  codesFromCookie,
  hashCode,
  isAllowed,
  protectedPathFor,
} from "../../server/portalAccess";
import { PORTAL_CODES, type PortalCode } from "../../server/portalCodes";

const CODE = "ABCDEFGH23456789JKMN";
const codes = async (over: Partial<PortalCode> = {}): Promise<PortalCode[]> => [
  { label: "Test", sha256: await hashCode(CODE), paths: ["/proposals/mdi"], ...over },
];

describe("protectedPathFor", () => {
  it("leaves the public site and the sign-in page open", () => {
    for (const path of ["/", "/faq", "/case-studies/x", "/partnerships/odoo", "/partner", "/portal", "/portal/", "/portal/login", "/portal/login.html", "/api/portal-session", "/portals"]) {
      expect(protectedPathFor(path), path).toBeNull();
    }
  });

  it("covers every way of writing a client address", () => {
    for (const path of [
      "/portal/wdgroup",
      "/portal/wdgroup/",
      "/portal/wdgroup.html",
      "/portal/wdgroup/index.html",
      "/PORTAL/WDGroup",
      "/%70ortal/wdgroup",
      "/%2570ortal/wdgroup",
      "//portal//wdgroup",
      "/portal%2Fwdgroup",
      "/portal/login/../wdgroup",
      "/assets/../portal/wdgroup",
      "/portal\\wdgroup",
      "/client-portal/wdgroup",
      "/manuals/wdgroup",
    ]) {
      expect(protectedPathFor(path), path).toBe("/portal/wdgroup");
    }
    expect(protectedPathFor("/api/video")).toBe("/portal/wdgroup/odooerp");
    expect(protectedPathFor("/%E0%A4%A")).not.toBeNull();
  });

  it("covers every client page that is deployed from public/", () => {
    const root = join(__dirname, "../../public");
    const files = readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && /\.(html|md)$/.test(f.name))
      .map((f) => `/${relative(root, join(f.parentPath, f.name))}`);
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => protectedPathFor(f) === null)).toEqual(["/portal/login.html"]);
  });
});

describe("access codes", () => {
  it("accepts a code with any case, spaces or dashes", async () => {
    const list = await codes();
    expect(await allowedPaths("abcd-efgh 2345-6789-jkmn", list)).toEqual(["/proposals/mdi"]);
  });

  it("refuses unknown, short and expired codes", async () => {
    const list = await codes({ expires: "2026-01-31" });
    expect(await allowedPaths("ZZZZZZZZZZZZZZZZZZZZ", list)).toEqual([]);
    expect(await allowedPaths("", list)).toEqual([]);
    expect(await allowedPaths(CODE, list, new Date("2026-01-31T12:00:00Z"))).toEqual(["/proposals/mdi"]);
    expect(await allowedPaths(CODE, list, new Date("2026-02-01T00:00:01Z"))).toEqual([]);
  });

  it("opens only the client's own files", async () => {
    const allowed = await allowedPathsForCookie(`a=1; dic_portal=${CODE}; b=2`, await codes());
    expect(isAllowed("/proposals/mdi", allowed)).toBe(true);
    expect(isAllowed("/proposals/mdi/launching", allowed)).toBe(true);
    expect(isAllowed("/proposals/mdi2", allowed)).toBe(false);
    expect(isAllowed("/proposals/yerkab", allowed)).toBe(false);
    expect(isAllowed("/portal/wdgroup", allowed)).toBe(false);
  });

  it("reads at most five codes from the cookie", () => {
    expect(codesFromCookie(null)).toEqual([]);
    expect(codesFromCookie("dic_portal=A.B.C.D.E.F")).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("keeps the issued list well formed", () => {
    for (const c of PORTAL_CODES) {
      expect(c.sha256).toMatch(/^[0-9a-f]{64}$/);
      for (const p of c.paths) expect(p).toMatch(/^\/(portal|proposals)(\/[a-z0-9_-]+)*$/);
    }
  });
});
