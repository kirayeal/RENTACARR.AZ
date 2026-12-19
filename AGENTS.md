# Kodu dəyişənlər üçün qaydalar

- `main` canlı saytdır (Vercel). İş ayrıca budaqda gedir, `main`-ə yalnız sahibin razılığı ilə birləşdirilir.
- Canlı bazaya yerli işdən qoşulmayın: `npm run dev:local` yerli PGlite bazası işlədir.
- Sirr (parol, açar, `DATABASE_URL`) koda və repoya yazılmır.
- Bazanın cədvəlləri v1 ilə uyğun qalmalıdır. Sütun silmək və ya adını dəyişmək olmaz; yeni sütun `ADD COLUMN IF NOT EXISTS` ilə.
- API dəyişəndə `docs/API.md`-ı yeniləyin: mobil tətbiq ona baxır.
- Göndərməzdən əvvəl: `npm run check` (tiplər, testlər, build).
- Üslub qaydaları: `docs/DIZAYN.md`. Kodun xəritəsi: `docs/NEYI-HARADA.md`.
- Server və `shared/` faylları adi JavaScript-dir (`// @ts-check` + JSDoc), sayt TypeScript-dir.
