import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { isDateBlocked, type BlockedRange } from "@/lib/availability";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

/** Monday-first index of the 1st day of the month (0 = Monday). */
function firstWeekday(year: number, month: number) {
  return (new Date(year, month, 1).getDay() + 6) % 7;
}

export function AvailabilityCalendar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const today = new Date();
  const [view, setView] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const { data, isFetching, isError, refetch } = useQuery<{ ranges: BlockedRange[]; checkedAt: string }>({
    queryKey: ["villa-availability"],
    enabled: open,
    queryFn: async () => {
      const response = await fetch("/api/availability");
      if (!response.ok) throw new Error("Availability unavailable");
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
    refetchInterval: open ? 5 * 60 * 1000 : false,
    retry: 1,
  });
  const availableData = isError ? undefined : data;
  const dateKey = (day: number) => `${view.year}-${String(view.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  if (!open) return null;

  const { year, month } = view;
  const total = daysInMonth(year, month);
  const offset = firstWeekday(year, month);
  const cells: Array<number | null> = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const isToday = (day: number) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  const isPast = (day: number) =>
    new Date(year, month, day) <
    new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const shiftMonth = (delta: number) => {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm gap-0 rounded-2xl border-ink/10 bg-cream p-5 text-ink shadow-2xl">
        <DialogTitle className="mb-4 pr-6 font-display text-xl">Availability calendar</DialogTitle>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5"
          >
            <svg
              className="size-4"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                d="M12 4l-6 6 6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <h2 className="font-display text-lg text-ink">
            {MONTHS[month]} {year}
          </h2>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5"
          >
            <svg
              className="size-4"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                d="M8 4l6 6-6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((d) => (
            <span
              key={d}
              className="py-1 font-body text-[11px] font-medium uppercase tracking-wide text-ink/50"
            >
              {d}
            </span>
          ))}
          {cells.map((day, i) =>
            day === null ? (
              <span key={`e-${i}`} />
            ) : (
              <span
                key={day}
                aria-label={`${dateKey(day)}: ${availableData && isDateBlocked(dateKey(day), availableData.ranges) ? "Unavailable" : isPast(day) ? "Past date" : availableData ? "Available — confirm with host" : "Availability unknown"}`}
                className={`relative flex aspect-square items-center justify-center rounded-full font-body text-sm ${
                  availableData && isDateBlocked(dateKey(day), availableData.ranges)
                        ? "bg-terra font-semibold text-cream line-through decoration-2"
                      : isPast(day)
                        ? "text-ink/30"
                        : availableData
                          ? "bg-ink/5 text-ink"
                          : "text-ink/50"
                } ${isToday(day) ? "ring-1 ring-terra font-semibold" : ""
                }`}
              >
                {availableData && isDateBlocked(dateKey(day), availableData.ranges) && (
                  <svg aria-hidden="true" className="pointer-events-none absolute inset-1 h-[calc(100%-0.5rem)] w-[calc(100%-0.5rem)] text-cream/55" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M8 8L32 32M32 8L8 32" />
                  </svg>
                )}
                {day}
              </span>
            ),
          )}
        </div>

        <DialogDescription className="mt-4 text-center font-body text-xs leading-relaxed text-ink/60">
          {isError ? "Availability is temporarily unavailable. Please contact us to confirm your dates."
            : !availableData ? "Loading Booking.com availability…"
            : "Availability from Booking.com. Please confirm dates and prices with us before booking."}
        </DialogDescription>
        {availableData && <div className="mt-3 flex justify-center gap-4 font-body text-xs text-ink/70">
          <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-ink/5 ring-1 ring-ink/20" />Available</span>
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full bg-terra text-xs text-cream">×</span>Unavailable</span>
        </div>}
        <button type="button" disabled={isFetching} onClick={() => { void refetch(); }} className="mt-3 text-center font-body text-xs text-terra disabled:opacity-50">
          {isFetching ? "Checking availability…" : "Refresh availability"}
        </button>
        <a
          href="https://wa.me/385917307118?text=Hi%2C%20I%27m%20interested%20in%20Villa%20Krasica%20availability."
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block rounded-full bg-terra px-5 py-2.5 text-center font-body text-sm font-medium text-cream transition-colors hover:bg-terra/90"
        >
          Ask about your dates
        </a>
      </DialogContent>
    </Dialog>
  );
}
