# Dizayn

Görünüş Turbo.az-ın quruluşuna əsaslanır: açıq üst zolaq, qırmızı başlıq, boz axtarış zolağı, ağ kartlar, sağda əlaqə kartı olan elan səhifəsi. Turbo.az-dan kod, şəkil, ikon, loqo və ya mətn götürülməyib; rəng, ölçü və boşluqlar açıq səhifələrin ekran şəkillərindən ölçülüb. Ad və loqo RENTACARR.AZ-ındır.

## Dəyişənlər (`src/styles/base.css`, `:root`)

| Qrup | Dəyər |
|---|---|
| Əsas qırmızı | `--rc-red #ca0f16`, üzərinə `--rc-red-dark #a80c12` |
| Yeni elan düyməsi | `--rc-lime #7bd424` |
| Mətn | başlıq `--rc-ink #1d2630`, əsas `--rc-text #212c3a`, ikinci `--rc-muted #8d93a5` |
| Fon | səhifə `--rc-page #f6f7fb`, zolaq `--rc-soft #f2f3f7`, axtarış `--rc-soft-2 #ecedf2`, kart `#fff` |
| Xətt | `--rc-line #e2e3e7` |
| Düymələr | zəng `--rc-green #3db460`, mesaj `--rc-blue #4c88fa`, keçid `--rc-link #3c74d8` |
| Şrift | `"Helvetica Neue", Helvetica, "Arimo Variable", Arimo, Arial, sans-serif` |
| Ölçülər | 11 / 12 / 13 / 14 / 15 (əsas) / 16 / 18 / 22 / 26 px; qalınlıq 400, 500, 700 |
| Radius | 4, 7 (sahə, düymə), 12 (kart), 20 (böyük panel) |
| Hündürlük | sahə 48, kiçik 36; üst zolaq 40, başlıq 60; konteyner 970 px |

## Qaydalar (testlər yoxlayır: `tests/css-rules.test.js`)

1. Rəng yalnız `var(--rc-…)` ilə. Yeni rəng lazımdırsa, əvvəl `:root`-a əlavə edin.
2. `!important` yoxdur.
3. Hər `.module.css` faylını yalnız bir komponent idarə edir.
4. Düyməyə `className` ötürülmür: `variant` (primary, secondary, ghost, danger, call, message, whatsapp, dark) və `size` istifadə olunur.
5. Mətnlər `t("…")` ilə yazılır və `src/i18n/dictionary.ts`-də EN/RU tərcüməsi olur (`tests/i18n.test.js`).
