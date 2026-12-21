// @ts-check
// The values RENTACARR's pages must have, measured on Turbo.az (sizes, colours, weights only: no code,
// text or pictures were copied). scripts/check-design.mjs opens each page and compares the browser's
// computed styles with these values.
//
// An entry:
//   page     address to open; `auth: true` opens it signed in (local test account)
//   at       widths to check: D = computers (1024, 1536), M = phones and tablets (390, 768), or a list
//   el       element: "File.class" means the class from src/**/File.module.css; several are a descendant chain
//   css      computed style values (px are compared to ±0.6px, colours as #rrggbb)
//   box      size from the element's rectangle in px
//   click    elements to press first, in order, separated by " → " (for dialogs and the photo viewer)
//   own      our own decision instead of Turbo's value, with the reason: counted separately, not as a failure
//   from     what the value is, in plain words (the measurement notes themselves are kept outside the repo)

const D = [1024, 1536];
const M = [390, 768];
const ALL = [390, 768, 1024, 1536];

/** @type {{ page: string, auth?: boolean, at: number[], el: string, css?: Record<string, string>, box?: Record<string, number>, click?: string, own?: string, from: string }[]} */
export const SPEC = [
  // Whole page
  { page: "/", at: D, el: "body", css: { fontSize: "16px", color: "#333333" }, from: "Kompüter: ümumi mətn" },
  { page: "/", at: M, el: "body", css: { fontSize: "16px", color: "#353535" }, from: "Telefon: ümumi mətn" },

  // Header, computers
  { page: "/", at: D, el: "TopBar.bar", box: { height: 40 }, css: { backgroundColor: "#f6f7fa" }, from: "Kompüter: yuxarı açıq boz zolaq 40px" },
  { page: "/", at: D, el: "TopBar.link", css: { fontSize: "15px", color: "#8d94ad" }, from: "Kompüter: ağ zolağın keçidləri" },
  { page: "/", at: D, el: "Header.desktop", box: { height: 60 }, css: { backgroundColor: "#ca1016" }, from: "Kompüter: qırmızı menyu 60px" },
  { page: "/", at: D, el: "Header.link:not([aria-current])", css: { fontSize: "15px", lineHeight: "18px", color: "#ffffff", paddingTop: "21px", paddingBottom: "21px", paddingLeft: "10px", paddingRight: "10px", fontWeight: "400" }, from: "Kompüter: menyu bəndi" },
  { page: "/", at: D, el: "Header.desktop Logo.logo", css: { fontSize: "18px", fontWeight: "700", color: "#ffffff" }, from: "Kompüter: loqo yazısı" },

  // Header, phones
  { page: "/", at: M, el: "Header.mobile", box: { height: 57.6 }, css: { backgroundColor: "#ffffff", borderBottomColor: "#eaebf2", borderBottomWidth: "1px" }, from: "Telefon: ağ başlıq" },
  { page: "/", at: M, el: "Header.mobile Logo.logo", css: { fontSize: "17px", fontWeight: "700", color: "#ca1016" }, from: "Telefon: qırmızı loqo yazısı" },

  // Search, computers
  { page: "/", at: D, el: "HomePage.search", css: { backgroundColor: "#ebedf3" }, from: "Axtarış bloku: fon" },
  { page: "/", at: D, el: "SearchPanel.panel", css: { paddingTop: "30px", paddingBottom: "21px" }, from: "Axtarış bloku: yuxarı 30px, aşağı 21px (Turbo.az ekran şəkli)" },
  { page: "/", at: D, el: "SearchPanel.submit", box: { height: 48 }, css: { backgroundColor: "#ca1016", color: "#ffffff", fontSize: "15px", borderTopLeftRadius: "7px", paddingLeft: "40px" }, from: "Axtarış: «Elanları göstər»" },
  { page: "/", at: D, el: "SearchPanel.reset", css: { color: "#8d94ad", fontSize: "15px", paddingTop: "15px", paddingLeft: "10px", borderTopLeftRadius: "7px" }, from: "Axtarış: «Sıfırla»" },
  { page: "/", at: D, el: "SearchPanel.tools", css: { columnGap: "15px" }, from: "Axtarış: «Sıfırla» ilə düymə arası 15px" },
  { page: "/", at: D, el: "SearchPanel.panel Combobox.input", box: { height: 48 }, from: "Axtarış: sahə 48px" },
  { page: "/", at: D, el: "SearchPanel.panel Field.segmentInput:not(:checked) + Field.segmentText", css: { fontSize: "15px", color: "#8d94ad" }, from: "Axtarış: seçim düymələri" },
  { page: "/", at: D, el: "SearchPanel.panel Field.segments", css: { backgroundColor: "#ffffff", borderTopColor: "#dfe3e9" }, from: "Axtarış: seçim düymələrinin ağ qutusu" },

  // Section title
  { page: "/", at: D, el: "HomePage.band", css: { backgroundColor: "#f1f3f7" }, from: "Kompüter: bölmə başlığının fonu" },
  { page: "/", at: D, el: "SectionHeader.head", box: { height: 58 }, from: "Kompüter: bölmə başlığı 58px" },
  { page: "/", at: D, el: "SectionHeader.title", css: { fontSize: "16px", color: "#212c3a", fontWeight: "700" }, from: "Kompüter: bölmə başlığı yazısı (qalın)" },
  { page: "/", at: M, el: "HomePage.band", css: { backgroundColor: "#f6f7fa", marginTop: "15px", marginBottom: "15px" }, from: "Telefon: bölmə başlığının fonu" },
  { page: "/", at: M, el: "SectionHeader.head", box: { height: 45 }, from: "Telefon: bölmə başlığı 45px" },
  { page: "/", at: M, el: "SectionHeader.title", css: { fontSize: "15px", color: "#212c3a" }, from: "Telefon: bölmə başlığı yazısı" },

  // Listing card, computers
  { page: "/", at: [1024], el: "ListingCard.card", box: { width: 226.5 }, css: { backgroundColor: "#ffffff", borderTopLeftRadius: "7px", boxShadow: "rgba(44, 39, 56, 0.04) 0px 17px 34px 0px, rgba(44, 39, 56, 0.02) 0px 8px 17px 0px" }, from: "Kompüter (960px sütun): elan kartı" },
  { page: "/", at: [1536], el: "ListingCard.card", box: { width: 229 }, css: { backgroundColor: "#ffffff", borderTopLeftRadius: "7px", boxShadow: "rgba(44, 39, 56, 0.04) 0px 17px 34px 0px, rgba(44, 39, 56, 0.02) 0px 8px 17px 0px" }, from: "Böyük ekran (970px sütun): elan kartı" },
  { page: "/", at: [1024], el: "ListingCard.photo", box: { height: 168.88 }, from: "Kompüter: kart şəkli" },
  { page: "/", at: [1536], el: "ListingCard.photo", box: { height: 170.75 }, from: "Kompüter: kart şəkli" },
  { page: "/", at: D, el: "ListingCard.body", css: { paddingLeft: "10px", paddingTop: "10px" }, from: "Kompüter: kartın alt hissəsi" },
  { page: "/", at: D, el: "ListingCard.price", css: { fontSize: "18px", lineHeight: "17px", fontWeight: "700", color: "#212c3a" }, from: "Kompüter: kartda qiymət" },
  { page: "/", at: D, el: "ListingCard.title", css: { fontSize: "16px", lineHeight: "19px", fontWeight: "500", color: "#212c3a" }, from: "Kompüter: kartda ad" },
  { page: "/", at: D, el: "ListingCard.specs", css: { fontSize: "15px", lineHeight: "23px", color: "#212c3a" }, from: "Kompüter: kartda göstəricilər" },
  { page: "/", at: D, el: "ListingCard.place", css: { fontSize: "14px", lineHeight: "17px", color: "#8d94ad" }, from: "Kompüter: kartda tarix və şəhər" },

  // Listing card, phones and tablets
  { page: "/", at: [390], el: "ListingCard.card", box: { width: 168.1 }, css: { borderTopLeftRadius: "7px" }, from: "Telefon 390: kart 168.1px enində (ölçülüb)" },
  { page: "/", at: [768], el: "ListingCard.card", box: { width: 173 }, from: "Planşet: kart 173px" },
  { page: "/", at: M, el: "ListingCard.price", css: { fontSize: "18px", lineHeight: "17px", fontWeight: "700", color: "#212c3a" }, from: "Telefon: kartda qiymət" },
  { page: "/", at: M, el: "ListingCard.title", css: { fontSize: "14px", lineHeight: "17px", fontWeight: "500", color: "#212c3a" }, from: "Telefon: kartda ad" },
  { page: "/", at: M, el: "ListingCard.specs", css: { fontSize: "14px", lineHeight: "23px", color: "#212c3a" }, from: "Telefon: kartda göstəricilər" },
  { page: "/", at: M, el: "ListingCard.place", css: { fontSize: "12px", color: "#8d94ad" }, from: "Telefon: kartda tarix və şəhər" },

  // Sort
  { page: "/", at: D, el: "SortSelect.select", box: { height: 35 }, css: { borderTopLeftRadius: "14px", borderTopColor: "#e0dfdf", fontSize: "15px", color: "#212c3a" }, from: "Sıralama" },
  { page: "/", at: D, el: "SortSelect.select", css: { paddingLeft: "10px" }, from: "Sıralama: yazı qutunun kənarından 11px içəridə" },
  { page: "/", at: D, el: "SortSelect.arrow", box: { width: 16, height: 9 }, css: { color: "#196ed1", right: "11px" }, from: "Sıralama: göy ox 16 × 9, sağdan 11px" },
  { page: "/", at: D, el: "HomePage.bar", box: { height: 35 }, css: { marginTop: "15px" }, from: "Siyahı başlığının altında say və sıralama sətri" },
  { page: "/", at: D, el: "HomePage.total", css: { fontSize: "17px", color: "#000000" }, from: "«N elan» sayı" },
  { page: "/?brand=BMW", at: D, el: "HomePage.foundTitle", css: { fontSize: "18px", fontWeight: "700", lineHeight: "22px", color: "#212c3a" }, from: "Axtarışdan sonra boz blokda başlıq" },
  { page: "/?brand=BMW", at: D, el: "HomePage.foundCount", css: { fontSize: "15px", color: "#8d94ad" }, from: "Axtarışdan sonra boz blokda elan sayı" },
  { page: "/?brand=BMW", at: D, el: "HomePage.found", css: { paddingBottom: "20px" }, from: "Axtarış blokunun alt boşluğu başlıqla" },

  // Footer
  { page: "/", at: D, el: "Footer.footer", css: { backgroundColor: "#f1f3f7", borderTopColor: "#eaebf2", borderTopWidth: "2px" }, from: "Kompüter: alt hissə" },
  { page: "/", at: D, el: "Footer.barInner", box: { height: 60 }, from: "Kompüter: əlaqə zolağı 60px" },
  { page: "/", at: D, el: "Footer.barLink", css: { fontSize: "15px", color: "#212c3a" }, from: "Kompüter: «Reklam yerləşdirin» və e-poçt" },
  { page: "/", at: D, el: "Footer.brand", css: { fontSize: "13px", color: "#8d94ad" }, from: "Kompüter: markalar, 7 sütun" },
  { page: "/", at: D, el: "Footer.rowLink", css: { fontSize: "13px", color: "#212c3a" }, from: "Kompüter: alt keçidlər" },
  { page: "/", at: D, el: "Footer.strip", css: { backgroundColor: "#ca1016", color: "#ffffff", fontSize: "13px" }, from: "Kompüter: qırmızı zolaq" },
  { page: "/", at: M, el: "Footer.footer", css: { backgroundColor: "#f6f7fa", borderTopColor: "#eceff6" }, from: "Telefon: alt hissə" },
  { page: "/", at: M, el: "Footer.link", css: { fontSize: "14px", color: "#212c3a" }, from: "Telefon: alt hissə keçidləri" },
  { page: "/", at: M, el: "Footer.title", css: { fontSize: "14px", color: "#212c3a" }, from: "Telefon: alt hissə başlıqları" },

  // Bottom tab bar, phones
  { page: "/", at: M, el: "TabBar.bar", css: { backgroundColor: "#ffffff", borderTopColor: "#f1f3f7", borderTopWidth: "1px" }, from: "Telefon: aşağı menyu" },
  { page: "/", at: M, el: "TabBar.item:not([aria-current]) TabBar.label", css: { fontSize: "8px", textTransform: "uppercase", letterSpacing: "0.44px", color: "#8d94ad" }, from: "Telefon: aşağı menyu yazısı" },
  { page: "/", at: M, el: "TabBar.accent", box: { width: 45, height: 45 }, css: { backgroundColor: "#ca1016", borderTopLeftRadius: "50%" }, from: "Telefon: ortada dairəvi «+» 45px" },
  { page: "/", at: M, el: "TabBar.item:not([aria-current]) TabBar.icon", box: { width: 26, height: 20 }, from: "Telefon: aşağı menyu ikonu 26×20" },
  { page: "/", at: M, el: "TabBar.active", css: { color: "#ca1016" }, from: "Telefon: aşağı menyu, seçilmiş" },

  // Listing page, computers
  { page: "/elan/sample-1", at: D, el: "Gallery.stage", box: { height: 475 }, css: { borderTopLeftRadius: "7px" }, from: "Elan: böyük şəkil 475px" },
  { page: "/elan/sample-1", at: D, el: "Gallery.thumb", box: { height: 50 }, from: "Elan: kiçik şəkillər 50px, sırada 9 ədəd" },
  { page: "/elan/sample-1", at: D, el: "Gallery.counter", css: { fontSize: "12px", color: "#ffffff", backgroundColor: "rgba(0, 0, 0, 0.4)" }, from: "Elan: şəkil sayğacı" },
  { page: "/elan/sample-1", at: D, el: "ListingPage.side", box: { width: 307 }, from: "Elan: sağ sütun 307px" },
  { page: "/elan/sample-1", at: D, el: "ContactCard.price", css: { fontSize: "22px", lineHeight: "27px", fontWeight: "700", color: "#212c3a" }, from: "Elan: qiymət" },
  { page: "/elan/sample-1", at: D, el: "ListingPage.title", css: { fontSize: "24px", lineHeight: "29px", fontWeight: "700", color: "#212c3a" }, from: "Elan: başlıq (canlı Turbo, 1440)" },
  { page: "/elan/sample-1", at: D, el: "ListingPage.crumb", css: { fontSize: "16px", color: "#212c3a", textDecorationLine: "underline" }, from: "Elan: yol göstəricisi (canlı Turbo)" },
  { page: "/elan/sample-1", at: D, el: "ListingPage.action", css: { fontSize: "15px", color: "#212c3a" }, from: "Elan: «Seçilmişlərdə saxla», «Şikayət et»" },
  { page: "/elan/sample-1", at: D, el: "ListingPage.meta", css: { fontSize: "15px", lineHeight: "18px", marginTop: "21px", paddingBottom: "20px" }, from: "Elan: nömrə sətri" },
  { page: "/elan/sample-1", at: D, el: "ListingPage.block", css: { paddingTop: "30px", borderTopColor: "#eaebf2" }, from: "Elan: xətlə ayrılan bloklar" },
  { page: "/elan/sample-1", at: D, el: "ContactCard.show", box: { height: 72 }, css: { backgroundColor: "#3db460", borderTopLeftRadius: "7px" }, from: "Elan: yaşıl «Nömrəni göstər» 72px" },
  { page: "/elan/sample-1", at: D, el: "ContactCard.write", box: { height: 50 }, css: { backgroundColor: "#4c88f9", fontSize: "15px", color: "#ffffff" }, from: "Elan: göy yazmaq düyməsi 50px" },
  { page: "/elan/sample-1", at: D, el: "SpecTable.label", css: { fontSize: "15px", lineHeight: "18px", color: "#8d94ad" }, from: "Elan: göstərici adı" },
  { page: "/elan/sample-1", at: D, el: "SpecTable.value", css: { fontSize: "15px", lineHeight: "18px", color: "#212c3a" }, from: "Elan: göstərici dəyəri" },
  { page: "/elan/sample-1", at: D, el: "ContactCard.card", css: { backgroundColor: "#f6f7fa", borderTopLeftRadius: "7px", paddingLeft: "20px" }, from: "Elan: sağ blok" },
  { page: "/elan/sample-1", at: D, el: "ContactCard.avatar", box: { width: 51, height: 51 }, from: "Elan: sahibin şəkli 51px" },
  { page: "/elan/sample-1", at: D, el: "ContactCard.name", css: { fontSize: "16px", lineHeight: "19px", color: "#212c3a" }, from: "Elan: sahibin adı" },
  { page: "/elan/sample-1", at: D, el: "PromoRows.row", box: { width: 99, height: 56 }, css: { backgroundColor: "#f6f7fa", borderTopColor: "#eaebf2", borderTopLeftRadius: "7px", paddingLeft: "10px", paddingTop: "10px" }, from: "Elan: ödənişli xidmət sətri" },
  { page: "/elan/sample-1", at: D, el: "PromoRows.name", css: { fontSize: "13px", lineHeight: "16px", fontWeight: "700", color: "#212c3a" }, from: "Elan: xidmət plitəsinin adı" },
  { page: "/elan/sample-1", at: D, el: "PromoRows.from", css: { fontSize: "11px", lineHeight: "13px", color: "#4c88f9" }, from: "Elan: plitədə qiymət" },
  { page: "/elan/sample-1", at: M, el: "PromoRows.title", css: { fontSize: "15px", lineHeight: "18px", fontWeight: "700", color: "#212c3a" }, from: "Telefon: xidmət adı" },
  { page: "/elan/sample-1", at: M, el: "PromoRows.tag", css: { fontSize: "11px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.55px", color: "#ffffff" }, from: "Elan: VIP/Premium künc nişanı" },
  { page: "/elan/sample-1", at: M, el: "PromoRows.tag:is(PromoRows.vip)", css: { backgroundColor: "#ff3d00" }, from: "Elan: VIP rəngi" },
  { page: "/elan/sample-1", at: M, el: "PromoRows.tag:is(PromoRows.premium)", css: { backgroundColor: "#ff9f2b" }, from: "Elan: Premium rəngi" },

  // Listing page, phones
  { page: "/elan/sample-1", at: M, el: "Gallery.stage", box: { height: 330 }, from: "Telefon: elan şəkli 330px" },
  { page: "/elan/sample-1", at: M, el: "ContactCard.price", css: { fontSize: "24px", lineHeight: "29px", fontWeight: "500", color: "#212c3a" }, from: "Telefon: elan qiyməti" },
  { page: "/elan/sample-1", at: M, el: "ContactCard.name", css: { fontSize: "15px", lineHeight: "18px" }, from: "Telefon: sahibin adı" },

  // Photo viewer
  { page: "/elan/sample-1", at: D, click: "Gallery.open", el: "GalleryViewer.viewer", css: { backgroundColor: "#000000" }, from: "Kompüter: tam ekran şəkil" },
  { page: "/elan/sample-1", at: D, click: "Gallery.open", el: "GalleryViewer.bar", box: { height: 60 }, css: { fontSize: "16px", fontWeight: "500", color: "#ffffff" }, from: "Kompüter: tam ekranın yuxarı zolağı" },
  { page: "/elan/sample-1", at: M, click: "Gallery.open", el: "GalleryViewer.viewer", css: { backgroundColor: "#121212" }, from: "Telefon: tam ekran şəkil" },

  // Sign in
  { page: "/giris", at: D, el: "AuthPage.card", box: { width: 405 }, css: { borderTopColor: "#eaebf2", borderTopLeftRadius: "3px", backgroundColor: "#ffffff" }, from: "Giriş qutusu" },
  { page: "/giris", at: D, el: "AuthPage.card", css: { paddingTop: "40px", paddingLeft: "40px" }, from: "Giriş qutusu: 40px boşluq" },
  { page: "/giris", at: D, el: "AuthPage.choices", css: { rowGap: "15px" }, from: "Giriş: iki düymə arası 15px" },
  { page: "/giris", at: D, el: "Button.auth", css: { fontSize: "15px", fontWeight: "700", color: "#ffffff", backgroundColor: "#4c88f9", borderTopLeftRadius: "3px" }, box: { width: 323, height: 60 }, from: "Giriş pəncərəsi: birinci düymə" },
  { page: "/giris", at: D, el: "Button.authAlt", css: { fontSize: "15px", fontWeight: "700", color: "#1877f2", borderTopColor: "#1877f2" }, box: { width: 323, height: 60 }, from: "Giriş pəncərəsi: ikinci düymə" },
  { page: "/giris", at: D, el: "AuthPage.close", css: { top: "60px", right: "50px", borderTopColor: "#b7bdd2" }, box: { width: 35, height: 35 }, from: "Giriş pəncərəsi: bağla dairəsi" },
  { page: "/giris", at: D, el: "AuthPage.terms", css: { fontSize: "14px", color: "#a6abb4" }, from: "Giriş pəncərəsi: şərtlər sətri" },
  { page: "/giris", at: D, el: "AuthPage.promo", css: { fontSize: "16px", color: "#a6abb4" }, from: "Giriş pəncərəsi: loqonun altındakı sətir" },
  { page: "/giris?mode=signup", at: D, el: "Button.session", css: { fontSize: "16px", fontWeight: "700", color: "#ffffff", backgroundColor: "#2289f8", borderTopLeftRadius: "2px" }, box: { height: 38 }, from: "Giriş düyməsi" },
  { page: "/giris?mode=signup", at: [390], el: "Button.session", css: { fontSize: "19.5px" }, own: "Telefonda 16px saxlanıb: sahib «yazılar çox qalındır» dedi, 5vw (19.5px) qalın görünür", from: "Telefon: giriş düyməsi 5vw" },
  { page: "/giris?mode=signup", at: [390], el: "Button.session", box: { height: 46.3 }, from: "Telefon: giriş düyməsi 11.875vw" },

  // New listing form
  { page: "/yeni-elan", auth: true, at: D, el: "FormCard.card", box: { width: 720 }, css: { paddingTop: "60px", paddingLeft: "60px", borderTopLeftRadius: "20px", backgroundColor: "#ffffff" }, from: "Elan forması: ağ kart 720px, 60px boşluq, radius 20" },
  { page: "/yeni-elan", auth: true, at: D, el: "FormCard.page", css: { backgroundColor: "#f6f7fa", paddingTop: "40px" }, from: "Elan forması: boz fon, kart 40px aşağıda" },
  { page: "/yeni-elan", auth: true, at: D, el: "FormCard.title", css: { fontSize: "24px", lineHeight: "29px", fontWeight: "700", color: "#212c3a" }, from: "Elan forması: başlıq 24px" },
  { page: "/yeni-elan", auth: true, at: D, el: "ListingForm.reset", css: { fontSize: "18px", color: "#b1b8c6" }, from: "Elan forması: «Sıfırla» 18px, form boşkən boz" },
  { page: "/yeni-elan", auth: true, at: D, el: "FormBox.box", box: { width: 600 }, css: { paddingTop: "40px", paddingLeft: "40px", borderTopColor: "#eaebf2", borderTopLeftRadius: "20px" }, from: "Elan forması: çərçivəli bölmə 600px, 40px boşluq, radius 20" },
  { page: "/yeni-elan", auth: true, at: ALL, el: "InputBox.input", box: { height: 54 }, css: { fontSize: "16px", paddingTop: "24px", paddingLeft: "15px", borderTopColor: "#eaebf2", borderTopLeftRadius: "12px" }, from: "Elan forması: sahə 54px, yazı 16px, radius 12" },
  { page: "/yeni-elan", auth: true, at: ALL, el: "InputBox.label", css: { fontSize: "16px", color: "#8d94ad" }, from: "Elan forması: boş sahənin adı 16px boz" },
  { page: "/yeni-elan", auth: true, at: [390], el: "FormCard.card", css: { paddingLeft: "15px", paddingRight: "15px", borderTopLeftRadius: "0px" }, own: "Turbo telefonda formanı ayrıca sayt kimi açır; bizdə eyni forma kənarlardan 15px boşluqla bütün ekrana yayılır", from: "Telefon: elan forması bütün enə" },

  // Cabinet, computers
  { page: "/kabinet/elanlar", auth: true, at: D, el: "SideNav.bar SideNav.list", css: { backgroundColor: "#ffffff", borderTopLeftRadius: "2px", borderTopColor: "#e1ecf9", boxShadow: "rgba(0, 0, 0, 0.03) 0px 2px 9px 0px" }, from: "Kabinet menyusu" },
  { page: "/kabinet/elanlar", auth: true, at: D, el: "SideNav.item", css: { fontSize: "16px", fontWeight: "500", color: "#868686", paddingTop: "13px", paddingLeft: "48px", paddingRight: "20px" }, from: "Kabinet menyusu bəndi" },
  { page: "/kabinet/elanlar", auth: true, at: D, el: "SideNav.itemActive", css: { color: "#ca1016" }, from: "Kabinet menyusu: seçilmiş" },
  { page: "/kabinet/elanlar", auth: true, at: D, el: "SideNav.icon", box: { width: 20, height: 20 }, from: "Kabinet menyusu ikonu 20px" },

  // Cabinet, phones
  { page: "/kabinet/elanlar", auth: true, at: M, el: "SideNav.item", box: { width: 90 }, css: { fontSize: "12px", color: "#212c3a" }, from: "Telefon: kabinet ikon menyusu" },
  { page: "/kabinet/elanlar", auth: true, at: M, el: "SideNav.item SideNav.icon", box: { width: 50, height: 50 }, css: { backgroundColor: "#ffffff" }, from: "Telefon: kabinet ikonu dairəsi" },
  { page: "/kabinet/elanlar", auth: true, at: M, el: "CabinetPage.head", css: { backgroundColor: "#f6f7fa" }, from: "Telefon: kabinet başlığı" },
  { page: "/kabinet/elanlar", auth: true, at: M, el: "CabinetPage.avatar", box: { width: 40, height: 40 }, from: "Telefon: kabinet şəkli 40px" },

  // Balance
  { page: "/kabinet/balans", auth: true, at: D, el: "BalanceTab.tile", box: { width: 230, height: 176 }, css: { paddingLeft: "15px", borderTopLeftRadius: "7px", borderTopColor: "#eaebf2", backgroundColor: "#ffffff" }, from: "Balans kartı 230×176" },
  { page: "/kabinet/balans", auth: true, at: D, el: "BalanceTab.label", css: { fontSize: "16px", fontWeight: "500", color: "#212c3a" }, from: "Balans kartının adı" },
  { page: "/kabinet/balans", auth: true, at: D, el: "BalanceTab.value", css: { fontSize: "24px", fontWeight: "700", color: "#212c3a" }, from: "Balans məbləği" },
  { page: "/kabinet/balans", auth: true, at: D, el: "BalanceTab.topUp button", css: { paddingLeft: "36px", paddingTop: "16px", borderTopLeftRadius: "7px", backgroundColor: "#4c88f9", fontSize: "15px", color: "#ffffff" }, from: "«Balansı artır» düyməsi" },
  { page: "/kabinet/balans", auth: true, at: D, el: "BalanceTab.topUp", css: { marginTop: "21px" }, from: "«Balansı artır» düyməsinin yeri" },
  { page: "/kabinet/balans", auth: true, at: D, el: "BalanceTab.hint", css: { fontSize: "12px", color: "#8d94ad", marginTop: "10px" }, from: "Balans kartının izahı" },
  { page: "/kabinet/balans", auth: true, at: M, el: "BalanceTab.tile", css: { backgroundColor: "#f6f7fa", paddingLeft: "15px", borderTopLeftRadius: "7px" }, from: "Telefon: balans kartı" },
  { page: "/kabinet/balans", auth: true, at: M, el: "BalanceTab.tiles", css: { rowGap: "15px" }, from: "Telefon: kartlar arası 15px" },
  { page: "/kabinet/balans", auth: true, at: M, el: "BalanceTab.label", css: { fontSize: "15px", fontWeight: "400" }, from: "Telefon: balans kartının adı" },
  { page: "/kabinet/balans", auth: true, at: M, el: "BalanceTab.value", css: { fontSize: "18px", fontWeight: "500", marginTop: "15px" }, from: "Telefon: balans məbləği" },
  { page: "/kabinet/balans", auth: true, at: M, el: "BalanceTab.hint", css: { fontSize: "12px", color: "#8d94ad", marginTop: "5px" }, from: "Telefon: balans izahı" },
  { page: "/kabinet/balans", auth: true, at: M, el: "BalanceTab.topUp", css: { marginTop: "15px" }, from: "Telefon: «Balansı artır» yeri" },
  { page: "/kabinet/balans", auth: true, at: M, el: "BalanceTab.topUp button", css: { borderTopLeftRadius: "7px", fontSize: "15px", paddingTop: "16px" }, from: "Telefon: «Balansı artır»" },

  // Top-up dialog
  { page: "/kabinet/balans", auth: true, at: ALL, click: "BalanceTab.topUp", el: "TopUpDialog.chipInput:not(:checked) + TopUpDialog.chipText", css: { borderTopLeftRadius: "2px", borderTopColor: "#eceff1", paddingTop: "12px", paddingLeft: "10px", fontSize: "16px", color: "#4a4a4a", backgroundColor: "#ffffff" }, from: "Balans artırma: məbləğ düymələri" },
  { page: "/kabinet/balans", auth: true, at: D, click: "BalanceTab.topUp", el: "TopUpDialog.chips", css: { columnGap: "8px" }, from: "Balans artırma: düymələr arası 8px" },
  { page: "/kabinet/balans", auth: true, at: D, click: "BalanceTab.topUp", el: "Dialog.title", css: { fontSize: "18px", color: "#4a4a4a" }, own: "Bütün ödəniş pəncərələrinin başlığı eynidir (16px, #212c3a, xidmət pəncərəsindəki kimi)", from: "Balans artırma: başlıq" },
  { page: "/kabinet/balans", auth: true, at: D, click: "BalanceTab.topUp", el: "Button.pay", css: { borderTopLeftRadius: "2px", backgroundColor: "#2289f8" }, own: "Bütün ödəniş pəncərələrində bir «Ödə» düyməsi (radius 7, #4c88f9, xidmət pəncərəsindəki kimi)", from: "Balans artırma: «Ödə» düyməsi" },
  { page: "/kabinet/balans", auth: true, at: ALL, click: "BalanceTab.topUp", el: "TopUpDialog.ownField", box: { width: 155 }, css: { borderTopLeftRadius: "2px", borderTopColor: "#eceff1" }, from: "Balans artırma: öz məbləğ qutusu 155px" },
  { page: "/kabinet/balans", auth: true, at: D, click: "BalanceTab.topUp", el: "TopUpDialog.chipInput:checked + TopUpDialog.chipText", css: { borderTopColor: "#4886ff", color: "#4886ff", backgroundColor: "#eff5ff" }, from: "Balans artırma: seçilmiş məbləğ" },
  { page: "/kabinet/balans", auth: true, at: ALL, click: "BalanceTab.topUp", el: "PayChoice.row", css: { fontSize: "15px", color: "#212c3a" }, from: "Ödəniş üsulu sətri" },
  { page: "/kabinet/balans", auth: true, at: ALL, click: "BalanceTab.topUp", el: "PayRules.rules", css: { fontSize: "13px", color: "#b9bfc8" }, from: "Ödəniş qaydaları yazısı" },
  { page: "/kabinet/balans", auth: true, at: D, click: "BalanceTab.topUp", el: "Button.pay", box: { height: 50 }, css: { backgroundColor: "#4c88f9", borderTopLeftRadius: "7px", fontSize: "16px", fontWeight: "500", color: "#ffffff" }, from: "«Ödə» düyməsi" },
  { page: "/kabinet/balans", auth: true, at: M, click: "BalanceTab.topUp", el: "Button.pay", box: { height: 50 }, css: { backgroundColor: "#4c88f9", borderTopLeftRadius: "7px", fontSize: "15px", fontWeight: "500", color: "#ffffff" }, from: "Telefon: «Ödə» düyməsi 15px" },

  // Paid-service window (VIP), opened from a listing's sidebar
  { page: "/elan/sample-1", auth: true, at: D, click: "PromoRows.row:nth-child(2)", el: "Dialog.payment", css: { backgroundColor: "#fbfcff" }, from: "Xidmət pəncərəsi: fon" },
  { page: "/elan/sample-1", auth: true, at: D, click: "PromoRows.row:nth-child(2)", el: "Dialog.title", css: { fontSize: "16px", fontWeight: "500", color: "#212c3a", paddingTop: "25px", paddingBottom: "25px", lineHeight: "19px" }, from: "Xidmət pəncərəsi: başlıq" },
  { page: "/elan/sample-1", auth: true, at: D, click: "PromoRows.row:nth-child(2)", el: "Dialog.head", css: { paddingLeft: "30px", backgroundColor: "#ffffff" }, from: "Xidmət pəncərəsi: başlıq zolağı" },
  { page: "/elan/sample-1", auth: true, at: [390, 768], click: "PromoRows.row:nth-child(2)", el: "Dialog.payment", css: { borderTopLeftRadius: "0px" }, from: "Telefon: xidmət pəncərəsi bütün ekranı tutur" },
  { page: "/elan/sample-1", auth: true, at: ALL, click: "PromoRows.row:nth-child(2)", el: "ServiceDialog.photo", box: { width: 70, height: 70 }, css: { borderTopLeftRadius: "7px" }, from: "Xidmət pəncərəsi: elanın şəkli 70×70" },
  { page: "/elan/sample-1", auth: true, at: ALL, click: "PromoRows.row:nth-child(2)", el: "ServiceDialog.name", css: { fontSize: "14px", lineHeight: "17px", color: "#8d94ad", maxWidth: "265px" }, from: "Xidmət pəncərəsi: elanın adı" },
  { page: "/elan/sample-1", auth: true, at: ALL, click: "PromoRows.row:nth-child(2)", el: "ServiceDialog.bonus", css: { backgroundColor: "#f6f7fa", borderTopLeftRadius: "7px", paddingTop: "10px", paddingLeft: "15px" }, from: "Xidmət pəncərəsi: nə verir qutusu" },
  { page: "/elan/sample-1", auth: true, at: ALL, click: "PromoRows.row:nth-child(2)", el: "ServiceDialog.tag:is(ServiceDialog.vip)", css: { fontSize: "11px", fontWeight: "500", letterSpacing: "0.55px", textTransform: "uppercase", backgroundColor: "#ff3d00", color: "#ffffff" }, from: "Xidmət pəncərəsi: VIP künc nişanı" },
  { page: "/elan/sample-1", auth: true, at: ALL, click: "PromoRows.row:nth-child(2)", el: "PayChoice.caption", css: { fontSize: "12px", lineHeight: "34px", color: "#8d94ad" }, from: "Xidmət pəncərəsi: bölmə başlıqları" },
  { page: "/elan/sample-1", auth: true, at: ALL, click: "PromoRows.row:nth-child(2)", el: "PayChoice.row", box: { height: 50 }, css: { fontSize: "15px", color: "#212c3a", paddingLeft: "15px" }, from: "Xidmət pəncərəsi: seçim sətirləri 50px" },
  { page: "/elan/sample-1", auth: true, at: ALL, click: "PromoRows.row:nth-child(2)", el: "PayChoice.radio", box: { width: 20, height: 20 }, from: "Xidmət pəncərəsi: dairəvi seçim 20px" },

  // Banner places
  { page: "/elan/sample-1", at: D, el: "Banner.listingSide", box: { width: 307 }, from: "Elan: sağdakı banner yeri 307px" },
  { page: "/elan/sample-1", at: D, el: "Banner.listingSide Banner.banner", css: { maxHeight: "423px" }, from: "Elan: banner ən çox 423px" },
  { page: "/", at: M, el: "Banner.homeTop", css: { display: "block" }, from: "Telefon: siyahı arasında banner yeri" },
  { page: "/", at: D, el: "Banner.homeTop", css: { display: "none" }, from: "Kompüter: siyahı arasında banner yoxdur" },

  // "Ödəniş alınmadı" after pressing pay
  { page: "/kabinet/balans", auth: true, at: [390, 1024], click: "BalanceTab.topUp → Button.pay", el: "PayFailed.title", css: { color: "#ca1016" }, from: "Ödəniş alınmadı: qırmızı başlıq" },
];
