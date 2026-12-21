import { useState } from "react";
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
                className={`flex aspect-square items-center justify-center rounded-full font-body text-sm ${
                  isToday(day)
                    ? "bg-terra font-semibold text-cream"
                    : isPast(day)
                      ? "text-ink/30"
                      : "text-ink"
                }`}
              >
                {day}
              </span>
            ),
          )}
        </div>

        <DialogDescription className="mt-4 text-center font-body text-xs leading-relaxed text-ink/60">
          Availability is not connected yet. Dates shown do not indicate availability.
          Please contact us to confirm your stay.
        </DialogDescription>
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
