// Up to three cars side by side: price, terms and every property in one table.
import { useEffect } from "react";
import { Scale, X } from "lucide-react";
import { manat, number } from "../lib/format";
import { Link } from "../lib/router";
import type { Listing } from "../lib/types";
import { useCatalog } from "../state/catalog";
import { usePrefs } from "../state/prefs";
import { Container } from "../components/layout/Container";
import { useListingText } from "../components/listing/useListingText";
import { Button, ButtonLink } from "../components/ui/Button";
import { Empty } from "../components/ui/Empty";
import styles from "./ComparePage.module.css";

export function ComparePage() {
  const { t } = useListingText();
  const { find, loading } = useCatalog();
  const prefs = usePrefs();
  const cars = prefs.compare.map(find).filter((item): item is Listing => Boolean(item));

  useEffect(() => {
    document.title = `${t("Müqayisə")} | RENTACARR.AZ`;
  }, [t]);

  const km = (value: number | null) => (value ? `${number(value)} ${t("km")}` : t("Limitsiz"));
  const rows: [string, (car: Listing) => string | number][] = [
    [t("Gündəlik qiymət"), (car) => manat(car.price)],
    [t("Həftəlik"), (car) => (car.weeklyPrice ? manat(car.weeklyPrice) : t("Razılaşma ilə"))],
    [t("Aylıq"), (car) => (car.monthlyPrice ? manat(car.monthlyPrice) : t("Razılaşma ilə"))],
    [t("Depozit"), (car) => (car.deposit ? manat(car.deposit) : t("Depozitsiz"))],
    [t("Buraxılış ili"), (car) => car.year],
    [t("Kateqoriya"), (car) => t(car.type)],
    [t("Sürətlər qutusu"), (car) => t(car.transmission)],
    [t("Yanacaq növü"), (car) => t(car.fuel)],
    [t("Oturacaq sayı"), (car) => car.seats],
    [t("Günlük yürüş limiti"), (car) => km(car.mileage)],
    [t("Minimum yaş"), (car) => car.minAge ?? "—"],
    [t("Şəhər"), (car) => t(car.city)],
    [t("Elan sahibi"), (car) => car.owner],
  ];

  return (
    <div className={styles.page}>
      <Container>
        <div className={styles.head}>
          <h1 className={styles.title}>{t("Müqayisə")}</h1>
          {cars.length > 0 && (
            <Button size="sm" variant="ghost" onClick={prefs.clearCompare}>
              {t("Siyahını təmizlə")}
            </Button>
          )}
        </div>
        {loading ? null : cars.length === 0 ? (
          <Empty
            icon={<Scale size={26} aria-hidden="true" />}
            title={t("Müqayisə siyahısı boşdur")}
            text={t("Elan səhifəsində «Müqayisə» düyməsini basın. Ən çox 3 avtomobil seçmək olar.")}
            action={<ButtonLink to="/" variant="primary">{t("Bütün elanlar")}</ButtonLink>}
          />
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col" className={styles.corner}>
                    <span className={styles.hidden}>{t("Xüsusiyyət")}</span>
                  </th>
                  {cars.map((car) => (
                    <th scope="col" key={car.id} className={styles.car}>
                      <div className={styles.photo}>
                        <img src={car.image} alt="" loading="lazy" />
                        <button type="button" className={styles.remove} aria-label={t("Müqayisədən çıxar")} onClick={() => prefs.toggleCompare(car.id)}>
                          <X size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <Link to={`/elan/${encodeURIComponent(car.id)}`} className={styles.name}>
                        {car.name}, {car.year}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row" className={styles.label}>{label}</th>
                    {cars.map((car) => (
                      <td key={car.id} className={styles.value}>{value(car)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </div>
  );
}
