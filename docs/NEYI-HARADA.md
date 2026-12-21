# Nə haradadır

```
api/            Vercel funksiyaları: hər fayl bir ünvan (/api/listings, /api/account …)
server/         API-nin ümumi hissələri: baza, sessiya, şifrə, poçt, giriş limiti, elan yoxlaması
shared/         Həm saytın, həm API-nin işlətdiyi qaydalar: markalar, modellər, şəhərlər, filtrlər, telefon, qiymət, xidmətlər, SEO, nümunə elanlar
src/
  main.tsx      giriş nöqtəsi: şrift, base.css, <App />
  App.tsx       provayderlər, çərçivə (reklam zolağı, üst zolaq, başlıq, footer, telefon menyusu) və marşrutlar;
                elan formasında Turbo.az kimi sadə ağ başlıq (layout/FormHeader)
  lib/          router (ünvan → səhifə), api (fetch), format (qiymət, tarix), meta (başlıq, SEO teqləri), types (API formaları)
  state/        session (kim daxil olub), catalog (elanlar), prefs (seçilmişlər, son baxılanlar, axtarışlar, müqayisə), payments (ödəniş tarixçəsi), toast
  i18n/         AZ/EN/RU: kodda mətn azərbaycanca yazılır t("Yeni elan"), tərcümə dictionary.ts-dədir
  content/      məlumat səhifələrinin uzun mətnləri (haqqında, qaydalar, məxfilik)
  styles/       base.css: bütün rəng, şrift, ölçü dəyişənləri (--rc-…) və element qaydaları
  components/   ui (düymə, sahə, dialoq …), layout (başlıq, footer, alt menyu …), listing (kart, qalereya, forma …), search, account, payment (ödəniş pəncərələri)
  pages/        hər səhifə bir fayl + öz .module.css faylı
tests/          node --test: təhlükəsizlik və icazələr (PGlite ilə), SEO, ümumi qaydalar, tərcümə, CSS qaydaları
scripts/        dev.mjs (yerli server; --local-db, --sample), local-db.mjs (yerli PGlite bazası və nümunə elan),
                check-design.mjs + design/spec.js (Turbo.az ölçülərinin brauzerdə yoxlanması)
public/         şəkillər, favicon, paylaşım şəkli (og-default.png), şrift lisenziyası
```

## Ünvanlar

| Ünvan | Səhifə |
|---|---|
| `/` | axtarış, Premium elanlar, son elanlar (filtrlər ünvanda: `/?brand=BMW&priceMax=150`) |
| `/elan/:id` | elan; `/elan/:id/redakte` redaktə |
| `/yeni-elan` | yeni elan |
| `/giris` | giriş, qeydiyyat, şifrə bərpası |
| `/kabinet/:bölmə` | elanlar, secilmisler, axtarislar, baxilanlar, balans, profil |
| `/admin/:bölmə` | icmal, yoxlanis, elanlar, sahibler (yalnız admin) |
| `/muqayise`, `/sirketler`, `/sirket/:id` | müqayisə, şirkətlər, bir sahibin elanları |
| `/xidmetler` | ödənişli xidmətlər (İrəli çək, VIP, Premium) və qiymətləri |
| `/robots.txt`, `/sitemap.xml` | `api/seo.js` yaradır |
| `/haqqinda`, `/qaydalar`, `/mexfilik` | məlumat səhifələri |

v1 keçidləri (`/?elan=ID`, `/?panel=admin`) avtomatik yeni ünvana keçir.

## Brauzerdə saxlananlar (localStorage)

`rentacarr.favorites.<hesab|guest>`, `rentacarr.recent.<hesab|guest>` (12), `rentacarr.searches.<hesab|guest>` (5), `rentacarr.compare` (3), `rentacarr.language`. Açarlar v1 ilə eynidir.
