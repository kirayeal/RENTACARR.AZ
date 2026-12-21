// @ts-check
// Saytın sabit məlumatları bir yerdədir: ad, əlaqə poçtu, telefon nümunəsi.
// Bunları dəyişmək üçün yalnız bu faylı düzəldin; komponentlər buradan oxuyur.

export const SITE_NAME = "RENTACARR.AZ";
export const CONTACT_EMAIL = "info@rentacarr.az";
/** Telefon sahəsinin başlanğıcı və nümunəsi (formalarda və xəta mətnlərində). */
export const PHONE_PREFIX = "+994 ";
export const PHONE_EXAMPLE = "+994 50 123 45 67";
/** Saytın əsas başlığı və təsviri (axtarış sistemləri və paylaşım üçün). */
export const SITE_TITLE = `${SITE_NAME} — Avtomobil kirayəsi`;
export const SITE_DESCRIPTION =
  "Azərbaycanda avtomobil kirayəsi: rentakar şirkətləri və şəxsi sahiblərdən günlük və aylıq kirayə elanları. Qiyməti, depoziti və şərtləri müqayisə edin.";
/** Saytın öz domeni. Serverdə SITE_URL (və ya Vercel-in əsas ünvanı) varsa, o işlənir: shared/seo.js configuredOrigin. */
export const SITE_URL = "https://rentacarr.az";
/** Paylaşımda (WhatsApp, Facebook) görünən ümumi şəkil, 1200×630. */
export const SHARE_IMAGE = "/og-default.png";
