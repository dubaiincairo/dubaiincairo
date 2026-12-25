import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { buildEmail } from "./email.ts";

// Called by the website after a form is saved. The recipient is fixed here, so
// a caller can only ever write to the team's own inbox.
const TO_EMAIL = Deno.env.get("NOTIFY_TO_EMAIL") ?? "info@dubaiincairo.com";
const FROM_EMAIL = Deno.env.get("NOTIFY_FROM_EMAIL") ?? "noreply@dubaiincairo.com";
const FROM_NAME = Deno.env.get("NOTIFY_FROM_NAME") ?? "Dubai in Cairo";

const MAX_BODY_BYTES = 100_000;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

// The key is a function secret or, failing that, in the Supabase vault.
async function getResendKey(): Promise<string> {
  const envKey = Deno.env.get("RESEND_API_KEY");
  if (envKey) return envKey;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const { data, error } = await supabase.rpc("get_secret", { secret_name: "RESEND_API_KEY" });
  if (error || !data) throw new Error(`RESEND_API_KEY not found in vault: ${error?.message ?? "empty"}`);
  return data as string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "Use POST" });

  try {
    const body = await req.text();
    if (body.length > MAX_BODY_BYTES) return json(413, { error: "Message too large" });

    let request: { type?: unknown; data?: Record<string, unknown> };
    try {
      request = JSON.parse(body);
    } catch {
      return json(400, { error: "Invalid JSON" });
    }

    const email = buildEmail(request?.type, request?.data ?? {});
    if (!email) return json(400, { error: "Unknown notification type" });

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await getResendKey()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${FROM_NAME} <${FROM_EMAIL}>`,
        to: [TO_EMAIL],
        reply_to: email.replyTo,
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
    });

    if (!res.ok) {
      console.error("Resend API error:", res.status, await res.text());
      return json(502, { error: "Email delivery failed" });
    }
    return json(200, { ok: true });
  } catch (err) {
    console.error("send-notification error:", String(err));
    return json(500, { error: "Email delivery failed" });
  }
});
