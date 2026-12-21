// Rules shared by the site and the API: phone numbers, search filters, sorting, sample listings and listing input.
import test from "node:test";
import assert from "node:assert/strict";
import { normalizePhone, formatPhone } from "../shared/phone.js";
import { BRANDS, CITIES } from "../shared/catalog.js";
import { DEMO_LISTINGS } from "../shared/demo.js";
import { EMPTY_FILTERS, parseFilters, filtersToQuery, activeFilterCount, optionMatches, applyFilters, sortListings } from "../shared/search.js";
import { cleanListing } from "../server/listing-input.js";

test("phone numbers are normalized to +994 and invalid ones are rejected", () => {
  assert.equal(normalizePhone("050 123 45 67"), "+994501234567");
  assert.equal(normalizePhone("+994 (55) 123-45-67"), "+994551234567");
  assert.equal(formatPhone("+994501234567"), "+994 50 123 45 67");
  assert.throws(() => normalizePhone("123"));
  assert.throws(() => normalizePhone("+994 12 345 67 89"));
});

test("directories have no duplicates and search accepts plain Latin letters and aliases", () => {
  assert.equal(new Set(BRANDS).size, BRANDS.length);
  assert.equal(new Set(CITIES).size, CITIES.length);
  assert.ok(optionMatches("Bakı", "baki"));
  assert.ok(optionMatches("Şəki", "seki"));
  assert.ok(optionMatches("Mercedes-Benz", "mercedes"));
  assert.ok(!optionMatches("Toyota", "bmw"));
});

test("filters survive the address bar and unknown values are dropped", () => {
  const filters = parseFilters("brand=BMW&priceMax=150&seats=5&noDeposit=1&sort=priceAsc&evil=1");
  assert.equal(filters.brand, "BMW");
  assert.equal(filters.priceMax, "150");
  assert.equal(filters.noDeposit, true);
  assert.equal(filters.sort, "priceAsc");
  assert.equal(parseFilters(filtersToQuery(filters)).brand, "BMW");
  assert.equal(activeFilterCount(EMPTY_FILTERS), 0);
  assert.ok(activeFilterCount(filters) >= 4);
  assert.equal(parseFilters("sort=drop-table").sort, EMPTY_FILTERS.sort);
});

test("filters combine owner, fuel, gearbox, minimum seats and a confirmed zero deposit", () => {
  const cars = DEMO_LISTINGS;
  const companies = applyFilters(cars, { ...EMPTY_FILTERS, owner: "company" });
  assert.ok(companies.length > 0 && companies.every((car) => car.company));
  const seven = applyFilters(cars, { ...EMPTY_FILTERS, seats: "7" });
  assert.ok(seven.length > 0 && seven.every((car) => car.seats >= 7));
  const noDeposit = applyFilters(cars, { ...EMPTY_FILTERS, noDeposit: true });
  assert.ok(noDeposit.every((car) => !car.deposit));
  const cheap = applyFilters(cars, { ...EMPTY_FILTERS, priceMax: "70" });
  assert.ok(cheap.every((car) => car.price <= 70));
});

test("the period filter keeps daily or monthly listings and reads the price range in that period", () => {
  const cars = [
    { ...DEMO_LISTINGS[0], price: 60, period: "day", monthlyPrice: null },
    { ...DEMO_LISTINGS[1], price: 40, period: "month", monthlyPrice: 1200 },
  ];
  assert.equal(parseFilters("period=month").period, "month");
  assert.equal(parseFilters("period=week").period, "");
  assert.deepEqual(applyFilters(cars, { ...EMPTY_FILTERS, period: "day" }).map((car) => car.price), [60]);
  assert.equal(applyFilters(cars, { ...EMPTY_FILTERS, period: "month", priceMin: "1000" }).length, 1);
  assert.equal(applyFilters(cars, { ...EMPTY_FILTERS, period: "month", priceMax: "1000" }).length, 0);
  assert.equal(applyFilters(cars, { ...EMPTY_FILTERS, priceMax: "50" }).length, 1);
});

test("premium comes before VIP, VIP before standard; price sorts both ways", () => {
  const ranks = sortListings(DEMO_LISTINGS, "promoted").map((car) => car.promotion);
  const order = { premium: 0, vip: 1, standard: 2 };
  assert.deepEqual([...ranks].sort((a, b) => order[a] - order[b]), ranks);
  const asc = sortListings(DEMO_LISTINGS, "priceAsc").map((car) => car.price);
  assert.deepEqual([...asc].sort((a, b) => a - b), asc);
});

test("sample listings are marked, complete and have no real contact", () => {
  assert.equal(DEMO_LISTINGS.length, 10);
  for (const car of DEMO_LISTINGS) {
    assert.equal(car.demo, true);
    assert.equal(car.phone, "");
    assert.ok(car.id.startsWith("demo-"));
    assert.ok(car.image && car.brand && car.model && car.price > 0);
  }
});

const listing = { brand: "Toyota", model: "Camry", year: 2023, price: 50, city: "Bakı", type: "Sedan", fuel: "Benzin", transmission: "Avtomat", seats: 5 };

test("a listing has one price, per day or per month, and never a weekly price", () => {
  const daily = cleanListing({ ...listing, weeklyPrice: "300", monthlyPrice: "1200" });
  assert.equal(daily.period, "day");
  assert.equal(daily.price, 50);
  assert.equal("weeklyPrice" in daily, false);
  assert.equal(daily.monthlyPrice, null);
  const monthly = cleanListing({ ...listing, period: "month", price: "", monthlyPrice: "1800", deposit: "200", experience: "2", terms: "Təhvil yeri razılaşdırılır." });
  assert.equal(monthly.period, "month");
  assert.equal(monthly.monthlyPrice, 1800);
  assert.equal(monthly.price, 60, "the daily share keeps sorting and the price filter fair");
  assert.equal(monthly.deposit, 200);
  assert.equal(monthly.experience, 2);
  assert.equal(monthly.terms, "Təhvil yeri razılaşdırılır.");
});

test("colour and equipment keep known values only", () => {
  const car = cleanListing({ ...listing, color: "Qara", equipment: ["Kondisioner", "Uçan xalça", "Lyuk", "Kondisioner"] });
  assert.equal(car.color, "Qara");
  assert.deepEqual(car.equipment, ["Kondisioner", "Lyuk"]);
  const plain = cleanListing({ ...listing, color: "#000", equipment: "Lyuk" });
  assert.equal(plain.color, "");
  assert.deepEqual(plain.equipment, []);
});

test("invalid prices, requirements and photo addresses are rejected", () => {
  for (const invalid of [{ price: 0 }, { price: 10001 }, { period: "month", monthlyPrice: 0 }, { period: "month", monthlyPrice: "NaN" }, { period: "month", monthlyPrice: 300001 }, { deposit: -1 }, { mileage: 0 }, { minAge: 17 }, { experience: -1 }, { images: ["javascript:alert(1)"] }]) {
    assert.throws(() => cleanListing({ ...listing, ...invalid }), JSON.stringify(invalid));
  }
});
