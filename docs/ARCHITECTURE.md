# Memarlıq

Bu sənəd saytın necə qurulduğunu və tez-tez lazım olan dəyişiklikləri harada etməyi izah edir. Hansı faylın nə etdiyi qısaca [NEYI-HARADA.md](NEYI-HARADA.md)-dadır.

## Qatlar

```
brauzer ── src/ (React)  ──fetch──▶  api/*.js (Vercel funksiyası)  ──▶  server/*.js  ──▶  Postgres (Neon; yerlidə PGlite)
               │                              │
               └──────────── shared/*.js ─────┘   (hər iki tərəfin işlətdiyi qaydalar və məlumat)
```

- `shared/` saytın məlumatı və qaydalarıdır: markalar və modellər, şəhərlər, kateqoriyalar, ödənişli xidmətlərin qiymətləri, axtarış süzgəci, qiymətin göstərilməsi, SEO mətnləri. Həm sayt, həm API eyni fayldan oxuyur, ona görə bir dəyər bir yerdə dəyişir.
- `server/` API-nin ümumi hissələridir: baza bağlantısı və sxem (`db.js`), sessiya və cookie (`session.js`), şifrə (`passwords.js`), giriş limiti (`rate-limit.js`), elan yoxlaması (`listing-input.js`), ödəniş (`payments.js`), poçt (`mail.js`).
- `api/` hər fayl bir ünvandır (`/api/listings`, `/api/payments` …). Hər biri `createHandler({ getDb })` qaytarır ki, testlər onu PGlite bazası ilə işlədə bilsin.
- `src/` saytın özüdür. `pages/` bir ünvan bir səhifə, `components/` təkrar işlənən hissələr, `state/` ümumi vəziyyət (sessiya, elanlar, seçilmişlər), `lib/` köməkçilər (router, api, format, meta), `i18n/` tərcümə, `styles/base.css` dizayn dəyişənləri.

## Qaydalar

1. Sabit dəyər kodda yazılmır: məlumat `shared/`-da, rəng və ölçü `src/styles/base.css`-də (`--rc-…`), mətn `t("…")` ilə və tərcüməsi `src/i18n/dictionary.ts`-də, gizli ayar mühit dəyişənində.
2. Hər komponentin görünüşü öz `.module.css` faylındadır və o faylı yalnız həmin komponent idarə edir. Başqa komponentin görünüşünü dəyişmək üçün onun `variant`-ı və ya öz sinfi əlavə olunur, üstündən ikinci qayda yazılmır.
3. Köhnə kodun üstünə yeni kod yığılmır: dəyişəndə köhnə qayda silinir və yenisi öz yerində yazılır. İşlənməyən fayl, sinif, import, dəyişən dərhal silinir (`npx tsc --noEmit --noUnusedLocals`).
4. İcazələr yalnız serverdə yoxlanılır: yazan hər sorğu `assertOrigin` + `requireUser` + girişin yoxlanması + `limitAttempts` keçir. SQL yalnız `sql\`…${dəyər}\`` ilə (parametrli).

## Tez-tez lazım olan dəyişikliklər

| Nə | Harada |
|---|---|
| Şəhər | `shared/catalog.js` → `CITIES` |
| Marka | `shared/catalog.js` → `BRANDS` (və lazımsa `BRAND_ALIASES`, `POPULAR_BRANDS`) |
| Model | `shared/models.js` → `MODELS["Marka"]` |
| Kateqoriya (ban növü) | `shared/catalog.js` → `CATEGORIES`, tərcüməsi `src/i18n/dictionary.ts` |
| Yanacaq, sürətlər qutusu, oturacaq | `shared/catalog.js` → `FUELS`, `TRANSMISSIONS`, `SEAT_STEPS` |
| Ödənişli xidmətin qiyməti, müddəti | `shared/services.js` → `SERVICES`; balans məbləğləri `TOP_UP_AMOUNTS`, `TOP_UP_MIN/MAX` |
| Sayt adı, e-poçt, telefon nümunəsi | `shared/site.js` |
| Mətn və tərcümə | kodda `t("Azərbaycanca mətn")`, sətri `src/i18n/dictionary.ts`-ə `[az, en, ru]` kimi əlavə edin (`tests/i18n.test.js` yoxlayır) |
| Rəng, ölçü, boşluq | `src/styles/base.css` `:root`; komponentdə yalnız `var(--rc-…)` (`tests/css-rules.test.js` yoxlayır) |
| Yeni səhifə | 1) `src/lib/router.tsx` → `matchRoute`-a ünvan; 2) `src/pages/AdSəhifə.tsx` + `AdSəhifə.module.css`; 3) `src/App.tsx` → `Page`-ə `case`; 4) səhifədə `usePageMeta({ title, description })`; 5) açıq səhifədirsə `shared/seo.js` → `PAGES` (sitemap və server tərəfi meta) və `vercel.json`-a rewrite |
| Yeni API | `api/ad.js` (`createHandler` nümunəsi: `api/payments.js`), sorğu `src/lib/api.ts`-ə, test `tests/`-ə, sənəd `docs/API.md`-ə |
| Ödəniş provayderi | `server/payments.js` → `startPayment`. İndi provayder yoxdur və hər cəhd 402 «Ödəniş alınmadı» qaytarır. Provayder qoşulanda yalnız bu fayl və `PAYMENT_PROVIDER` mühit dəyişəni dəyişir; pəncərələr (`src/components/payment/`) eyni qalır |

