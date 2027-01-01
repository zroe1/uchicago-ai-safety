import React from "react";
import styles from "../ui/programPage.module.css";
import PageContours from "../ornaments/PageContours";
import Arrow from "../ui/Arrow";

export const metadata = {
  title: "Writing Room - AI Safety Group @ UChicago XLab",
  description:
    "Focused writing sessions and blogpost writing groups to hone your writing and communication skills.",
  keywords: "AI safety, writing group, blog, University of Chicago",
};

export default function WritingRoom() {
  return (
    <div className={styles.pageWrap}>
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <PageContours />
          <h1 className={styles.pageTitle}>Writing room</h1>
          <p className={styles.pageLede}>
            Focused writing sessions to hone your writing and communication skills.
          </p>
          <p className={styles.pageLede}>
            Join our{" "}
            <a
              href="https://lists.uchicago.edu/web/info/aisafety"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}>
              mailing list<Arrow external />
            </a>{" "}
            to hear when the next round opens.
          </p>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Blogpost writing groups</h2>
          <p className={styles.copy}>
            Many members have ideas they’ve meant to write up for months but haven’t found the
            time. This group provides the structure and mentorship to publish them: we meet weekly
            to share progress and cowork, with feedback along the way and the goal of publishing at
            least one piece over the quarter.
          </p>
          <p className={styles.copy}>
            Writing, in public or private, is a great way to learn a topic deeply and to make what
            you already know legible to others. Pieces can range from smaller technical side
            projects to policy memos (we can split into groups with similar interests) or something
            else entirely. There’s no need to have your idea set in stone.
          </p>
          <dl className={styles.facts}>
            <dt>Who</dt>
            <dd>Open to all UChicago students; past XLab participants especially encouraged</dd>
            <dt>When</dt>
            <dd>Weekly coworking sessions through the quarter</dd>
            <dt>Commitment</dt>
            <dd>Unpaid; no required time beyond the coworking sessions</dd>
          </dl>
        </section>
      </div>
    </div>
  );
}
