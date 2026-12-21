// Banner places, as on Turbo.az: a 118px strip above the whole page on computers, one in a listing's
// sidebar on computers (310px wide), and two in the
// phone catalogue (one under the Premium listings, one under the latest listings). No ad network is
// connected, so each place shows one of the site's own messages. An ad network later replaces the
// contents of <Banner>; the places and this list stay.
import type { LucideIcon } from "lucide-react";
import { Building2, CarFront, Gem } from "lucide-react";

export type BannerPlace = "siteTop" | "listingSide" | "homeTop" | "homeBottom";

export interface BannerText {
  /** Texts are written in Azerbaijani and translated with t() (src/i18n/dictionary.ts). */
  title: string;
  text: string;
  action: string;
  to: string;
  icon: LucideIcon;
  tone: "red" | "blue" | "dark";
}

export const BANNERS: Record<BannerPlace, BannerText> = {
  siteTop: {
    title: "Avtomobilinizi kirayəyə verin",
    text: "Elan yerləşdirmək pulsuzdur, müştəri sizə birbaşa zəng edir.",
    action: "Elan yerləşdir",
    to: "/yeni-elan",
    icon: CarFront,
    tone: "dark",
  },
  listingSide: {
    title: "Avtomobiliniz boş dayanır?",
    text: "Kirayəyə verin: elan pulsuzdur, müştəri sizə birbaşa zəng edir.",
    action: "Elan yerləşdir",
    to: "/yeni-elan",
    icon: CarFront,
    tone: "red",
  },
  homeTop: {
    title: "Elanınızı hamıdan əvvəl göstərin",
    text: "VIP və Premium elanlar ana səhifədə yuxarıda durur.",
    action: "Xidmətlər",
    to: "/xidmetler",
    icon: Gem,
    tone: "blue",
  },
  homeBottom: {
    title: "Rentakar şirkətləri",
    text: "Şirkətlərin bütün avtomobilləri və əlaqə nömrələri bir yerdə.",
    action: "Şirkətlərə bax",
    to: "/sirketler",
    icon: Building2,
    tone: "red",
  },
};
