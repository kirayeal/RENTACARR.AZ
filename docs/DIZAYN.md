# Dizayn

Görünüş Turbo.az-a uyğun qurulub: ağ üst zolaq, qırmızı başlıq, boz axtarış zolağı, ağ kartlar, sağda əlaqə bloku olan elan səhifəsi, telefonda ayrıca başlıq və alt menyu. Turbo.az-dan kod, şəkil, ikon, loqo, şrift faylı və ya mətn götürülməyib; yalnız ölçü və rənglər brauzerin hesabladığı dəyərlərdən ölçülüb (dekabr 2026). Ad və loqo RENTACARR.AZ-ındır.

Bütün dəyərlər `src/styles/base.css` `:root`-dadır. Bir rəngi orada dəyişmək kifayətdir, komponentlər `var(--rc-…)` ilə oxuyur. Dəyərlərin brauzerdə doğru çıxması `npm run check:design` ilə yoxlanılır ([ARCHITECTURE.md](ARCHITECTURE.md#dizayn-və-onun-yoxlanması)).

## Əsas dəyərlər

| Qrup | Dəyər |
|---|---|
| Qırmızı | `--rc-red #ca1016`, üzərinə gələndə `--rc-red-dark #b80d13` |
| Mətn | başlıq və qiymət `--rc-ink #212c3a`, kompüterdə əsas mətn `--rc-body #333`, telefonda `--rc-body-mobile #353535`, ikinci `--rc-muted #8d94ad` |
| Fon | kompüter səhifəsi və bölmə zolağı `--rc-page #f1f3f7`, telefon bölməsi `--rc-soft #f6f7fa`, axtarış `--rc-search #ebedf3`, ödəniş pəncərəsi `--rc-pay-bg #fbfcff` |
| Xətt | `--rc-line #eaebf2`, sahə çərçivəsi `--rc-line-strong #dfe3e9` |
| Düymələr | yeni elan `--rc-lime #7ed321`, zəng `--rc-green #3db460`, ödəniş və keçid `--rc-blue #4c88f9`, giriş `--rc-session #2289f8` |
| Nişanlar | VIP `--rc-vip #ff3d00`, Premium `--rc-gold #ff9f2b` |
| Şrift | `--rc-font`: cihazda varsa Helvetica Neue / Helvetica / Arial, yoxdursa sayta daxil edilmiş Arimo |
| Ölçülər | 8 (alt menyu) / 11 / 12 / 13 / 14 / 15 / 16 (əsas) / 18 / 22 px; qalınlıq 400, 500, 700 |
| Radius | 7 (kart, düymə, blok), 2 (kabinet menyusu, balans məbləğləri), 14 (sıralama), dairə |
| Hündürlük | üst zolaq 40, qırmızı başlıq 60, telefon başlığı 57.6, sahə 48, bölmə zolağı 60 / 45 (telefon) |
| En | konteyner 970 + 20 px yan; kart 229 (kompüter), 173 (planşet), 2 sütun (telefon) |
| Kəsim nöqtəsi | telefon və planşet ≤ 1023 px, kompüter ≥ 1024 px |

## Öz qərarımız (Turbo.az-dan fərqli)

- Telefonda giriş düyməsinin yazısı 16px-dir (Turbo-da ekran eninin 5%-i, 390px-də 19.5px): sahib yazıların qalın görünməsini istəmədi.

## Qaydalar (testlər yoxlayır: `tests/css-rules.test.js`)

1. Rəng yalnız `var(--rc-…)` ilə. Yeni rəng lazımdırsa, əvvəl `:root`-a əlavə edin.
2. `!important` yoxdur.
3. Hər `.module.css` faylını yalnız bir komponent idarə edir.
4. Düyməyə `className` ötürülmür: `variant` (primary, secondary, ghost, danger, pay, topUp, session) və `size` istifadə olunur.
5. Mətnlər `t("…")` ilə yazılır və `src/i18n/dictionary.ts`-də EN/RU tərcüməsi olur (`tests/i18n.test.js`).
