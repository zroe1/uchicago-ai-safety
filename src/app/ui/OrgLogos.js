import Image from "next/image";
import styles from "./OrgLogos.module.css";

// Organizations our members have gone on to work with: the one list, shown on
// both the homepage and About. Add or change an organization here only.
// `dark` is how the logo adapts to dark mode: most turn into light silhouettes.
const ORGS = [
  { name: "Anthropic", src: "/org-1.png", href: "https://www.anthropic.com" },
  { name: "MATS", src: "/org-2.png", href: "https://www.matsprogram.org" },
  { name: "Google DeepMind", src: "/org-6.png", href: "https://deepmind.google" },
  { name: "OpenAI", src: "/org-7.png", href: "https://openai.com" },
  { name: "Redwood Research", src: "/org-3.png", href: "https://www.redwoodresearch.org" },
  { name: "AI Futures Project", src: "/org-5.png", href: "https://www.aifutures.org", dark: "dark-invert-hue" },
  { name: "Gray Swan", src: "/org-8.png", href: "https://www.grayswan.ai" },
  { name: "Epoch AI", src: "/org-4.png", href: "https://epoch.ai" },
  { name: "New York State Assembly", src: "/org-9.png", href: "https://assembly.state.ny.us/mem/Alex-Bores", dark: styles.sealDark },
];

export default function OrgLogos() {
  return (
    <ul className={styles.logos}>
      {ORGS.map((org) => (
        <li key={org.name}>
          <a href={org.href} target="_blank" rel="noopener noreferrer" title={org.name} className={styles.link}>
            <Image src={org.src} alt={org.name} width={236} height={236} className={`${styles.logo} ${org.dark || "dark-invert"}`} />
          </a>
        </li>
      ))}
    </ul>
  );
}
