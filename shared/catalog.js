// Fixed lists used by the search panel, the listing form and the server's checks.
// BRANDS covers every car brand Turbo.az lists (motorcycle, truck and bus makers left out) plus a few more;
// a stored brand name never changes, so Turbo.az spellings that differ are search aliases below.
// Values are stored in Azerbaijani; the screen translates them (src/i18n/dictionary.ts).

export const BRANDS = [
  "Abarth", "Acura", "Aiways", "Alfa Romeo", "Alpine", "Arcfox", "Aston Martin", "Audi", "Avatr", "BAIC",
  "Baojun", "BAW", "Bentley", "Bestune", "BMW", "BMW Alpina", "Brilliance", "Bugatti", "Buick", "BYD",
  "Cadillac", "Changan", "Chery", "Chevrolet", "Chrysler", "Citroën", "Dacia", "Daewoo", "Daihatsu", "Denza",
  "DFSK", "Dodge", "Dongfeng", "FAW", "Ferrari", "Fiat", "Ford", "Forthing", "Foton", "GAC", "GAZ", "Geely",
  "Genesis", "GMC", "Great Wall", "Haima", "Haval", "HiPhi", "Honda", "Hongqi", "Hummer", "Hycan", "Hyundai",
  "iCar", "IM", "Infiniti", "Iran Khodro", "Isuzu", "Iveco", "JAC", "Jaecoo", "Jaguar", "Jeep", "Jetour",
  "JMC", "Kaiyi", "Karry", "KGM", "Khazar", "Kia", "Koenigsegg", "Lada", "Lamborghini", "Land Rover",
  "Leapmotor", "Lexus", "Li Auto", "Lifan", "Lincoln", "Lotus", "LuAz", "Lynk & Co", "M-Hero", "Maple",
  "Maserati", "Maxus", "Mazda", "Mercedes-Benz", "Mercedes-Maybach", "MG", "Mini", "Mitsubishi", "Moskvich",
  "Neta", "Nio", "Nissan", "Omoda", "Opel", "Ora", "Peugeot", "Plymouth", "Polestar", "Pontiac", "Porsche",
  "Ram", "Ravon", "Renault", "Renault Samsung", "Roewe", "Rolls-Royce", "ROX", "Saab", "Saipa", "Saturn",
  "Scion", "Seat", "Seres Aito", "Škoda", "Smart", "Soueast", "SsangYong", "Subaru", "Suzuki", "SWM", "Tesla",
  "Tofas", "Toyota", "UAZ", "VGV", "Volkswagen", "Volvo", "Voyah", "Wey", "Wuling", "Xiaomi", "XPeng", "ZAZ",
  "Zeekr", "Zotye", "ZX Auto", "Digər",
];

/**
 * Rental classes first (old listings use these), then body types as on car classified sites.
 * Values are stored as written; new values are only ever appended.
 */
export const CATEGORIES = [
  "Ekonom", "Sedan", "SUV", "Biznes", "Premium", "Miniven", "Kabriolet", "Mikroavtobus",
  "Hetçbek", "Universal", "Krossover", "Liftbek", "Kupe", "Pikap", "Furqon", "Elektromobil",
];

/** Brands shown first in the new-listing brand picker (the most rented in Azerbaijan). */
export const POPULAR_BRANDS = [
  "Toyota", "Hyundai", "Kia", "Mercedes-Benz", "BMW", "Chevrolet",
  "Nissan", "Lexus", "Land Rover", "Changan", "Ford", "Volkswagen",
];

export const FUELS = ["Benzin", "Dizel", "Hibrid", "Elektrik", "Qaz"];

export const TRANSMISSIONS = ["Avtomat", "Mexaniki"];

export const SEAT_STEPS = [2, 4, 5, 7, 9];

/** Seat counts offered in the listing form (cars to minibuses). */
export const SEAT_COUNTS = [2, 4, 5, 6, 7, 8, 9, 12, 15, 18];

export const PROMOTIONS = ["standard", "vip", "premium"];

