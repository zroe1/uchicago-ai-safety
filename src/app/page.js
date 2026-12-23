import styles from "./page.module.css";
import Image from "next/image";
import Link from "next/link";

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
    "Malicious actors increasingly have access to powerful models with advanced cyber, bio, and nuclear capabilities.",
  ],
  [
    "Loss of control",
    "Powerful AI models could break containment and autonomously inflict damages, as illustrated by the HuggingFace incident.",
  ],
  [
    "Power concentration",
    "Groups that control powerful AI might accrue extreme power in society and rob ordinary people of their voices.",
  ],
  [
    "Cascading risks",
    "AI is already creating geopolitical tensions and discontent across society. This could create unpredictable ripple-on effects.",
  ],
];

export default function Home() {
  return (
    <>
      <section className={styles.hero} id="home">
        <Image
          src="/network.jpg"
          alt=""
          fill
          priority
          className={styles.heroNetwork}
        />
        <div className={styles.heroFade} />
        <Image
          src="/wordmark.png"
          alt="AI Safety Group at UChicago XLab"
          width={1731}
          height={380}
          priority
          className={styles.heroWordmark}
        />
        <p className={styles.heroMission}>
          We work to reduce risks from advanced AI and ensure its development is in
          the interest of humanity.
        </p>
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
        <p className={styles.chartLabel}>
          Length of tasks AI could complete
        </p>
        <Image
          src="/chart-plot.png"
          alt="A rising curve of task duration and widening range of possible futures after today"
          width={2748}
          height={1156}
          priority
          className={styles.chart}
        />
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
          <Link href="/events" className={styles.eventLink}>
            <span>
              Q&amp;A with Aryan Bhatt (Redwood Research)
              <b aria-hidden="true"> ↗</b>
            </span>
            <small>7pm, Thu 12 Nov @ MCP 201</small>
          </Link>
          <Link href="/events" className={styles.eventLink}>
            <span>
              AI Safety Careers: Where You Fit In
              <b aria-hidden="true"> ↗</b>
            </span>
            <small>6pm, Mon 30 Nov @ ERC 401</small>
          </Link>
          <Link href="/events" className={styles.eventLink}>
            <span>
              End of Quarter Social
              <b aria-hidden="true"> ↗</b>
            </span>
            <small>7.30pm, Fri 4 Dec</small>
          </Link>
        </div>
        <Link href="/events" className={styles.browseEvents}>
          Browse all events
        </Link>
      </section>

      <section className={styles.community}>
        <div className={styles.photoStrip}>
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
          <span>
            Sign up to our mailing list <b aria-hidden="true">↗</b>
          </span>
          <span>
            Join our Slack <b aria-hidden="true">↗</b>
          </span>
          <span>
            Meet with a student organizer <b aria-hidden="true">↗</b>
          </span>
          <span>
            Email us <b aria-hidden="true">↗</b>
          </span>
        </div>
      </section>
    </>
  );
}
