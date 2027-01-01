"use client";
import { useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import Arrow from "../ui/Arrow";

export default function FellowshipCard({ name, description, syllabusHref, applyHref, comingSoonText = "Syllabus coming soon" }) {
  const [showMessage, setShowMessage] = useState(false);

  return (
    <div
      id={name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}
      className={`${styles.fellowshipCard} ${syllabusHref ? styles.linked : ""}`}>
      <h2 className={styles.fellowshipName}>
        {syllabusHref?.startsWith("/") ? (
          <Link href={syllabusHref} className={styles.fellowshipNameLink}>
            {name}<Arrow />
          </Link>
        ) : syllabusHref ? (
          <a href={syllabusHref} target="_blank" rel="noopener noreferrer" className={styles.fellowshipNameLink}>
            {name}<Arrow external />
          </a>
        ) : (
          name
        )}
      </h2>
      <p className={styles.fellowshipDescription}>{description}</p>
      <div className={styles.cardFooter}>
        {applyHref ? (
          <a href={applyHref} target="_blank" rel="noopener noreferrer" className={styles.applyButton}>
            Apply<Arrow external />
          </a>
        ) : (
          <button className={styles.applyButton} onClick={() => setShowMessage(!showMessage)}>
            Apply
          </button>
        )}
        {!syllabusHref && <span className={styles.comingSoon}>{comingSoonText}</span>}
      </div>
      {showMessage && (
        <p className={styles.applyMessage}>
          This fellowship program is not currently accepting applications. If you want to get
          updated when applications open, join our{" "}
          <a
            href="https://lists.uchicago.edu/web/info/aisafety"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.applyMessageLink}>
            mailing list<Arrow external />
          </a>
          .
        </p>
      )}
    </div>
  );
}
