// Fixed lists used by the search panel, the listing form and the server's checks.
// Values are stored in Azerbaijani; the screen translates them (src/i18n/dictionary.ts).

export const BRANDS = [
  "Abarth", "Acura", "Aiways", "Alfa Romeo", "Alpine", "Arcfox", "Aston Martin", "Audi", "Avatr", "BAIC",
  "Baojun", "BAW", "Bentley", "Bestune", "BMW", "Brilliance", "Buick", "BYD", "Cadillac", "Changan", "Chery",
  "Chevrolet", "Chrysler", "Citroën", "Dacia", "Daewoo", "Daihatsu", "Denza", "DFSK", "Dodge", "Dongfeng",
  "FAW", "Ferrari", "Fiat", "Ford", "Forthing", "Foton", "GAC", "GAZ", "Geely", "Genesis", "GMC", "Great Wall",
  "Haima", "Haval", "Honda", "Hongqi", "Hummer", "Hycan", "Hyundai", "iCar", "IM", "Infiniti", "Iran Khodro",
  "Isuzu", "Iveco", "JAC", "Jaecoo", "Jaguar", "Jeep", "Jetour", "JMC", "Kaiyi", "Karry", "KGM", "Khazar",
  "Kia", "Lada", "Lamborghini", "Land Rover", "Leapmotor", "Lexus", "Li Auto", "Lifan", "Lincoln", "Lotus",
  "Lynk & Co", "M-Hero", "Maple", "Maserati", "Mazda", "Mercedes-Benz", "Mercedes-Maybach", "MG", "Mini",
  "Mitsubishi", "Moskvich", "Neta", "Nio", "Nissan", "Omoda", "Opel", "Ora", "Peugeot", "Polestar", "Pontiac",
  "Porsche", "Ram", "Ravon", "Renault", "Renault Samsung", "Roewe", "Rolls-Royce", "ROX", "Saab", "Saipa",
  "Saturn", "Scion", "Seat", "Seres Aito", "Škoda", "Smart", "Soueast", "SsangYong", "Subaru", "Suzuki", "SWM",
  "Tesla", "Tofas", "Toyota", "UAZ", "VGV", "Volkswagen", "Volvo", "Voyah", "Wey", "Wuling", "Xiaomi", "XPeng",
  "ZAZ", "Zeekr", "Zotye", "ZX Auto", "Digər",
];

/** Rental classes (old listings use the first six). */
export const CATEGORIES = ["Ekonom", "Sedan", "SUV", "Biznes", "Premium", "Miniven", "Kabriolet", "Mikroavtobus"];

export const FUELS = ["Benzin", "Dizel", "Hibrid", "Elektrik", "Qaz"];

export const TRANSMISSIONS = ["Avtomat", "Mexaniki"];

export const SEAT_STEPS = [2, 4, 5, 7, 9];

export const PROMOTIONS = ["standard", "vip", "premium"];

export const CITIES = [
  "Bakı", "Gəncə", "Sumqayıt", "Naxçıvan", "Ağcabədi", "Ağdam", "Ağdaş", "Ağdərə", "Ağstafa", "Ağsu", "Astara",
  "Babək", "Balakən", "Beyləqan", "Bərdə", "Biləsuvar", "Cəbrayıl", "Cəlilabad", "Culfa", "Daşkəsən",
  "Dəliməmmədli", "Füzuli", "Gədəbəy", "Goranboy", "Göyçay", "Göygöl", "Göytəpə", "Hacıqabul", "Heydərabad",
  "Horadiz", "Xaçmaz", "Xankəndi", "Xırdalan", "Xızı", "Xocalı", "Xocavənd", "Xudat", "İmişli", "İsmayıllı",
  "Kəlbəcər", "Kürdəmir", "Qax", "Qazax", "Qəbələ", "Qıvraq", "Qobustan", "Quba", "Qubadlı", "Qusar", "Laçın",
  "Lerik", "Lənkəran", "Masallı", "Mingəçevir", "Naftalan", "Neftçala", "Oğuz", "Ordubad", "Saatlı",
  "Sabirabad", "Salyan", "Samux", "Siyəzən", "Şabran", "Şahbuz", "Şamaxı", "Şəki", "Şəmkir", "Şərur", "Şirvan",
  "Şuşa", "Tərtər", "Tovuz", "Ucar", "Yardımlı", "Yevlax", "Zaqatala", "Zəngilan", "Zərdab",
];

/** Search aliases so "mercedes", "skoda" or "vaz" still find the brand. */
export const BRAND_ALIASES = {
  "Mercedes-Benz": ["Mercedes", "Mersedes"],
  Lada: ["VAZ"],
  "Great Wall": ["GWM"],
  Škoda: ["Skoda", "Shkoda"],
  Citroën: ["Citroen"],
  SsangYong: ["Ssang Yong"],
};