## Elan formu

`ListingForm` Turbo.az-ın yeni elan forması kimi qurulub: ağ kart (`listing/form/FormCard`), içində çərçivəli bölmələr (`FormBox`), 54px sahələr (`InputBox`, siyahılı sahə `PickBox`), seçim düymələri (`Chips`), rəng dairələri (`Swatches`) və şəkil kartları (`PhotoTiles`). Yeni elanda bölmələr ardıcıl açılır: marka → model → il → qalanı. Marka, model və il siyahısı Turbo.az-dakı kimi sahənin altında açıq durur (`PickBox` `inline`: 3–4 sütun, marka siyahısı öz qutusunda sürüşür, modeldə əvvəlcə 20-si və «Bütün modellər»); kateqoriya və şəhər açılan siyahıdır. Forma səhifəsinin başlığı ağdır (`layout/FormHeader`), digər səhifələrdə qırmızı başlıq və üstdə reklam zolağı (`Banner place="siteTop"`, yalnız kompüterdə) var. Qiymət ya günlük, ya aylıqdır (`period: "day" | "month"`); həftəlik qiymət yoxdur. Aylıq elanın gündəlik payı `shared/price.js` → `dailyShare` ilə hesablanır ki, axtarış və sıralama eyni işləsin.

## Ödənişli xidmətlər (qabıq)

Elan səhifəsinin sağında `PromoRows` (İrəli çək, VIP, Premium), kabinetdə `BalanceTab` (balans və əməliyyatlar), `/xidmetler` səhifəsi. Pəncərələr: `ServiceDialog` (xidmət və müddət seçimi), `TopUpDialog` (balans artırma), ortaq hissələr `PayChoice` (seçim sətirləri), `PayRules` (qaydalar sətri), `PayFailed` (nəticə). Sorğu `POST /api/payments`-ə gedir; cavab hər dəfə «Ödəniş alınmadı» olur, pul çıxılmır, uğursuz cəhd kabinetdə tarixçədə görünür.

## SEO

- Hər səhifə `usePageMeta` (`src/lib/meta.ts`) ilə başlıq, təsvir, canonical, Open Graph və `robots` yazır. Şəxsi səhifələr (`/giris`, `/kabinet`, `/yeni-elan`, `/admin` …) `noindex`-dir (`shared/seo.js` → `isPrivatePath`).
- Botlar JavaScript işlətməsə də düzgün başlıq görsün deyə `vercel.json` elan, şirkət və sabit səhifələri `api/seo.js`-ə yönləndirir: o, `dist/index.html`-in `<!-- page-meta -->` bloku arasına həmin səhifənin teqlərini yazır. Elanda `Car` + `Offer` strukturlaşdırılmış məlumatı (JSON-LD), ana səhifədə `WebSite` olur.
- `/robots.txt` və `/sitemap.xml` də `api/seo.js`-dən gəlir. Saytın ünvanı `SITE_URL` mühit dəyişənindən götürülür (yoxdursa Vercel-in ünvanı).
- Paylaşım şəkli `public/og-default.png` (1200×630); elanda elanın öz şəkli.

## Dizayn və onun yoxlanması

Ölçülər Turbo.az-dan götürülüb (yalnız ölçü və rəng, kod, şəkil, mətn yox). Dəyərlər `scripts/design/spec.js`-dədir; `npm run check:design` hər dəyəri brauzerdə yoxlayır:

```bash
npm run dev -- --local-db --sample      # yerli baza + 6 şəkilli nümunə elan (sample-1)
CHROME_PATH=/yol/chrome npm run check:design
```

Skript 390, 768, 1024, 1536 enində səhifələri açır, lazım olanda düymələri basır (pəncərələr, qalereya), hesablanmış CSS-i ölçülmüş dəyərlə müqayisə edir və «N dəyər yoxlandı: X uyğun, Y uyğun deyil» yazır. Uyğun olmayan varsa çıxış kodu 1-dir; hesabat `design-report.json`-a yazılır. Sahibin istəyi ilə Turbo-dan fərqli qoyulan dəyər `own` sahəsində səbəbi ilə qeyd olunur və ayrıca sayılır.

Yerli serverdə CSS sinifləri fayl adını daşıyır (`Header-module__link__x1y2`), ona görə səhifədəki sinifdən onun CSS faylını tapmaq olur. Build-də adlar qısadır.

## Yoxlama

```bash
npx tsc --noEmit --noUnusedLocals
npm test                 # təhlükəsizlik, icazələr, SEO, tərcümə, CSS qaydaları
npm run build
npm run check:design     # yerli server açıq olmalıdır
```
