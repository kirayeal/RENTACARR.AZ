# Nə haradadır

```
api/            Vercel funksiyaları: hər fayl bir ünvan (/api/listings, /api/account …)
server/         API-nin ümumi hissələri: baza, sessiya, şifrə, poçt, giriş limiti, elan yoxlaması
shared/         Həm saytın, həm API-nin işlətdiyi qaydalar: markalar, şəhərlər, filtrlər, telefon, nümunə elanlar
src/
  main.tsx      giriş nöqtəsi: şrift, base.css, <App />
  App.tsx       provayderlər, çərçivə (üst zolaq, başlıq, footer, telefon menyusu) və marşrutlar
  lib/          router (ünvan → səhifə), api (fetch), format (qiymət, tarix), types (API formaları)
  state/        session (kim daxil olub), catalog (elanlar), prefs (seçilmişlər, son baxılanlar, axtarışlar, müqayisə), toast
  i18n/         AZ/EN/RU: kodda mətn azərbaycanca yazılır t("Yeni elan"), tərcümə dictionary.ts-dədir
  content/      məlumat səhifələrinin uzun mətnləri (haqqında, qaydalar, məxfilik)
  styles/       base.css: bütün rəng, şrift, ölçü dəyişənləri (--rc-…) və element qaydaları
  components/   ui (düymə, sahə, dialoq …), layout (başlıq, footer …), listing (kart, qalereya …), search, account
  pages/        hər səhifə bir fayl + öz .module.css faylı
tests/          node --test: təhlükəsizlik və icazələr (PGlite ilə), ümumi qaydalar, tərcümə, CSS qaydaları
scripts/        dev.mjs (yerli server), local-db.mjs (yerli PGlite bazası)
public/         şəkillər, favicon, şrift lisenziyası
```

## Ünvanlar

| Ünvan | Səhifə |
|---|---|
| `/` | axtarış, Premium elanlar, son elanlar (filtrlər ünvanda: `/?brand=BMW&priceMax=150`) |
| `/elan/:id` | elan; `/elan/:id/redakte` redaktə |
| `/yeni-elan` | yeni elan |
| `/giris` | giriş, qeydiyyat, şifrə bərpası |
| `/kabinet/:bölmə` | elanlar, secilmisler, axtarislar, baxilanlar, profil |
| `/admin/:bölmə` | icmal, yoxlanis, elanlar, sahibler (yalnız admin) |
| `/muqayise`, `/sirketler`, `/sirket/:id` | müqayisə, şirkətlər, bir sahibin elanları |
| `/haqqinda`, `/qaydalar`, `/mexfilik` | məlumat səhifələri |

v1 keçidləri (`/?elan=ID`, `/?panel=admin`) avtomatik yeni ünvana keçir.

## Brauzerdə saxlananlar (localStorage)

`rentacarr.favorites.<hesab|guest>`, `rentacarr.recent.<hesab|guest>` (12), `rentacarr.searches.<hesab|guest>` (5), `rentacarr.compare` (3), `rentacarr.language`. Açarlar v1 ilə eynidir.
