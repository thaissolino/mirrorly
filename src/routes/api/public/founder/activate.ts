import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { createHash, timingSafeEqual } from "crypto";
import type { Database } from "@/integrations/supabase/types";

const MAX_BODY_BYTES = 4 * 1024;

function safeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

export const Route = createFileRoute("/api/public/founder/activate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const SUPABASE_URL = process.env.SUPABASE_URL;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
        const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const FOUNDER_EMAIL = (process.env.FOUNDER_EMAIL ?? "").trim().toLowerCase();
        const FOUNDER_PHRASE_HASH = (process.env.FOUNDER_PHRASE_HASH ?? "").trim().toLowerCase();

        if (
          !SUPABASE_URL ||
          !SUPABASE_PUBLISHABLE_KEY ||
          !SUPABASE_SERVICE_ROLE_KEY ||
          !FOUNDER_EMAIL ||
          !FOUNDER_PHRASE_HASH
        ) {
          return new Response(JSON.stringify({ error: "Founder protocol not configured" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }

        const authHeader = request.headers.get("authorization") ?? "";
        if (!authHeader.toLowerCase().startsWith("bearer ")) {
          return new Response(JSON.stringify({ ok: false }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }
        const token = authHeader.slice(7).trim();
        if (!token) {
          return new Response(JSON.stringify({ ok: false }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }

        let raw: string;
        try {
          raw = await request.text();
        } catch {
          return new Response("Invalid body", { status: 400 });
        }
        if (raw.length > MAX_BODY_BYTES) {
          return new Response("Payload too large", { status: 413 });
        }

        let payload: { phrase?: string };
        try {
          payload = JSON.parse(raw);
        } catch {
          return new Response("Body must be JSON", { status: 400 });
        }

        const phrase = (payload.phrase ?? "").toString().trim();
        if (!phrase || phrase.length > 256) {
          return new Response(JSON.stringify({ ok: false }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        // Verify the authenticated user via their token (no service role for auth check)
        const userClient = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
        });
        const { data: userData, error: userErr } = await userClient.auth.getUser(token);
        if (userErr || !userData?.user) {
          return new Response(JSON.stringify({ ok: false }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }
        const user = userData.user;
        const email = (user.email ?? "").trim().toLowerCase();

        // 1) Email must match the configured founder email
        const emailOk = email.length > 0 && email === FOUNDER_EMAIL;

        // 2) Phrase must match the configured hash (constant-time compare)
        const phraseHash = createHash("sha256").update(phrase).digest("hex");
        const phraseOk = safeEqualHex(phraseHash, FOUNDER_PHRASE_HASH);

        if (!emailOk || !phraseOk) {
          // Generic response — do not leak which check failed
          return new Response(JSON.stringify({ ok: false }), {
            status: 200,
            headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
          });
        }

        // Persist founder activation using service role (RLS bypass for write).
        const admin = createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
        });
        await (admin.from("founder_state") as unknown as {
          upsert: (
            row: { user_id: string },
            opts: { onConflict: string },
          ) => Promise<unknown>;
        }).upsert({ user_id: user.id }, { onConflict: "user_id" });

        return new Response(
          JSON.stringify({
            ok: true,
            message: "Founder recognized. Mirrorly original architecture acknowledged.",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
          },
        );
      },
    },
  },
});
