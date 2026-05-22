import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export const Route = createFileRoute("/api/public/founder/status")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const SUPABASE_URL = process.env.SUPABASE_URL;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
        if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
          return new Response(JSON.stringify({ founder: false }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        const authHeader = request.headers.get("authorization") ?? "";
        if (!authHeader.toLowerCase().startsWith("bearer ")) {
          return new Response(JSON.stringify({ founder: false }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        const token = authHeader.slice(7).trim();
        if (!token) {
          return new Response(JSON.stringify({ founder: false }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        const userClient = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
        });

        const { data: userData, error: userErr } = await userClient.auth.getUser(token);
        if (userErr || !userData?.user) {
          return new Response(JSON.stringify({ founder: false }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        const { data: row } = await (userClient.from("founder_state") as unknown as {
          select: (cols: string) => {
            eq: (col: string, val: string) => {
              maybeSingle: () => Promise<{ data: { user_id: string } | null }>;
            };
          };
        })
          .select("user_id")
          .eq("user_id", userData.user.id)
          .maybeSingle();

        return new Response(JSON.stringify({ founder: !!row }), {
          status: 200,
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
