import React from "react";
import Link from "next/link";
import styles from "./page.module.css";
import LeadershipApplyButton from "./LeadershipApplyButton";
import PageContours from "../ornaments/PageContours";
import Arrow from "../ui/Arrow";

export const metadata = {
  title: "Get Involved - AI Safety Group @ UChicago XLab",
  description:
    "Get Involved with the AI Safety Group @ UChicago XLab. Apply for our fellowships, join our Slack and mailing list, or reach out to us directly.",
  keywords: "AI safety, AI alignment, University of Chicago, x-risk lab, AI research",
};

export default function GetInvolved() {
  return (
    <div className={styles.pageWrap}>
      <div className={styles.getInvolvedContainer}>
      <header className={styles.pageHeader}>
        <PageContours />
        
        <h1 className={styles.pageTitle}>Get involved</h1>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Apply for fellowships</h2>
        <p className={styles.sectionText}>
          Our fellowships are quarter-long reading and discussion groups spanning alignment
          fundamentals, policy and governance, economics, strategy and forecasting, and AI
          security — open to students from any background. Applications open at the start of each
          quarter; join the mailing list below to hear when they do.
        </p>
        <Link href="/fellowships" className={styles.actionButton}>
          Explore our fellowships
        </Link>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Apply for working groups</h2>
        <p className={styles.sectionText}>
          Our working groups offer research opportunities for technical, strategic, and governance
          dimensions of AI safety. Applications open at the start of each quarter; join the mailing
          list below to hear when they do. For reference, here is a full description of Fall 2026&#39;s working
          groups and logistics{" "}
          <a
            href="https://docs.google.com/document/d/1IQzu9DFuPhOlDSAsksqDNyqULyAXCw57wL9LfqqEJGo/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.inlineLink}>
            here<Arrow external />
          </a>
          .
        </p>
        <Link href="/working-groups" className={styles.actionButton}>
          See the working groups
        </Link>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Apply for leadership</h2>
        <p className={styles.sectionText}>
          Applications for leadership are currently closed. Please reach out to us directly if you
          want to get involved! See an{" "}
          <a
            href="https://docs.google.com/document/d/1oxUyMg42swaz4c9TsFLqU9Vc58kAB1dEL1auvYl0zG8/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.inlineLink}>
            example list of roles<Arrow external />
          </a>{" "}
          for Fall 2026.
        </p>
        <LeadershipApplyButton />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Join our Slack</h2>
        <p className={styles.sectionText}>
          Our Slack is where we share opportunities, discuss the latest in AI safety, and coordinate programming. Come say hi!
        </p>
        <a
          href="https://join.slack.com/t/xlab-uchicago/shared_invite/zt-47zdem4lv-vncDwWYv3WTBCHvK8ZgN8Q"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.actionButton}>
          Join our Slack<Arrow external />
        </a>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Join our mailing list</h2>
        <p className={styles.sectionText}>
          Our mailing list is the best way to stay updated on our events, opportunities, and the latest in AI Safety. 
        </p>
        <a
          href="https://lists.uchicago.edu/web/info/aisafety"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.actionButton}>
          Join our mailing list<Arrow external />
        </a>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Contact us</h2>
        <p className={styles.sectionText}>
          Have questions or want to learn more? Don&#39;t hesitate to reach out to us directly. You
          can find our contact information on the{" "}
          <Link href="/leadership" className={styles.inlineLink}>
            leadership page
          </Link>{" "}
          of this website.
        </p>
      </section>
      </div>
    </div>
  );
}
