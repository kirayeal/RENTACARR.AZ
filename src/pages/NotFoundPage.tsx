import { SearchX } from "lucide-react";
import { useT } from "../i18n/i18n";
import { Container } from "../components/layout/Container";
import { ButtonLink } from "../components/ui/Button";
import { Empty } from "../components/ui/Empty";
import styles from "./NotFoundPage.module.css";
import { usePageMeta } from "../lib/meta";

export function NotFoundPage({ what = "page" }: { what?: "page" | "listing" }) {
  const t = useT();
  usePageMeta({ title: what === "listing" ? t("Elan tapılmadı") : t("Səhifə tapılmadı"), noindex: true });
  return (
    <Container className={styles.page}>
      <Empty
        icon={<SearchX size={26} aria-hidden="true" />}
        title={what === "listing" ? t("Elan tapılmadı") : t("Səhifə tapılmadı")}
        text={what === "listing" ? t("Elan silinib, dayandırılıb və ya hələ yoxlanışdadır.") : t("Ünvanı yoxlayın və ya kataloqa qayıdın.")}
        action={<ButtonLink to="/" variant="primary">{t("Bütün elanlar")}</ButtonLink>}
      />
    </Container>
  );
}
