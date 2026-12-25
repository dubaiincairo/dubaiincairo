// Keeps client files private. Every address that serves the portal, a manual or
// a proposal needs a valid access code (see server/portalAccess.ts).

import { next } from "@vercel/edge";
import { LOGIN_PATH, allowedPathsForCookie, isAllowed, protectedPathFor } from "./server/portalAccess.js";

// Everything except the site's own build files. The check runs on the decoded
// path, so the matcher must not try to pick out client addresses itself.
export const config = {
  matcher: ["/((?!assets/).*)"],
};

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-cache",
  "X-Robots-Tag": "noindex, nofollow",
};

export default async function middleware(request: Request) {
  const url = new URL(request.url);
  const path = protectedPathFor(url.pathname);
  if (path === null) return next();

  const allowed = await allowedPathsForCookie(request.headers.get("cookie"));
  if (isAllowed(path, allowed)) return next({ headers: PRIVATE_HEADERS });

  const wantsPage = request.headers.get("accept")?.includes("text/html");
  if (!wantsPage) return new Response("Access code required", { status: 401, headers: PRIVATE_HEADERS });

  const login = new URL(LOGIN_PATH, url.origin);
  login.searchParams.set("redirect", url.pathname);
  return new Response(null, { status: 302, headers: { ...PRIVATE_HEADERS, Location: login.toString() } });
}
