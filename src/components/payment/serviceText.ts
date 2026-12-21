// The words for each paid service, shared by the purchase window, the services page and the listing page.
import type { ServiceId, ServiceOption } from "../../../shared/services.js";
import { useT } from "../../i18n/i18n";

export function useServiceText() {
  const t = useT();
  const names: Record<ServiceId, string> = { bump: t("İrəli çək"), vip: "VIP", premium: "Premium" };
  const titles: Record<ServiceId, string> = { bump: t("Elanı irəli çək"), vip: t("Elanı VIP et"), premium: t("Elanı Premium et") };
  const about: Record<ServiceId, string> = {
    bump: t("Elan axtarışda yenidən ən yuxarı qalxır, sanki indicə yerləşdirilib. Paket bir neçə dəfədirsə, hər 24 saatda bir dəfə qalxır."),
    vip: t("Elan ana səhifədəki VIP bölməsində və axtarışda adi elanlardan yuxarıda göstərilir, kartında almaz nişanı olur."),
    premium: t("Elan ana səhifənin ən yuxarısındakı Premium bölməsində göstərilir, kartında tac nişanı olur. Bütün elanlardan öndə durur."),
  };
  const short: Record<ServiceId, string> = {
    bump: t("Elanı siyahının başına qaldırın"),
    vip: t("Elan VIP bölməsində göstərilsin"),
    premium: t("Elan ana səhifədə ən öndə dursun"),
  };
  return {
    /** One line for the sidebar rows on a listing page. */
    short: (id: ServiceId) => short[id],
    name: (id: ServiceId) => names[id],
    title: (id: ServiceId) => titles[id],
    about: (id: ServiceId) => about[id],
    /** "1 dəfə", "5 gün" */
    term: (option: ServiceOption) => (option.count ? t("{n} dəfə", { n: option.count }) : t("{n} gün", { n: option.days ?? 0 })),
    price: (amount: number) => `${amount} AZN`,
  };
}
