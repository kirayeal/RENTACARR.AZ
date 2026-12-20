// The full-screen photo viewer opened from a listing's photos.
// Computers (Turbo.az layout): black screen, a 60px top bar with name | price, a call button and close,
// 60 × 90 arrows at the edges, a counter pill and a strip of thumbnails at the bottom.
// Phones and tablets: #121212 screen, a 60px header (close, "3 / 12"), swipe between photos and a footer
// with the price, the name and a round green call button.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Phone, X } from "lucide-react";
import { useT } from "../../i18n/i18n";
import { useModal } from "../../lib/useModal";
import { useSwipe } from "../../lib/useSwipe";
import styles from "./GalleryViewer.module.css";

export interface ViewerInfo {
  name: string;
  /** "1 500 ₼ / ay" */
  price: string;
  /** tel: link, or null when the listing has no number (sample listings). */
  call: string | null;
}

interface Props {
  images: string[];
  name: string;
  start: number;
  info: ViewerInfo;
  /** Gets the photo the visitor stopped on, so the page shows the same one. */
  onClose: (index: number) => void;
}

export function GalleryViewer({ images, name, start, info, onClose }: Props) {
  const t = useT();
  const [index, setIndex] = useState(start);
  const panel = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const many = images.length > 1;
  const go = (step: number) => setIndex((current) => (current + step + images.length) % images.length);
  const close = () => onClose(index);
  const swipe = useSwipe(() => go(1), () => go(-1));

  useModal(panel, close, (event) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  });

  // Keep the current thumbnail in view.
  useEffect(() => {
    strip.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [index]);

  const counter = `${index + 1} / ${images.length}`;

  return createPortal(
    <div className={styles.viewer} role="dialog" aria-modal="true" aria-label={t("Fotolar: {name}", { name })} ref={panel}>
      <header className={styles.bar}>
        <button type="button" className={styles.close} onClick={close} aria-label={t("Bağla")}>
          <X size={22} aria-hidden="true" />
        </button>
        <p className={styles.title}>
          <span className={styles.name}>{info.name}</span>
          <span className={styles.divider} aria-hidden="true" />
          <span className={styles.price}>{info.price}</span>
        </p>
        <span className={styles.count} aria-live="polite">
          {counter}
        </span>
        {info.call && (
          <a className={styles.call} href={info.call}>
            <Phone size={18} aria-hidden="true" />
            {t("Zəng et")}
          </a>
        )}
      </header>

      <div className={styles.stage} {...(many ? swipe : {})}>
        <img className={styles.image} src={images[index]} alt={`${name}, ${t("Foto {n} / {total}", { n: index + 1, total: images.length })}`} />
        {many && (
          <>
            <button type="button" className={[styles.arrow, styles.prev].join(" ")} onClick={() => go(-1)} aria-label={t("Əvvəlki foto")}>
              <ChevronLeft size={34} aria-hidden="true" />
            </button>
            <button type="button" className={[styles.arrow, styles.next].join(" ")} onClick={() => go(1)} aria-label={t("Növbəti foto")}>
              <ChevronRight size={34} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {many && (
        <div className={styles.bottom}>
          <span className={styles.pill}>{counter}</span>
          <ul className={styles.strip} ref={strip}>
            {images.map((src, i) => (
              <li key={src + i}>
                <button
                  type="button"
                  className={[styles.thumb, i === index && styles.current].filter(Boolean).join(" ")}
                  onClick={() => setIndex(i)}
                  aria-label={t("Foto {n} / {total}", { n: i + 1, total: images.length })}
                  aria-current={i === index}
                >
                  <img className={styles.thumbImage} src={src} alt="" loading="lazy" width={135} height={90} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className={styles.foot}>
        <p className={styles.footPrice}>{info.price}</p>
        <p className={styles.footName}>{info.name}</p>
        {info.call && (
          <a className={styles.round} href={info.call} aria-label={t("Zəng et")}>
            <Phone size={22} aria-hidden="true" />
          </a>
        )}
      </footer>
    </div>,
    document.body,
  );
}
