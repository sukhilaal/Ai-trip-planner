import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface GlassDateRangeCalendarProps {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  onChange: (start: string, end: string) => void;
  onClose: () => void;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const toISO = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export const GlassDateRangeCalendar: React.FC<GlassDateRangeCalendarProps> = ({
  startDate,
  endDate,
  onChange,
  onClose,
}) => {
  const now = new Date();
  const todayISO = toISO(now.getFullYear(), now.getMonth(), now.getDate());

  const initialDate = startDate ? new Date(`${startDate}T00:00:00`) : now;
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectingEnd, setSelectingEnd] = useState(false);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const handlePrev = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (iso: string) => {
    if (iso < todayISO) return;
    if (!selectingEnd || iso < startDate) {
      onChange(iso, iso);
      setSelectingEnd(true);
    } else {
      onChange(startDate, iso);
      setSelectingEnd(false);
    }
  };

  return (
    <div className="w-[292px] rounded-3xl border border-white/35 bg-[#0E4D52]/95 p-4 text-white shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          disabled={isCurrentMonth}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-display text-xl tracking-wide text-white">
          {monthLabel}
        </span>
        <button
          type="button"
          onClick={handleNext}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Weekdays */}
      <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-white/60">
        {WEEKDAYS.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
          <span key={`empty-${idx}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const iso = toISO(viewYear, viewMonth, day);
          const isPast = iso < todayISO;
          const isStart = iso === startDate;
          const isEnd = iso === endDate;
          const inRange =
            startDate && endDate && iso > startDate && iso < endDate;

          return (
            <button
              key={iso}
              type="button"
              disabled={isPast}
              onClick={() => handleSelectDay(iso)}
              className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full font-medium transition ${
                isPast
                  ? "cursor-not-allowed text-white/30 line-through"
                  : isStart || isEnd
                    ? "bg-[#F5A623] font-bold text-[#083438] shadow-md"
                    : inRange
                      ? "bg-[#F5A623]/25 text-white hover:bg-[#F5A623]/40"
                      : "text-white hover:bg-white/20"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Status + Done */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-3">
        <span className="text-[11px] text-white/75">
          {selectingEnd ? "Pick return date" : "Pick departure date"}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-[#F5A623] px-4 py-1.5 text-xs font-bold text-[#083438] transition hover:bg-[#FDE68A]"
        >
          Done
        </button>
      </div>
    </div>
  );
};
