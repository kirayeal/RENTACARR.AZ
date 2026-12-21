// Photos of the listing form (Turbo.az "Şəkillər"): a grey "not allowed" note, four tiles a row (the photos,
// grey example tiles while there are fewer than three, and a dashed "add" tile), then the limit line.
// Photos are added by their https address; the add tile opens that box.
import { useState } from "react";
import { Armchair, Camera, Car, CarFront, X } from "lucide-react";
import { useT } from "../../../i18n/i18n";
import { Button } from "../../ui/Button";
import { InputBox } from "./InputBox";
import styles from "./PhotoTiles.module.css";

interface Props {
  images: string[];
  max: number;
  onChange: (images: string[]) => void;
}

export function PhotoTiles({ images, max, onChange }: Props) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const examples = [
    { icon: <CarFront aria-hidden="true" />, label: t("Ön görünüş") },
    { icon: <Car aria-hidden="true" />, label: t("Yan görünüş") },
    { icon: <Armchair aria-hidden="true" />, label: t("Salon") },
  ].slice(images.length);

  const add = () => {
    const address = url.trim();
    if (!/^https:\/\/\S+$/i.test(address)) return setError(t("Foto ünvanı https:// ilə başlamalıdır."));
    if (!images.includes(address)) onChange([...images, address].slice(0, max));
    setUrl("");
    setError("");
    setAdding(false);
  };

  return (
    <div className={styles.photos}>
      <div className={styles.warning}>
        <p className={styles.warningTitle}>{t("Qadağandır!")}</p>
        <p className={styles.warningText}>{t("Skrinşotlar, çərçivəli şəkillər, üzərində nömrə və ya reklam yazısı olan şəkillər.")}</p>
      </div>
      <ul className={styles.tiles}>
        {images.map((src, index) => (
          <li key={src} className={styles.tile}>
            <img className={styles.image} src={src} alt={t("Foto {n}", { n: index + 1 })} loading="lazy" />
            {index === 0 && <span className={styles.cover}>{t("Əsas foto")}</span>}
            <button type="button" className={styles.remove} aria-label={t("Fotonu sil")} onClick={() => onChange(images.filter((x) => x !== src))}>
              <X aria-hidden="true" />
            </button>
          </li>
        ))}
        {examples.map((example) => (
          <li key={example.label} className={`${styles.tile} ${styles.example}`} aria-hidden="true">
            <span className={styles.exampleIcon}>{example.icon}</span>
            <span className={styles.caption}>{example.label}</span>
          </li>
        ))}
        {images.length < max && (
          <li className={styles.slot}>
            <button type="button" className={styles.add} aria-expanded={adding} onClick={() => setAdding((open) => !open)}>
              <Camera className={styles.addIcon} aria-hidden="true" />
              <span>{t("Şəkil əlavə etmək")}</span>
            </button>
          </li>
        )}
      </ul>
      {adding && (
        <div className={styles.addRow}>
          <InputBox
            label={t("Foto ünvanı (https://…)")}
            type="url"
            inputMode="url"
            value={url}
            error={error}
            autoFocus
            onClear={() => setUrl("")}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            after={
              <Button variant="form" onClick={add} disabled={!url.trim()}>
                {t("Əlavə et")}
              </Button>
            }
          />
        </div>
      )}
      <p className={styles.limit}>{t("Ən çox {n} şəkil. İlk şəkil elanın kartında görünür.", { n: max })}</p>
    </div>
  );
}
