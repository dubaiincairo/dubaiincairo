// Access control for client files: the portal, manuals and proposals.
// Used by middleware.ts (every request) and api/portal-session.ts (sign-in).

import { PORTAL_CODES, type PortalCode } from "./portalCodes.js";

export const PORTAL_COOKIE = "dic_portal";
export const PORTAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
export const LOGIN_PATH = "/portal/login";

/** Everything under these paths needs a code, except the login page itself. */
const PROTECTED_PREFIXES = ["/portal", "/proposals"];

/** Pages that render the login form, so they must stay open. */
const PUBLIC_PATHS = new Set(["/portal", LOGIN_PATH]);

/** Addresses outside the two protected folders that still serve client files. */
const PROTECTED_ALIASES: [prefix: string, treatAs: string][] = [
  ["/client-portal", "/portal"],
  ["/manuals", "/portal"],
  ["/api/video", "/portal/wdgroup/odooerp"],
  ["/market-insights", "/portal/wdgroup/market-insights"],
  ["/strategy", "/portal/wdgroup/strategy"],
  ["/digital_marketing_strategy", "/portal/wdgroup/strategy"],
  ["/digital-marketing-strategy", "/portal/wdgroup/strategy"],
  ["/06_digital_marketing_growth_strategy_manual.md", "/portal/wdgroup/strategy"],
  ["/client_operations_portal_yerkab_design", "/portal/operations"],
];

const isUnder = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

/**
 * One spelling per file: decoded, lower case, single slashes, no dot segments,
 * no ".html" and no "/index". Returns null when the path can't be decoded.
 */
export function normalisePath(pathname: string): string | null {
  let path = pathname;
  try {
    // Decode until stable, so "%252f" can't slip past a single decode.
    for (let i = 0; i < 5; i++) {
      const decoded = decodeURIComponent(path);
      if (decoded === path) break;
      path = decoded;
    }
  } catch {
    return null;
  }

  const segments: string[] = [];
  for (const segment of path.replace(/\\/g, "/").toLowerCase().split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") segments.pop();
    else segments.push(segment);
  }

  const joined = `/${segments.join("/")}`.replace(/\.html$/, "").replace(/\/index$/, "");
  return joined || "/";
}

/** The protected path a request maps to, or null when the address is public. */
export function protectedPathFor(pathname: string): string | null {
  const path = normalisePath(pathname);
  if (path === null) return "/portal/unreadable-address";

  let target = path;
  for (const [prefix, treatAs] of PROTECTED_ALIASES) {
    if (isUnder(path, prefix)) {
      target = treatAs + path.slice(prefix.length);
      break;
    }
  }

  if (PUBLIC_PATHS.has(target)) return null;
  return PROTECTED_PREFIXES.some((prefix) => isUnder(target, prefix)) ? target : null;
}

/** Codes are typed by people, so ignore case, spaces and dashes. */
export function normaliseCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export async function hashCode(code: string): Promise<string> {
  const bytes = new TextEncoder().encode(normaliseCode(code));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** The path prefixes a code opens. Empty when it is unknown or expired. */
export async function allowedPaths(
  code: string,
  codes: PortalCode[] = PORTAL_CODES,
  now: Date = new Date(),
): Promise<string[]> {
  const length = normaliseCode(code).length;
  if (length < 16 || length > 64) return [];
  const hash = await hashCode(code);
  const match = codes.find((c) => c.sha256 === hash);
  if (!match) return [];
  if (match.expires && now > new Date(`${match.expires}T23:59:59Z`)) return [];
  return match.paths;
}

/** A browser can hold several codes, joined by dots, so one visitor can open two clients' files. */
export async function allowedPathsForCookie(
  cookieHeader: string | null,
  codes: PortalCode[] = PORTAL_CODES,
  now: Date = new Date(),
): Promise<string[]> {
  const lists = await Promise.all(codesFromCookie(cookieHeader).map((c) => allowedPaths(c, codes, now)));
  return [...new Set(lists.flat())];
}

export function codesFromCookie(cookieHeader: string | null): string[] {
  for (const part of (cookieHeader ?? "").split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === PORTAL_COOKIE) return rest.join("=").split(".").filter(Boolean).slice(0, 5);
  }
  return [];
}

export const isAllowed = (path: string, allowed: string[]) => allowed.some((prefix) => isUnder(path, prefix));
