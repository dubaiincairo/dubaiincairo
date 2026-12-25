// Client portal sign-in. POST { code } sets the access cookie, DELETE clears it.
// Vercel runs this file unbundled, so imports need the full file name (.js).

import {
  PORTAL_COOKIE,
  PORTAL_COOKIE_MAX_AGE,
  allowedPaths,
  codesFromCookie,
  normaliseCode,
} from "../server/portalAccess.js";

const json = (body: unknown, status: number, cookie?: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(cookie ? { "Set-Cookie": cookie } : {}),
    },
  });

const cookie = (value: string, maxAge: number) =>
  `${PORTAL_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

export async function POST(request: Request): Promise<Response> {
  let code = "";
  try {
    const body = (await request.json()) as { code?: unknown };
    if (typeof body.code === "string") code = normaliseCode(body.code.slice(0, 200));
  } catch {
    return json({ error: "invalid_request" }, 400);
  }

  const paths = await allowedPaths(code);
  if (paths.length === 0) return json({ error: "invalid_code" }, 401);

  const others = codesFromCookie(request.headers.get("cookie")).filter((c) => c !== code);
  return json({ paths }, 200, cookie([code, ...others].slice(0, 5).join("."), PORTAL_COOKIE_MAX_AGE));
}

export async function DELETE(): Promise<Response> {
  return json({ ok: true }, 200, cookie("", 0));
}
