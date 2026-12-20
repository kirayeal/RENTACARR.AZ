# RENTACARR.AZ API

Bütün cavablar JSON-dur. Xəta olanda: `{ "error": "Azərbaycanca izah" }` və uyğun HTTP status (400, 401, 403, 404, 409, 429, 503).
Yazan sorğular (`POST`, `PATCH`, `DELETE`) eyni saytdan gəlməlidir (`Origin` yoxlanılır) və JSON göndərir.
Sessiya `rc_session` cookie-sidir (HttpOnly, imzalı). Mobil tətbiq cookie-ni saxlayıb hər sorğuda göndərməlidir.

## Elan

```ts
interface Listing {
  id: string; ownerId: string; owner: string; phone: string; company: boolean;
  brand: string; model: string; name: string; year: number;
  period: "day" | "month";          // qiymət ya günlük, ya aylıqdır (həftəlik yoxdur)
  price: number;                    // günlük qiymət; aylıq elanda ayın gündəlik payı (axtarış və sıralama üçün)
  monthlyPrice: number | null;      // yalnız aylıq elanda, AZN
  city: string; type: string; fuel: string; transmission: string; seats: number;
  deposit: number | null; mileage: number | null;  // km/gün, null = limitsiz
  minAge: number | null; experience: number | null;
  description: string; terms: string; image: string; images: string[];
  promotion: "standard" | "vip" | "premium"; vip: boolean;
  status: "active" | "paused" | "pending"; paused: boolean;
  createdAt: string | null; demo: boolean;
}
```

## /api/listings

| Sorğu | Nə edir |
|---|---|
| `GET /api/listings` | aktiv elanlar: Premium, sonra VIP, sonra yenilər. `{ configured, total, listings }` |
| `GET /api/listings?brand=BMW&city=Bakı&priceMax=150&sort=priceAsc&limit=20&offset=0` | süzülmüş və sıralanmış. Açarlar: `brand, model, city, category, transmission, fuel, owner (company/person), priceMin, priceMax, yearMin, yearMax, seats, noDeposit=1, sort (promoted, newest, priceAsc, priceDesc, yearDesc)` |
| `GET /api/listings?id=ID` | bir elan. Sahib və admin öz gözləyən/dayandırılmış elanını da görür |
| `POST /api/listings` | yeni elan. Adi hesab: 1 elan, yoxlanışa düşür (`status: "pending"`). Admin: dərhal aktiv |
| `PATCH /api/listings` | `{ id, details?, status?, promotion?, ownerId? }`. Adi hesabın dəyişikliyi yenidən yoxlanışa düşür. `promotion` və `ownerId` yalnız admin |
| `DELETE /api/listings` | `{ id }`, sahib və ya admin |

Elan sahələri (POST və `details`): `brand, model, year, period (day/month), price (günlük) və ya monthlyPrice (aylıq), city, type, fuel, transmission, seats, deposit?, mileage?, minAge?, experience?, description?, terms?, images? (https, ən çox 8)`, admin üçün əlavə `owner, ownerEmail, ownerKind, phone, promotion`.

## Hesab

| Sorğu | Gövdə | Cavab |
|---|---|---|
| `GET /api/account?action=config` | | `{ enabled, recoveryEnabled }` |
| `POST /api/account?action=signup` | `{ email, password, name, phone, kind, company? }` | `{ user }` |
| `POST /api/account?action=login` | `{ email, password }` | `{ user }` və ya `{ verifyRequired: true, email }` (admin e-poçtu təsdiq istəyir) |
| `POST /api/account?action=forgot` | `{ email }` | `{ sent: true }`, hesab varsa 6 rəqəmli kod e-poçta |
| `POST /api/account?action=reset` | `{ email, code, password }` | yeni şifrə, digər cihazlar çıxır |
| `POST /api/account?action=verify` | `{ email, code }` | e-poçt təsdiqi (admin üçün vacib) |
| `GET /api/auth?action=session` | | `{ user: { id, email, name, isAdmin } \| null }` |
| `GET /api/auth?action=config` | | Google girişi parametrləri |
| `POST /api/auth?action=login` | `{ credential }` (Google ID token) | `{ user }` |
| `POST /api/auth?action=logout` | | çıxış |
| `GET /api/profile` / `POST /api/profile` | `{ name, phone, kind }` | elan üçün əlaqə məlumatları |
| `GET /api/workspace` | | `{ owners, cars, pending }` (admin: hamısı) |
| `PATCH /api/owners` | `{ id, owner, phone, ownerKind, ownerEmail? }` | sahib profilini dəyişir |

Telefon `+994XXXXXXXXX` formasında saxlanılır (operatorlar 10, 50, 51, 55, 60, 70, 77, 99). Giriş cəhdləri limitlidir (429).

## Ödəniş

| Sorğu | Gövdə | Cavab |
|---|---|---|
| `POST /api/payments` | `{ kind: "service", serviceId: "bump" \| "vip" \| "premium", option, listingId, method: "card" \| "balance" }` | ödəniş provayderi qoşulmayıb: `402 { error: "Ödəniş alınmadı…", code: "payment_unavailable" }`, pul çıxılmır |
| `POST /api/payments` | `{ kind: "topUp", amount, method: "card" }` | eyni; məbləğ 1–1000 AZN |

Qiymətlər və müddətlər `shared/services.js`-dədir. Daxil olmaq lazımdır; cəhdlər limitlidir (429).

## SEO

| Sorğu | Cavab |
|---|---|
| `GET /robots.txt` | `api/seo.js?file=robots` |
| `GET /sitemap.xml` | sabit səhifələr və aktiv elanlar |
| `GET /api/seo?path=/elan/ID` | `index.html` həmin səhifənin başlığı, təsviri, canonical, Open Graph və JSON-LD teqləri ilə; olmayan səhifə `404` + `noindex` |
