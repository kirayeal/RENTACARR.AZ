import { Link } from "../../lib/router";
import styles from "./SectionHeader.module.css";

/** A list's title on the left ("PREMİUM ELANLAR"), and an optional "show all" link on the right. */
export function SectionHeader({ title, id, link }: { title: string; id?: string; link?: { to: string; label: string } }) {
  return (
    <div className={styles.head}>
      <h2 className={styles.title} id={id}>
        {title}
      </h2>
      {link && (
        <Link to={link.to} className={styles.link}>
          {link.label}
        </Link>
      )}
    </div>
  );
}
