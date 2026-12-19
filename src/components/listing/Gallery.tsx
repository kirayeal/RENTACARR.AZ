// Photos of one car: a large picture with arrows, a counter and thumbnails.
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "../../i18n/i18n";
import styles from "./Gallery.module.css";

export function Gallery({ images, name, children }: { images: string[]; name: string; children?: ReactNode }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const many = images.length > 1;
  const go = (step: number) => setIndex((current) => (current + step + images.length) % images.length);

  return (
    <div className={styles.gallery}>
      <div
        className={styles.stage}
        tabIndex={many ? 0 : undefined}
        aria-label={many ? t("Foto {n} / {total}", { n: index + 1, total: images.length }) : undefined}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(1);
          if (event.key === "ArrowLeft") go(-1);
        }}
      >
        <img className={styles.image} src={images[index]} alt={name} width={1200} height={750} />
        <div className={styles.flags}>{children}</div>
        {many && (
          <>
            <button type="button" className={[styles.arrow, styles.prev].join(" ")} onClick={() => go(-1)} aria-label={t("Əvvəlki foto")}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className={[styles.arrow, styles.next].join(" ")} onClick={() => go(1)} aria-label={t("Növbəti foto")}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
            <span className={styles.counter}>
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {many && (
        <ul className={styles.thumbs}>
          {images.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                className={[styles.thumb, i === index && styles.current].filter(Boolean).join(" ")}
                onClick={() => setIndex(i)}
                aria-label={t("Foto {n} / {total}", { n: i + 1, total: images.length })}
                aria-current={i === index}
              >
                <img className={styles.thumbImage} src={src} alt="" loading="lazy" width={120} height={90} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
