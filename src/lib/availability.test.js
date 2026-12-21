import { describe, test, expect } from "bun:test";
import { parseBookingCalendar, isDateBlocked } from "./availability";

const feed = (events) => `BEGIN:VCALENDAR\r\n${events}\r\nEND:VCALENDAR`;
const event = (extra = "") => `BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20261224\r\nDTEND;VALUE=DATE:20261227\r\nSUMMARY:Private guest\r\nDESCRIPTION:Private phone\r\n${extra}\r\nEND:VEVENT`;

describe("Booking availability", () => {
  test("only booked nights are blocked, checkout is not", () => {
    const ranges = parseBookingCalendar(feed(event()));
    expect(isDateBlocked("2026-12-23", ranges)).toBe(false);
    expect(isDateBlocked("2026-12-24", ranges)).toBe(true);
    expect(isDateBlocked("2026-12-26", ranges)).toBe(true);
    expect(isDateBlocked("2026-12-27", ranges)).toBe(false);
  });
  test("public data contains only dates, never guest details", () => {
    expect(parseBookingCalendar(feed(event()))).toEqual([{ start: "2026-12-24", end: "2026-12-27" }]);
  });
  test("cancelled reservations and transparent events do not block dates", () => {
    expect(parseBookingCalendar(feed(event("STATUS:CANCELLED")))).toEqual([]);
    expect(parseBookingCalendar(feed(event("TRANSP:TRANSPARENT")))).toEqual([]);
  });
  test("failed or malformed feeds are not treated as an empty calendar", () => {
    expect(() => parseBookingCalendar("Service unavailable")).toThrow();
    expect(() => parseBookingCalendar(feed(event().replace("20261224", "20260230")))).toThrow();
    expect(() => parseBookingCalendar(feed(event().replace("20261227", "20261223")))).toThrow();
  });
  test("a valid empty Booking calendar has no blocked ranges", () => {
    expect(parseBookingCalendar(feed(""))).toEqual([]);
  });
});