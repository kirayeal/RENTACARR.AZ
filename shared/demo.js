// Sample listings shown only while the database has no active listing (a fresh site never looks empty).
// They are clearly marked «Nümunə» on the site: not real offers, no phone numbers.
import { dailyShare } from "./price.js";

const OWNERS = {
  fleet: { id: "demo-fleet", name: "Bakı Rentakar (nümunə)", kind: "company" },
  premium: { id: "demo-premium", name: "Premium Rent (nümunə)", kind: "company" },
  person: { id: "demo-person", name: "Şəxsi sahib (nümunə)", kind: "person" },
};

// brand, model, year, price (per day, or per month when the last column says "month"), class, city, promotion, photo, deposit, km/day, owner, seats, fuel, hours ago, period
const ROWS = [
  ["Mercedes-Benz", "GLS", 2021, 170, "Premium", "Bakı", "premium", "mercedes-coast.jpg", 400, 250, "premium", 7, "Benzin", 2, "day"],
  ["Cadillac", "Escalade", 2020, 350, "Premium", "Bakı", "premium", "car-4.jpg", 1000, 150, "premium", 7, "Benzin", 5, "day"],
  ["BMW", "M4", 2021, 180, "Biznes", "Sumqayıt", "premium", "car-5.jpg", 500, 200, "fleet", 4, "Benzin", 9, "day"],
  ["BMW", "6 Series", 2020, 120, "Biznes", "Bakı", "vip", "car-2.jpg", 300, 250, "fleet", 4, "Benzin", 3, "day"],
  ["Porsche", "Panamera", 2021, 250, "Premium", "Qəbələ", "vip", "porsche-road.jpg", 600, 200, "premium", 4, "Hibrid", 20, "day"],
  ["Volkswagen", "Polo GTI", 2020, 65, "Ekonom", "Gəncə", "vip", "car-3.jpg", 200, 300, "person", 5, "Benzin", 26, "day"],
  ["Toyota", "RAV4", 2021, 2100, "SUV", "Bakı", "standard", "car-1.jpg", 200, 300, "fleet", 5, "Hibrid", 1, "month"],
  ["BMW", "3 Series", 2022, 110, "Biznes", "Bakı", "standard", "car-6.jpg", 300, 250, "fleet", 5, "Dizel", 30, "day"],
  ["BMW", "4 Series", 2021, 140, "Biznes", "Bakı", "standard", "bmw-blue.jpg", 350, 250, "person", 4, "Benzin", 50, "day"],
  ["Volkswagen", "Polo", 2019, 1350, "Ekonom", "Bakı", "standard", "volkswagen-city.jpg", 0, 300, "person", 5, "Benzin", 75, "month"],
];

const startedAt = Date.now();

export const DEMO_LISTINGS = ROWS.map(
  ([brand, model, year, price, type, city, promotion, photo, deposit, mileage, ownerKey, seats, fuel, hoursAgo, period], i) => {
    const owner = OWNERS[/** @type {keyof typeof OWNERS} */ (ownerKey)];
    return {
      id: `demo-${i + 1}`,
      brand: String(brand),
      model: String(model),
      name: `${brand} ${model}`,
      year: Number(year),
      price: period === "month" ? dailyShare(Number(price)) : Number(price),
      period: period === "month" ? "month" : "day",
      monthlyPrice: period === "month" ? Number(price) : null,
      type: String(type),
      city: String(city),
      promotion: String(promotion),
      vip: promotion !== "standard",
      image: `/photos/${photo}`,
      images: [`/photos/${photo}`],
      deposit: Number(deposit),
      mileage: Number(mileage),
      minAge: type === "Premium" ? 25 : 21,
      experience: 2,
      fuel: String(fuel),
      transmission: "Avtomat",
      seats: Number(seats),
      description: "Nümunə elan: foto təqdimat üçündür, qiymət və şərtlər real kirayə təklifi deyil.",
      terms: "",
      ownerId: owner.id,
      owner: owner.name,
      company: owner.kind === "company",
      phone: "",
      status: "active",
      paused: false,
      demo: true,
      createdAt: new Date(startedAt - Number(hoursAgo) * 3600_000).toISOString(),
    };
  },
);
