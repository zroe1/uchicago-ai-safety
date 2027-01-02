import styles from "./page.module.css";
import Image from "next/image";
import Link from "next/link";
import MetrHorizons from "./MetrHorizons";
import LossLandscape from "./ornaments/LossLandscape";
import { ICAL_URL } from "./events/calendarConfig";
import { parseIcsDateTime, formatEventDay, formatEventDetails } from "./ui/eventFormat";
import Arrow from "./ui/Arrow";
import Lockup from "./ui/Lockup";
import PhotoCarousel from "./PhotoCarousel";

export const metadata = {
  title: "AI Safety Group @ UChicago XLab",
  description:
    "UChicago's student-led initiative studying AI safety, sponsored by the x-risk lab.",
  keywords:
    "AI safety, AI alignment, University of Chicago, x-risk lab, AI research",
};

const programs = [
  {
    title: "Intro Fellowships",
    href: "/fellowships",
    text:
      "Guided weekly discussion groups introducing students to the basics of AI safety. Runs every quarter.",
  },
  {
    title: "Working Groups",
    href: "/working-groups",
    text: "Quarter-long research projects to tackle an open question in AI safety.",
  },
  {
    title: "Writing Room",
    href: "/writing-room",
    text: "Focused writing sessions to hone your writing and communication skills.",
  },
  {
    title: "Reading Groups",
    href: "/fellowships#reading-groups",
    text: "Advanced reading sessions focused on specific AI safety topics.",
  },
];

// Carousel photos. width and height are the files' own (1600px on the long side).
// size is the share of the full carousel height, set by how much there is to
// make out: full rooms get 1; a clear subject, or 2-3 people filling the
// frame, reads fine small and gets about 0.6. Give new photos a size the same
// way, and alternate big and small.
const photos = [
  { src: "/photo-13.jpg", width: 1600, height: 1200, size: 1, alt: "A guest speaker answering questions from a full room" },
  { src: "/photo-5.jpg", width: 1600, height: 1200, size: 0.55, alt: "A student giving a talk on why the Midwest should be a hub for AI safety" },
  { src: "/photo-6.jpg", width: 1600, height: 1200, size: 0.9, alt: "Students around a seminar table discussing a paper on language models" },
  { src: "/photo-2.jpg", width: 1600, height: 1067, size: 0.66, alt: "Organizers carrying stacks of pizza boxes into an event" },
  { src: "/photo-1.jpg", width: 1200, height: 1600, size: 1, alt: "Students sharing a meal at an AI Safety Group dinner" },
  { src: "/photo-12.jpg", width: 1600, height: 1200, size: 0.58, alt: "A student mapping interpretability research on a blackboard" },
  { src: "/photo-7.jpg", width: 1600, height: 1200, size: 1, alt: "A student team presenting research on LLM capabilities and hardware" },
  { src: "/photo-10.jpg", width: 1200, height: 1600, size: 0.66, alt: "Two students talking with visitors at the XLab table outdoors" },
  { src: "/photo-3.jpg", width: 1600, height: 1200, size: 0.88, alt: "Students around a seminar table during a workshop" },
  { src: "/photo-14.jpg", width: 1600, height: 1200, size: 0.6, alt: "A researcher working through the math on a blackboard with two students" },
  { src: "/photo-11.jpg", width: 1600, height: 1066, size: 0.78, alt: "Students talking around a table at a dinner" },
  { src: "/photo-9.jpg", width: 1600, height: 1200, size: 0.62, alt: "Students at the XLab table at a campus activities fair" },
  { src: "/photo-8.jpg", width: 1600, height: 1200, size: 0.74, alt: "Students presenting at a podium to a seated audience" },
  { src: "/photo-4.jpg", width: 1600, height: 1200, size: 1, alt: "Audience listening to a talk in a lecture room" },
];

const risks = [
  [
    "Misuse",
    "Malicious actors increasingly have access to powerful models with advanced cyberwarfare and biological capabilities.",
  ],
  [
    "Loss of control",
    "AI models could break containment and autonomously inflict damages, as illustrated by the HuggingFace incident.",
  ],
  [
    "Power concentration",
    "Groups that control powerful AI might accrue extreme power in society.",
  ],
  [
    "Cascading risks",
    "The geopolitical tensions and societal discontent caused by AI could create unpredictable ripple-on effects.",
  ],
];

export const revalidate = 300;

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

