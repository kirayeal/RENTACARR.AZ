# RENTACARR.AZ

Azərbaycanda avtomobil kirayəsi elanları: rentakar şirkətləri və şəxsi sahiblər elan yerləşdirir, ziyarətçi qiyməti, depoziti və şərtləri müqayisə edib sahiblə birbaşa əlaqə saxlayır.

Versiya 2: sayt sıfırdan yazılıb. Verilənlər bazası və API v1 ilə uyğundur, köhnə hesablar, sessiyalar və elanlar olduğu kimi işləyir.

## Tez başlanğıc

```bash
npm install
npm run dev:local     # http://localhost:3000, yerli test bazası ilə (canlı bazaya toxunmur)
npm run check         # tiplər + testlər + build
npm run check:design  # Turbo.az ölçülərinin brauzerdə yoxlanması (docs/ARCHITECTURE.md)
```

`npm run dev` (bayraqsız) `.env.local`-dakı `DATABASE_URL`-u işlədir. Orada canlı baza ola bilər, ehtiyatlı olun.

Windows-da `START-WINDOWS.cmd` faylını iki dəfə basmaq kifayətdir.

## Sənədlər

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): saytın quruluşu və tez-tez lazım olan dəyişikliklər (şəhər, marka, səhifə, API, ödəniş)
- [docs/NEYI-HARADA.md](docs/NEYI-HARADA.md): hansı fayl nə edir
- [docs/API.md](docs/API.md): API (mobil tətbiq üçün də)
- [docs/DIZAYN.md](docs/DIZAYN.md): rənglər, şrift, ölçülər və üslub qaydaları
- [docs/DEPLOY.md](docs/DEPLOY.md): Vercel-də yayım və mühit dəyişənləri
- [AGENTS.md](AGENTS.md): kodu dəyişən hər kəs (insan və ya süni intellekt) üçün qaydalar

## Texnologiya

React 19 + Vite 6 (TypeScript, CSS Modules), Vercel Node funksiyaları (`api/`), Neon Postgres, şifrələr scrypt ilə, sessiyalar imzalı cookie ilə. Şrift: cihazda varsa Helvetica Neue, yoxdursa sayta daxil edilmiş açıq lisenziyalı Arimo (SIL OFL 1.1, `public/licenses/Arimo-OFL.txt`).
