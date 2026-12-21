// The photos on a listing page, laid out like Turbo.az: a dark 480px frame (330px edge to edge on phones)
// with arrows, a counter and a zoom button, nine 70 × 50 thumbnails across under it on computers, swipe on touch screens.
// A click on the photo opens the full-screen viewer.
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useT } from "../../i18n/i18n";
import { useSwipe } from "../../lib/useSwipe";
import { GalleryViewer, type ViewerInfo } from "./GalleryViewer";
import styles from "./Gallery.module.css";

/** Thumbnails shown under the photo (Turbo.az shows 9); the last one says "+N şəkil" when there are more photos. */
const THUMBS = 9;

interface Props {
  images: string[];
  name: string;
  /** Name, price and call action shown in the full-screen viewer. */
  info: ViewerInfo;
  /** VIP / Premium marks, shown in a white pill at the bottom left of the photo. */
  marks?: ReactNode;
}

export function Gallery({ images, name, info, marks }: Props) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const many = images.length > 1;
  const go = (step: number) => setIndex((current) => (current + step + images.length) % images.length);
  const swipe = useSwipe(() => go(1), () => go(-1));
  const more = images.length - THUMBS;

  return (
    <div className={styles.gallery}>
      <div
        className={styles.stage}
        {...(many ? swipe : {})}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(1);
          if (event.key === "ArrowLeft") go(-1);
        }}
      >
        <button type="button" className={styles.open} onClick={() => setOpen(true)} aria-label={t("Fotoları tam ekranda aç")}>
          <img className={styles.image} src={images[index]} alt={`${name}, ${t("Foto {n} / {total}", { n: index + 1, total: images.length })}`} width={640} height={480} />
        </button>
        {marks && <div className={styles.flags}>{marks}</div>}
        <button type="button" className={styles.zoom} onClick={() => setOpen(true)} aria-label={t("Fotoları tam ekranda aç")}>
          <Maximize2 size={18} aria-hidden="true" />
        </button>
        {many && (
          <>
            <button type="button" className={[styles.arrow, styles.prev].join(" ")} onClick={() => go(-1)} aria-label={t("Əvvəlki foto")}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className={[styles.arrow, styles.next].join(" ")} onClick={() => go(1)} aria-label={t("Növbəti foto")}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
            <span className={styles.counter} aria-hidden="true">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {many && (
        <ul className={styles.thumbs}>
          {images.slice(0, THUMBS).map((src, i) => {
            const last = i === THUMBS - 1 && more > 0;
            return (
              <li key={src + i}>
                <button
                  type="button"
                  className={[styles.thumb, i === index && styles.current].filter(Boolean).join(" ")}
                  onClick={() => (last ? setOpen(true) : setIndex(i))}
                  aria-label={last ? t("Bütün fotolar ({n})", { n: images.length }) : t("Foto {n} / {total}", { n: i + 1, total: images.length })}
                  aria-current={i === index}
                >
                  <img className={styles.thumbImage} src={src} alt="" loading="lazy" width={70} height={50} />
                  {last && <span className={styles.more}>{t("+{n} şəkil", { n: more })}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {open && <GalleryViewer images={images} name={name} start={index} info={info} onClose={(at) => { setIndex(at); setOpen(false); }} />}
    </div>
  );
}
