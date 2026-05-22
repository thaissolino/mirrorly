import { createFileRoute } from "@tanstack/react-router";

const N8N_WEBHOOK_URL = "https://tharlynpierre.app.n8n.cloud/webhook/mirrorly";

// Max payload size we forward to n8n (defensive, prevents large body abuse).
const MAX_BODY_BYTES = 32 * 1024;

export const Route = createFileRoute("/api/public/ai-proxy")({
  server: {
    handlers: {
      OPTIONS: async () => {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
          },
        });
      },
      POST: async ({ request }) => {
        let body: string;
        try {
          body = await request.text();
        } catch {
          return new Response("Invalid body", { status: 400 });
        }

        if (body.length > MAX_BODY_BYTES) {
          return new Response("Payload too large", { status: 413 });
        }

        // Validate it parses as JSON before forwarding.
        try {
          JSON.parse(body);
        } catch {
          return new Response("Body must be JSON", { status: 400 });
        }

        try {
          const upstream = await fetch(N8N_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
          });

          const text = await upstream.text();
          return new Response(text, {
            status: upstream.status,
            headers: {
              "Content-Type":
                upstream.headers.get("content-type") ?? "text/plain",
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          console.error("ai-proxy upstream error:", error);
          return new Response("Upstream service unavailable", { status: 502 });
        }
      },
    },
  },
});