async function getUpcomingEvents(limit = 3) {
  try {
    const response = await fetch(ICAL_URL, { next: { revalidate: 300 } });
    if (!response.ok) return [];

    const ics = unfoldIcs(await response.text());
    const now = Date.now();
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

      const name = decodeIcsText(fields.SUMMARY);
      const description = decodeIcsText(fields.DESCRIPTION);
      const location = decodeIcsText(fields.LOCATION);
      const start = parseIcsDateTime(fields.DTSTART_RAW);
      const end = parseIcsDateTime(fields.DTEND_RAW);
      if (!name || !start || start.date.getTime() < now) continue;

      const excludedText = `${name} ${description}`.toLowerCase();
      if (
        fields.RRULE ||
        /\b(office hours?|coworking|co-working|weekly|recurring)\b/i.test(excludedText)
      ) continue;

      const calendarLinks = [...description.matchAll(/https?:\/\/[^\s"'<>,]+/g)]
        .map((match) => match[0].replace(/[)>.,]+$/, ""));
      const href = calendarLinks.find((link) => link.includes("luma.com")) || calendarLinks[0] || "/events";

      events.push({
        name,
        day: formatEventDay(start, end),
        details: formatEventDetails(start, end, location),
        href,
        startMs: start.date.getTime(),
      });
    }

    events.sort((a, b) => a.startMs - b.startMs);
    return events.slice(0, limit);
  } catch (error) {
    console.error("Unable to load upcoming events:", error);
    return [];
  }
}

export default async function Home() {
  const upcomingEvents = await getUpcomingEvents(3);

  return (
    <>
      <section className={styles.hero} id="home">
        <LossLandscape />
        <div className={styles.heroInner}>
          <h1 className="visually-hidden">AI Safety Group @ UChicago XLab</h1>
          <div data-hero-lockup className={styles.heroLockup}>
            <Lockup title="AI Safety Group at UChicago XLab" className="lockup-color" />
          </div>
          <p className={styles.heroMission}>
            We work to reduce risks from advanced AI and ensure its development
            is in the interest of humanity.
          </p>
          <div className={styles.heroCtas}>
            <Link href="/get-involved" className={styles.heroCtaPrimary}>
              Get involved
            </Link>
            <Link href="/about-us" className={styles.heroCtaSecondary}>
              Learn more
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.capabilities} id="resources">
        <h2 className={styles.capabilitiesTitle}>
          Transformative AI could 
          arrive soon...
        </h2>
        <p className={styles.capabilitiesCopy}>
          AI capabilities are rising quickly. In a few years, AI models went from
          failing SAT tests to making unprecedented math breakthroughs. AI labs
          may be able to automate AI research, putting the world on a path to
          superintelligence.
        </p>
        <MetrHorizons />
      </section>

      <section className={styles.risks}>
        <h2 className={styles.risksTitle}>
          ...but the world is not 
          prepared for its risks
        </h2>
        <div className={styles.riskGrid}>
          {risks.map(([title, text]) => (
            <article className={styles.riskItem} key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <Link href="/about-us" className={styles.moreRisks}>
          More on AI safety
          <Arrow />
        </Link>
      </section>

      <section className={styles.programs} id="programs">
        <h2 className={styles.programsTitle}>
          We help UChicago students gain the 
          skills needed to make AI go well
        </h2>
        <p className={styles.programsIntro}>
          Our programs span technical research, policy, economics, and strategy —
          all areas where students can contribute.
        </p>
        <div className={styles.programStrip}>
          {programs.map((program) => (
            <Link href={program.href} className={styles.programCard} key={program.title}>
              <h3>
                {program.title}
                <Arrow />
              </h3>
              <p>{program.text}</p>
            </Link>
          ))}
        </div>
        <Link href="/fellowships" className={styles.applyLink}>
          Apply to our programs
          <Arrow />
        </Link>
      </section>

      <section className={styles.events} id="events">
        <h2>Upcoming events</h2>
        <div className={styles.eventList}>
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((event) => (
              <Link
                key={`${event.name}-${event.startMs}`}
                href={event.href}
                target={event.href.startsWith("http") ? "_blank" : undefined}
                rel={event.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className={styles.eventLink}
              >
                <span>
                  {event.name}
                  <Arrow external />
                </span>
                <small>
                  <time>{event.day}</time>
                  {event.details && <em>{event.details}</em>}
                </small>
              </Link>
            ))
          ) : (
            <p className={styles.eventEmpty}>No upcoming events are currently scheduled.</p>
          )}
        </div>
        <Link href="/events" className={styles.browseEvents}>
          Browse all events
          <Arrow />
        </Link>
      </section>

      <section className={styles.community}>
        <PhotoCarousel photos={photos} />
        <h2 className={styles.communityTitle}>
          Our students go on to work 
          with leading AI safety 
          organizations
        </h2>
        <div className={styles.logoGrid}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <Image
              key={n}
              src={`/org-${n}.png`}
              alt="Partner AI safety organization"
              width={236}
              height={236}
              className={`${styles.orgLogo} ${
                n === 5 ? "dark-invert-hue" : n === 9 ? styles.sealDark : "dark-invert"
              }`}
            />
          ))}
        </div>
      </section>

      <section className={styles.involvement} id="get-involved">
        <LossLandscape interactive={false} tone="maroon" fade="left" />
        <h2>
          Get involved and help 
          make AI go well.
        </h2>
        <p>
          Concerned about AI? We’d love to stay in touch and see you at our
          upcoming events. Feel free to reach out with any questions or have a
          quick chat with our student organizers.
        </p>
        <div className={styles.involvementLinks}>
          <a href="https://lists.uchicago.edu/web/info/aisafety" target="_blank" rel="noopener noreferrer">
            Sign up to our mailing list <Arrow external />
          </a>
          <a href="https://join.slack.com/t/xlab-uchicago/shared_invite/zt-47zdem4lv-vncDwWYv3WTBCHvK8ZgN8Q" target="_blank" rel="noopener noreferrer">
            Join our Slack <Arrow external />
          </a>
          <Link href="/leadership">
            Meet with a student advisor <Arrow />
          </Link>
          <a href="mailto:julianhuang@uchicago.edu">
            Email us <Arrow external />
          </a>
        </div>
      </section>
    </>
  );
}
