export type BlockedRange = { start: string; end: string };

function dateValue(value: string): string {
  if (!/^\d{8}$/.test(value)) throw new Error("Invalid calendar date");
  const iso = `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) {
    throw new Error("Invalid calendar date");
  }
  return iso;
}

/** Only dates leave the server. iCal DTEND is exclusive (checkout is not a booked night). */
export function parseBookingCalendar(text: string): BlockedRange[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  if (!lines.includes("BEGIN:VCALENDAR") || !lines.includes("END:VCALENDAR")) {
    throw new Error("Invalid calendar");
  }
  const ranges: BlockedRange[] = [];
  let event: Record<string, string> | null = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") { event = {}; continue; }
    if (line === "END:VEVENT") {
      if (!event) throw new Error("Invalid calendar event");
      if (event["STATUS"] !== "CANCELLED" && event["TRANSP"] !== "TRANSPARENT") {
        const start = dateValue(event["DTSTART"] ?? "");
        const end = dateValue(event["DTEND"] ?? "");
        if (end <= start) throw new Error("Invalid calendar range");
        ranges.push({ start, end });
      }
      event = null;
      continue;
    }
    if (event) {
      const separator = line.indexOf(":");
      if (separator === -1) continue;
      const key = line.slice(0, separator).split(";")[0];
      if (key === "DTSTART" || key === "DTEND" || key === "STATUS" || key === "TRANSP") {
        event[key] = line.slice(separator + 1);
      }
    }
  }
  if (event) throw new Error("Incomplete calendar event");
  return ranges.sort((a, b) => a.start.localeCompare(b.start));
}

export function isDateBlocked(date: string, ranges: BlockedRange[]): boolean {
  return ranges.some(({ start, end }) => date >= start && date < end);
}