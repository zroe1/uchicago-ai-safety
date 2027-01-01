import React from "react";
import styles from "../ui/programPage.module.css";
import PageContours from "../ornaments/PageContours";
import Arrow from "../ui/Arrow";

export const metadata = {
  title: "Working Groups - AI Safety Group @ UChicago XLab",
  description:
    "Paid research working groups across the technical, strategic, and governance dimensions of AI safety, plus compute microgrants for independent projects.",
  keywords: "AI safety, research, working group, microgrant, University of Chicago",
};

const MAILING_LIST = "https://lists.uchicago.edu/web/info/aisafety";

const groups = [
  {
    title: "State of AI Safety Reports",
    copy: [
      "Researchers study the most prominent AI safety research agendas in depth, writing a critical evaluation or living literature review. They synthesize an agenda’s progress, often dispersed across many sources, weigh it against empirical evidence about current AI systems and the views of researchers in the subfield, and evaluate whether the field is on track, with recommendations for where to direct effort and funding.",
      "Along the way, you’ll learn the agenda’s goals and central papers, speak with researchers in the subfield, potentially run your own experiments, and effectively become an expert on it by the end.",
    ],
    listTitle: "Subfields we’re interested in",
    list: [
      "Personas and generalization",
      "Scalable oversight and debate",
      "AI security and misuse prevention",
      "AI control",
      "Theoretical alignment agendas (agent foundations, ARC’s work, etc.)",
      "Proposals for other agendas worth reviewing",
    ],
    lookingFor: [
      "A strong background in technical AI safety and comfort reading ML papers critically",
      "Strong writing and communication skills, including explaining complex ideas clearly to a broad audience",
    ],
  },
  {
    title: "Concrete AGI Scenarios: Geopolitics and Threat Modeling",
    copy: [
      "When we talk about AI risk with general audiences, one question comes up again and again: “How would AI actually kill us all?” Several organizations have published broad scenarios of AI takeover, but it’s still hard to picture concretely how AI could threaten human survival.",
      "This group identifies, assesses, and describes AI threat models: spelling out what superintelligence might actually look like, and exploring how different actors might use those capabilities. Researchers write reports that walk through, step by step, how individuals, organizations, and states might use AI, be targeted by it, and ultimately be harmed by it.",
    ],
    listTitle: "Threat models we’re interested in",
    list: [
      "How could a lead in AI capabilities give one country a decisive strategic advantage? If the US were six months ahead of China, what would it do with that time?",
      "How could AGI lead to wider geopolitical conflict and raise the risk of nuclear war?",
      "Could rogue AIs compromise industrial firmware, IoT devices, and other critical infrastructure, and use that access to resist shutdown or coerce governments?",
      "Other threat models you’d like to suggest",
    ],
    lookingFor: [
      "A solid understanding of what AI systems can do today and how quickly their capabilities are advancing",
      "A background or strong interest in geopolitics, especially US and Chinese military capabilities, political systems, and economic strength",
      "Strong writing and communication skills, including explaining complex ideas clearly to a broad audience",
    ],
  },
];

export default function WorkingGroups() {
  return (
    <div className={styles.pageWrap}>
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <PageContours />
          <h1 className={styles.pageTitle}>Working groups</h1>
          <p className={styles.pageLede}>
            Our working groups offer research opportunities across the technical, strategic, and
            governance dimensions of AI safety.
          </p>
          <p className={styles.pageLede}>
            Applications for working groups are currently closed and expected to open in early
            January for Winter 2027. Join our{" "}
            <a href={MAILING_LIST} target="_blank" rel="noopener noreferrer" className={styles.inlineLink}>
              mailing list<Arrow external />
            </a>{" "}
            to be notified when applications open.
          </p>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>What we do</h2>
          <p className={styles.copy}>
            We aim to do rigorous, high-quality research at the frontier on important unresolved
            questions at the intersection of technical AI safety, threat modeling, and geopolitics,
            focusing on topics likely to move the needle and push the field forward. Our projects
            address gaps that grantmakers and leaders in the field have highlighted as critical.
          </p>
          <p className={styles.copy}>
            Apply even if you don’t fit the listed qualifications. What matters most is curiosity
            about the topic, careful thinking, research ability, and the ability to get things past
            the finish line.
          </p>
          <dl className={styles.facts}>
            <dt>Who</dt>
            <dd>Open to all UChicago undergraduate and graduate students</dd>
            <dt>When</dt>
            <dd>Meet weekly from early in the quarter through its end</dd>
            <dt>Commitment</dt>
            <dd>About 10 hours a week, with a $1,500 stipend</dd>
          </dl>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Autumn 2026 working groups</h2>
          {groups.map((group) => (
            <article className={styles.group} key={group.title}>
              <h3 className={styles.groupTitle}>{group.title}</h3>
              {group.copy.map((paragraph) => (
                <p className={styles.copy} key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
              <h4 className={styles.listTitle}>{group.listTitle}</h4>
              <ul className={styles.list}>
                {group.list.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <h4 className={styles.listTitle}>We’re looking for one or more of</h4>
              <ul className={styles.list}>
                {group.lookingFor.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </article>
          ))}
          <a
            href="https://docs.google.com/document/d/1IQzu9DFuPhOlDSAsksqDNyqULyAXCw57wL9LfqqEJGo/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.actionLink}>
            Read the full Autumn 2026 announcement<Arrow external />
          </a>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Compute microgrants</h2>
          <p className={styles.copy}>
            Working on your own technical AI safety project? We offer funding for compute (renting
            GPUs or buying API credits), typically $10–$1,000, plus lighter-touch mentorship.
            Projects can range from novel research ideas to replications of existing work to
            upskilling projects. Open to all UChicago students; we especially prioritize promising
            projects, applicants with a clear plan or track record, and people seriously
            considering AI safety research or careers.
          </p>
          <p className={styles.copy}>
            Questions or looking for project ideas? Email{" "}
            <a href="mailto:julianhuang@uchicago.edu" className={styles.inlineLink}>
              julianhuang@uchicago.edu<Arrow external />
            </a>
            .
          </p>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSePDioF65VpN3JjF1selokD5ZyO8FnFtH2PqTGSL8AMO6G7qQ/viewform?usp=dialog"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.actionLink}>
            Apply for a microgrant<Arrow external />
          </a>
        </section>
      </div>
    </div>
  );
}
