import { parseIcsDateTime, formatEventDay, formatEventDetails } from "../ui/eventFormat";

// Parse the shared calendar's iCal feed into one-off events (recurring
// office hours, coworking and the like are left out), sorted by start time.

function unfoldIcs(value) {
  return value.replace(/\r\n[ \t]/g, "");
}

function decodeIcsText(value = "") {
  return value
    .replace(/\\n/gi, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\")
    .trim();
}

export function parseEvents(rawIcs) {
  const ics = unfoldIcs(rawIcs);
  const events = [];

  for (const block of ics.split("BEGIN:VEVENT").slice(1)) {
    const lines = block.split(/\r?\n/);
    const fields = {};
    for (const line of lines) {
      const separator = line.indexOf(":");
      if (separator < 0) continue;
      const head = line.slice(0, separator);
      const key = head.split(";")[0];
      fields[key] = line.slice(separator + 1);
      // Keep TZID and other params for date fields.
      if (key === "DTSTART" || key === "DTEND") fields[`${key}_RAW`] = line.slice(key.length + 1);
    }

    const title = decodeIcsText(fields.SUMMARY);
    const description = decodeIcsText(fields.DESCRIPTION);
    const location = decodeIcsText(fields.LOCATION);
    const start = parseIcsDateTime(fields.DTSTART_RAW);
    const end = parseIcsDateTime(fields.DTEND_RAW);
    if (!title || !start) continue;

    const excludedText = `${title} ${description}`.toLowerCase();
    if (
      fields.RRULE ||
      fields["RECURRENCE-ID"] ||
      /\b(office hours?|coworking|co-working|weekly|recurring)\b/i.test(excludedText)
    ) continue;

    const calendarLinks = [...description.matchAll(/https?:\/\/[^\"'<>\s]+/g)]
      .map((match) => match[0].replace(/[)>.,]+$/, ""));
    const href = calendarLinks.find((link) => link.includes("luma.com")) || calendarLinks[0];
    const descriptionHtml = description
      .replace(/<a\b([^>]*)>/gi, '<a$1 target="_blank" rel="noopener noreferrer">')
      // Same ↗ as every other external link on the site (see ui/Arrow.js).
      .replace(/<\/a>/gi, '<span class="arrow arrow-ext" aria-hidden="true">↗</span></a>');
    events.push({
      name: title,
      date: formatEventDay(start, end),
      details: formatEventDetails(start, end, location),
      description: description.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()
        || "Details for this event are available in the shared calendar.",
      descriptionHtml,
      href,
      startMs: start.date.getTime(),
      endMs: (end || start).date.getTime(),
    });
  }

  return events.sort((a, b) => a.startMs - b.startMs);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The next event still to start, and events from the last `pastDays` days (newest first). */
export function splitEvents(events, now = Date.now(), pastDays = 61) {
  const upcoming = events.find((e) => e.startMs >= now) || null;
  const previous = events
    .filter((e) => e.startMs < now && e.startMs >= now - pastDays * DAY_MS)
    .sort((a, b) => b.startMs - a.startMs);
  return { upcoming, previous };
}
