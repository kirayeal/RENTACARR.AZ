# Yayım (Vercel)

Sayt `main` budağından Vercel-ə avtomatik yayımlanır. Hər başqa budaq və PR üçün Vercel ayrıca önizləmə (preview) qurur.

- Build: `npm run build` → `dist/`. Funksiyalar: `api/*.js`. `vercel.json` elan, şirkət və sabit səhifələri, `robots.txt` və `sitemap.xml`-i `api/seo.js`-ə (botlar üçün düzgün başlıq və teqlər), qalan ünvanları `index.html`-ə yönləndirir.
- Node 22 və ya daha yeni.

## Mühit dəyişənləri (Vercel → Settings → Environment Variables)

| Ad | Nə üçün |
|---|---|
| `DATABASE_URL` | Neon Postgres. Cədvəllər v1 ilə eynidir, ilk sorğuda olmayan cədvəl yaradılır |
| `AUTH_SECRET` | ən azı 32 təsadüfi simvol. Dəyişsə hamı çıxış edir |
| `SMTP_USER`, `SMTP_PASSWORD` | Gmail App Password ilə kod göndərmək. Və ya `RESEND_API_KEY` + `MAIL_FROM` |
| `GOOGLE_LOGIN_ENABLED`, `GOOGLE_CLIENT_ID` | Google girişi (istəyə bağlı) |
| `SITE_URL` | saytın açıq ünvanı (məs. `https://rentacarr.az`): sitemap, canonical, paylaşım şəkli. Boşdursa Vercel-in ünvanı |
| `PAYMENT_PROVIDER` | ödəniş provayderi. Boşdursa hər ödəniş «Ödəniş alınmadı» ilə bitir |

Sirr kodda və ya repoda saxlanılmır. Yerli iş üçün `.env.example`-ı `.env.local` kimi köçürün.

## v1-dən v2-yə keçid

Baza miqrasiyası lazım deyil. PR birləşən kimi Vercel yeni versiyanı yayımlayır; geri qaytarmaq üçün Vercel-də əvvəlki deploy-u "Promote" etmək kifayətdir.
