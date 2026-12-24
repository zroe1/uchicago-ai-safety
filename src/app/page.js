import styles from "./page.module.css";
import Image from "next/image";
import Link from "next/link";
import MetrHorizons from "./MetrHorizons";
import NeuralBackground from "./ornaments/NeuralBackground";
import { ICAL_URL } from "./events/calendarConfig";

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
    text:
      "Guided weekly discussion groups introducing students to the basics of AI safety. Runs every quarter.",
  },
  {
    title: "Working Groups",
    text: "Quarter-long research projects to tackle an open question in AI safety.",
  },
  {
    title: "Writing Room",
    text: "Focused writing sessions to hone your writing and communication skills.",
  },
  {
    title: "Reading Groups",
    text: "Advanced reading sessions focused on specific AI safety topics.",
  },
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
    "The geopolitical tensions and societal discontent caused by AI couldcreate unpredictable ripple-on effects.",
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

function parseIcsDate(value) {
  if (!value) return null;
  const cleaned = value.replace(/^;[^:]*:/, "").replace(/^.*:/, "");
  if (/^\d{8}T/.test(cleaned)) {
    const match = cleaned.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?Z?$/);
    if (!match) return null;
    const [, year, month, day, hour, minute, second = "0"] = match;
    return cleaned.endsWith("Z")
      ? new Date(Date.UTC(+year, +month - 1, +day, +hour, +minute, +second))
      : new Date(+year, +month - 1, +day, +hour, +minute, +second);
  }
  const match = cleaned.match(/^(\d{4})(\d{2})(\d{2})$/);
  return match ? new Date(+match[1], +match[2] - 1, +match[3]) : null;
}

function formatHomepageEventDate(start) {
  if (!start) return "Date to be announced";
  const allDay = start.getHours() === 0 && start.getMinutes() === 0;
  if (allDay) {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(start);
  }
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(start);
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
        const key = line.slice(0, separator).split(";")[0];
        fields[key] = line.slice(separator + 1);
      }

      const name = decodeIcsText(fields.SUMMARY);
      const description = decodeIcsText(fields.DESCRIPTION);
      const location = decodeIcsText(fields.LOCATION);
      const start = parseIcsDate(fields.DTSTART);
      if (!name || !start || start.getTime() < now) continue;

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
        date: formatHomepageEventDate(start),
        location,
        href,
        startMs: start.getTime(),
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
        <NeuralBackground transparent clearWidth={1180} />
        <div className={styles.heroFade} />
        <svg
          className={styles.heroBanner}
          viewBox="0 0 820 380"
          role="img"
          aria-labelledby="hero-banner-title"
        >
          <title id="hero-banner-title">
            AI Safety Group at UChicago XLab. We work to reduce risks from advanced AI and ensure its development is in the interest of humanity.
          </title>
          <image href="/wordmark.png" x="0" y="0" width="800" height="175" />
          <g fill="#1a1815" fontFamily="Roboto, Arial, Helvetica, sans-serif" fontSize="42" fontWeight="400">
            <text x="0" y="260">We work to reduce risks from advanced AI</text>
            <text x="0" y="308">and ensure its development is in the</text>
            <text x="0" y="356">interest of humanity.</text>
          </g>
        </svg>
        <Image
          src="/network.jpg"
          alt=""
          fill
          priority
          className={styles.heroNetwork}
        />
        <div className={styles.heroCtas}>
          <Link href="/about-us" className={styles.heroCta}>
            Learn more
          </Link>
          <Link href="/get-involved" className={styles.heroCtaDark}>
            Get involved
          </Link>
        </div>
      </section>

      <section className={styles.capabilities} id="resources">
        <h2 className={styles.capabilitiesTitle}>
          Transformative AI could
          <br />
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
          <br />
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
        </Link>
      </section>

      <section className={styles.programs} id="programs">
        <Image
          src="/watermark.png"
          alt=""
          width={561}
          height={561}
          className={styles.watermark}
        />
        <h2 className={styles.programsTitle}>
          We help UChicago students gain the
          <br />
          skills needed to make AI go well
        </h2>
        <p className={styles.programsIntro}>
          Our programs span technical research, policy, economics, and strategy —
          all areas where students can contribute.
        </p>
        <div className={styles.programStrip}>
          {programs.map((program) => (
            <article className={styles.programCard} key={program.title}>
              <h3>{program.title}</h3>
              <p>{program.text}</p>
            </article>
          ))}
        </div>
        <Link href="/fellowships" className={styles.applyLink}>
          Apply to our programs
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
                  <b aria-hidden="true"> ↗</b>
                </span>
                <small>
                  {event.date}{event.location ? ` @ ${event.location}` : ""}
                </small>
              </Link>
            ))
          ) : (
            <p className={styles.eventEmpty}>No upcoming events are currently scheduled.</p>
          )}
        </div>
        <Link href="/events" className={styles.browseEvents}>
          Browse all events
        </Link>
      </section>

      <section className={styles.community}>
        <div
          className={styles.photoStrip}
          role="region"
          aria-label="Community photos"
          tabIndex={0}
        >
          {[1, 2, 3, 4].map((n) => (
            <Image
              key={n}
              src={`/photo-${n}.jpg`}
              alt="UChicago AI Safety community activity"
              width={
                n === 1
                  ? 3024
                  : n === 2
                  ? 4096
                  : n === 3
                  ? 3000
                  : 4096
              }
              height={
                n === 1
                  ? 4032
                  : n === 2
                  ? 2731
                  : n === 3
                  ? 2250
                  : 3072
              }
              className={styles[`photo${n}`]}
            />
          ))}
        </div>
        <h2 className={styles.communityTitle}>
          Our students go on to work
          <br />
          with leading AI safety
          <br />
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
              className={styles.orgLogo}
            />
          ))}
        </div>
      </section>

      <section className={styles.involvement} id="get-involved">
        <h2>
          Get involved and help
          <br />
          make AI go well.
        </h2>
        <p>
          Concerned about AI? We’d love to stay in touch and see you at our
          upcoming events. Feel free to reach out with any questions or have a
          quick chat with our student organizers.
        </p>
        <div className={styles.involvementLinks}>
          <a href="https://lists.uchicago.edu/web/info/aisafety" target="_blank" rel="noopener noreferrer">
            Sign up to our mailing list <b aria-hidden="true">↗</b>
          </a>
          <a href="https://join.slack.com/t/xlab-uchicago/shared_invite/zt-47zdem4lv-vncDwWYv3WTBCHvK8ZgN8Q" target="_blank" rel="noopener noreferrer">
            Join our Slack <b aria-hidden="true">↗</b>
          </a>
          <Link href="/leadership">
            Meet with a student advisor <b aria-hidden="true">↗</b>
          </Link>
          <a href="mailto:julianhuang@uchicago.edu">
            Email us <b aria-hidden="true">↗</b>
          </a>
        </div>
      </section>
    </>
  );
}