/**
 * Body colours as car classified sites offer them. `id` names the swatch token in src/styles/base.css
 * (--rc-car-<id>); `name` is what a listing stores.
 */
export const COLORS = [
  { id: "black", name: "Qara" }, { id: "asphalt", name: "Yaş asfalt" }, { id: "grey", name: "Boz" },
  { id: "silver", name: "Gümüşü" }, { id: "white", name: "Ağ" }, { id: "beige", name: "Bej" },
  { id: "cherry", name: "Tünd qırmızı" }, { id: "red", name: "Qırmızı" }, { id: "pink", name: "Çəhrayı" },
  { id: "orange", name: "Narıncı" }, { id: "gold", name: "Qızılı" }, { id: "yellow", name: "Sarı" },
  { id: "olive", name: "Zeytuni" }, { id: "darkgreen", name: "Tünd yaşıl" }, { id: "green", name: "Yaşıl" },
  { id: "lightgreen", name: "Açıq yaşıl" }, { id: "lightblue", name: "Mavi" }, { id: "blue", name: "Göy" },
  { id: "violet", name: "Bənövşəyi" }, { id: "brown", name: "Qəhvəyi" },
];

/** What a car can come with; a renter can filter by eye on the listing page. */
export const EQUIPMENT = [
  "Kondisioner", "Naviqasiya", "Bluetooth", "CarPlay / Android Auto", "Arxa görüntü kamerası", "360° kamera",
  "Park radarı", "Kruiz-kontrol", "Dəri salon", "Lyuk", "Oturacaqların isidilməsi", "Oturacaqların ventilyasiyası",
  "Mərkəzi qapanma", "Açarsız giriş", "ABS", "Yağış sensoru", "Ksenon lampalar", "Yüngül lehimli disklər",
  "Uşaq oturacağı", "Yedək təkər",
];

export const CITIES = [
  "Bakı", "Gəncə", "Sumqayıt", "Naxçıvan", "Ağcabədi", "Ağdam", "Ağdaş", "Ağdərə", "Ağstafa", "Ağsu", "Astara",
  "Babək", "Balakən", "Beyləqan", "Bərdə", "Biləsuvar", "Cəbrayıl", "Cəlilabad", "Culfa", "Daşkəsən",
  "Dəliməmmədli", "Füzuli", "Gədəbəy", "Goranboy", "Göyçay", "Göygöl", "Göytəpə", "Hacıqabul", "Heydərabad",
  "Horadiz", "Xaçmaz", "Xankəndi", "Xırdalan", "Xızı", "Xocalı", "Xocavənd", "Xudat", "İmişli", "İsmayıllı",
  "Kəlbəcər", "Kəngərli", "Kürdəmir", "Qax", "Qazax", "Qəbələ", "Qıvraq", "Qobustan", "Quba", "Qubadlı", "Qusar", "Laçın",
  "Lerik", "Lənkəran", "Masallı", "Mingəçevir", "Naftalan", "Neftçala", "Oğuz", "Ordubad", "Saatlı",
  "Sabirabad", "Salyan", "Samux", "Sədərək", "Siyəzən", "Şabran", "Şahbuz", "Şamaxı", "Şəki", "Şəmkir", "Şərur", "Şirvan",
  "Şuşa", "Tərtər", "Tovuz", "Ucar", "Yardımlı", "Yevlax", "Zaqatala", "Zəngilan", "Zərdab",
];

/** Search aliases so "mercedes", "skoda" or "vaz" still find the brand. */
export const BRAND_ALIASES = {
  "Mercedes-Benz": ["Mercedes", "Mersedes"],
  Lada: ["VAZ", "LADA (VAZ)"],
  "Great Wall": ["GWM", "GWM (Great Wall Motor)"],
  Škoda: ["Skoda", "Shkoda"],
  Citroën: ["Citroen"],
  SsangYong: ["Ssang Yong"],
  ROX: ["Polar Stone", "ROX (Polar Stone)"],
  Dongfeng: ["DongFeng"],
};
