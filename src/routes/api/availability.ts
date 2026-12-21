import { createFileRoute } from "@tanstack/react-router";
import { parseBookingCalendar } from "@/lib/availability";

export const Route = createFileRoute("/api/availability")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const configured = process.env["BOOKING_ICAL_URL"];
          if (!configured) throw new Error("Calendar not configured");
          const url = new URL(configured);
          if (url.protocol !== "https:" || url.hostname !== "ical.booking.com" || url.pathname !== "/v1/export") {
            throw new Error("Invalid calendar source");
          }
          const response = await fetch(url, {
            signal: AbortSignal.timeout(12000),
            redirect: "error",
            headers: { Accept: "text/calendar" },
          });
          if (!response.ok || !response.body) throw new Error("Calendar unavailable");
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let text = "";
          let size = 0;
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              size += value.byteLength;
              if (size > 1024 * 1024) throw new Error("Calendar too large");
              text += decoder.decode(value, { stream: true });
            }
            text += decoder.decode();
          } finally { await reader.cancel(); }
          return Response.json({ ranges: parseBookingCalendar(text), checkedAt: new Date().toISOString() }, {
            headers: { "Cache-Control": "public, max-age=300, s-maxage=300" },
          });
        } catch {
          // Do not expose provider responses, URLs, reservation IDs or guest information.
          return Response.json({ error: "Availability is temporarily unavailable. Please contact us." }, {
            status: 503, headers: { "Cache-Control": "no-store" },
          });
        }
      },
    },
  },
});