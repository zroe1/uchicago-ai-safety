import React from "react";
import Image from "next/image";
import styles from "./page.module.css";
import EventsCalendar from "./EventsCalendar";
import { GOOGLE_ADD_URL, ICAL_URL } from "./calendarConfig";
import { parseEvents, splitEvents } from "./ics";
import PageContours from "../ornaments/PageContours";
import Arrow from "../ui/Arrow";

export const metadata = {
  title: "Events - AI Safety Group @ UChicago XLab",
  description: "Upcoming and past events from the AI Safety Group @ UChicago XLab.",
  keywords: "AI safety, events, University of Chicago, symposium",
};

function EventRow({ event, past = false }) {
  return (
    <div className={styles.eventRow}>
      <p className={styles.eventDate}>{event.date}</p>
      <div className={styles.eventBody}>
        <h3 className={styles.eventName}>{event.name}</h3>
        {event.details && <p className={styles.eventLocation}>{event.details}</p>}
        {event.descriptionHtml ? (
          <div
            className={styles.eventDescription}
            dangerouslySetInnerHTML={{ __html: event.descriptionHtml }}
          />
        ) : (
          <p className={styles.eventDescription}>{event.description}</p>
        )}
        {event.image && (
          <a
            href={event.image.src}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.eventImageLink}>
            <Image
              src={event.image.src}
              alt={event.image.alt}
              width={event.image.width}
              height={event.image.height}
              className={styles.eventImage}
            />
          </a>
        )}
        {event.registerHref && !past && (
          <a
            href={event.registerHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.registerLink}>
            Register<Arrow external />
          </a>
        )}
        {event.href && (
          <a
            href={event.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.learnMoreLink}>
            Learn more<Arrow external />
          </a>
        )}
      </div>
    </div>
  );
}

export default async function Events() {
  const { upcoming: nearestUpcomingEvent, previous: previousEvents } = await getEvents();

  return (
    <div className={styles.pageWrap}>
      <div className={styles.eventsContainer}>
        <header className={styles.pageHeader}>
          <PageContours />
          <h1 className={styles.pageTitle}>Events</h1>
          <p className={styles.pageLede}>
            Check up-to-date events on our{" "}
            <a
              href={GOOGLE_ADD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}>
              shared Google Calendar<Arrow external />
            </a>
            . New events and changes will be automatically updated.
          </p>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Calendar</h2>
          <EventsCalendar />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Upcoming</h2>
          {nearestUpcomingEvent ? (
            <EventRow key={nearestUpcomingEvent.name} event={nearestUpcomingEvent} />
          ) : (
            <p className={styles.eventDescription}>No upcoming special event is currently scheduled.</p>
          )}
        </section>

        {previousEvents.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Previous events</h2>
            {previousEvents.map((event) => (
              <EventRow key={`${event.name}-${event.startMs}`} event={event} past />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

export const revalidate = 300;

async function getEvents() {
  try {
    const response = await fetch(ICAL_URL, {
      next: { revalidate: 300 },
    });
    if (!response.ok) return { upcoming: null, previous: [] };
    return splitEvents(parseEvents(await response.text()));
  } catch (error) {
    console.error("Unable to load events:", error);
    return { upcoming: null, previous: [] };
  }
}
