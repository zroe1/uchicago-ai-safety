// Event date/time formatting per the Visual Style Guide (07 Writing → Formats):
//   date line:  "Monday, Oct 5"
//   detail line: "6–7:30 PM, ERC 401"   (en dash; PM once if shared; ":00" dropped)
//   unknowns:    "Time & location TBD"
// All times are shown in Chicago time regardless of where the site is built.

export const EVENT_TIME_ZONE = "America/Chicago";

// Offset (ms) of `timeZone` from UTC at the given instant.
function zoneOffset(utcMs, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(utcMs))
      .map((p) => [p.type, p.value])
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return asUtc - utcMs;
}

// Wall-clock time in `timeZone` -> Date.
function zonedTime(y, mo, d, h, mi, s, timeZone) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, s);
  const first = guess - zoneOffset(guess, timeZone);
  return new Date(guess - zoneOffset(first, timeZone));
}

/**
 * Parse an iCal DTSTART/DTEND value (with any ;TZID=… params still attached).
 * Returns { date, allDay } or null. Floating and TZID times are read as
 * wall-clock time in that zone (default Chicago); "Z" times are UTC.
 */
export function parseIcsDateTime(raw) {
  if (!raw) return null;
  const tzid = (raw.match(/TZID=([^;:]+)/) || [])[1] || EVENT_TIME_ZONE;
  const value = raw.replace(/^.*:/, "");
  const dt = value.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/);
  if (dt) {
    const [, y, mo, d, h, mi, s = "0", z] = dt;
    const date = z
      ? new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s))
      : zonedTime(+y, +mo, +d, +h, +mi, +s, tzid);
    return { date, allDay: false };
  }
  const day = value.match(/^(\d{4})(\d{2})(\d{2})$/);
  // All-day dates: noon Chicago keeps the calendar day stable in any zone.
  return day ? { date: zonedTime(+day[1], +day[2], +day[3], 12, 0, 0, EVENT_TIME_ZONE), allDay: true } : null;
}

const dayFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: EVENT_TIME_ZONE,
  weekday: "long",
  month: "short",
  day: "numeric",
});

function timeParts(date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: EVENT_TIME_ZONE,
      hour: "numeric",
      minute: "2-digit",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  const clock = parts.minute === "00" ? parts.hour : `${parts.hour}:${parts.minute}`;
  return { clock, period: (parts.dayPeriod || "").toUpperCase() };
}

/** "Monday, Oct 5" — or "Monday, Oct 5 – Wednesday, Oct 7" for multi-day all-day events. */
export function formatEventDay(start, end) {
  if (!start) return "Date TBD";
  const first = dayFormat.format(start.date);
  if (!end) return first;
  // iCal all-day DTEND is exclusive, so step back a day.
  const lastDate = start.allDay && end.allDay ? new Date(end.date.getTime() - 86400000) : end.date;
  const last = dayFormat.format(lastDate);
  // Multi-day (incl. overnight timed events like a retreat): show the range.
  return last !== first ? `${first} – ${last}` : first;
}

const weekdayShort = new Intl.DateTimeFormat("en-US", { timeZone: EVENT_TIME_ZONE, weekday: "short" });

/**
 * "6–7:30 PM", "11 AM–1 PM", or "6 PM" when there's no end. Empty for all-day events.
 * Events that end on a later day name the days: "Fri 5 PM – Mon 10 AM".
 */
export function formatEventTime(start, end) {
  if (!start || start.allDay) return "";
  const a = timeParts(start.date);
  if (!end || end.allDay || end.date <= start.date) return `${a.clock} ${a.period}`;
  const b = timeParts(end.date);
  if (dayFormat.format(start.date) !== dayFormat.format(end.date)) {
    return `${weekdayShort.format(start.date)} ${a.clock} ${a.period} – ${weekdayShort.format(end.date)} ${b.clock} ${b.period}`;
  }
  return a.period === b.period
    ? `${a.clock}–${b.clock} ${b.period}`
    : `${a.clock} ${a.period}–${b.clock} ${b.period}`;
}

/** Second line under the date: "6–7:30 PM, ERC 401" (or whatever is known). */
export function formatEventDetails(start, end, location) {
  const time = formatEventTime(start, end);
  const place = (location || "").trim();
  if (!time && !place) return start?.allDay ? "" : "Time & location TBD";
  if (!place) return start?.allDay ? time : `${time}, location TBD`;
  if (!time) return start?.allDay ? place : `Time TBD, ${place}`;
  return `${time}, ${place}`;
}
