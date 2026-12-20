// About, rules and privacy: plain text pages with a small menu between them.
import { INFO } from "../content/info";
import { useLanguage, useT } from "../i18n/i18n";
import { INFO_TOPICS, Link, type InfoTopic } from "../lib/router";
import { Container } from "../components/layout/Container";
import { CONTACT_EMAIL } from "../../shared/site.js";
import styles from "./InfoPage.module.css";
import { usePageMeta } from "../lib/meta";
import { PAGES } from "../../shared/seo.js";

const MENU: Record<InfoTopic, string> = { haqqinda: "Necə işləyir?", qaydalar: "Kirayə qaydaları", mexfilik: "Məxfilik" };

export function InfoPage({ topic }: { topic: InfoTopic }) {
  const t = useT();
  const text = INFO[topic][useLanguage()];

  usePageMeta({ title: text.title, description: PAGES[`/${topic}`].description });

  return (
    <div className={styles.page}>
      <Container className={styles.layout}>
        <nav className={styles.menu} aria-label={t("Məlumat")}>
          {INFO_TOPICS.map((item) => (
            <Link key={item} to={`/${item}`} className={item === topic ? styles.active : styles.item} aria-current={item === topic ? "page" : undefined}>
              {t(MENU[item])}
            </Link>
          ))}
        </nav>
        <article className={styles.article}>
          <h1 className={styles.title}>{text.title}</h1>
          <p className={styles.lead}>{text.lead}</p>
          {text.sections.map((section) => (
            <section key={section.title} className={styles.section}>
              <h2 className={styles.heading}>{section.title}</h2>
              <ul className={styles.points}>
                {section.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </section>
          ))}
          <p className={styles.contact}>
            {t("Sualınız var? Yazın:")} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </article>
      </Container>
    </div>
  );
}
