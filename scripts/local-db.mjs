// A local Postgres (PGlite, runs inside Node) shaped like Neon's `sql` function.
// Used by `npm run dev -- --local-db` and by the tests, so nobody needs the live database to work on the site.
import { PGlite } from "@electric-sql/pglite";
import { prepareSchema } from "../server/db.js";

/**
 * @param {string} [dataDir] folder to keep the data in; in memory when omitted
 */
export async function createLocalDb(dataDir) {
  const pg = new PGlite(dataDir);

  /** sql`SELECT ... ${value}` — awaitable, and usable inside sql.transaction([...]) like Neon's. */
  function sql(strings, ...values) {
    const text = strings.reduce((out, part, i) => out + part + (i < values.length ? "$" + (i + 1) : ""), "");
    return {
      text,
      values,
      then(resolve, reject) {
        return pg.query(text, values).then((result) => result.rows).then(resolve, reject);
      },
    };
  }
  sql.transaction = (queries) =>
    pg.transaction(async (tx) => {
      const results = [];
      for (const q of queries) results.push((await tx.query(q.text, q.values)).rows);
      return results;
    });
  sql.close = () => pg.close();

  await prepareSchema(sql);
  return sql;
}

/**
 * Puts one active sample listing (6 photos, VIP) into the local database, so the listing page can be checked
 * with its photo strip and paid-service rows (`npm run dev -- --local-db --sample`, used by check-design).
 * Runs again safely: it keeps the existing sample.
 * @param {Awaited<ReturnType<typeof createLocalDb>>} sql
 */
export async function addSampleListing(sql) {
  const { cleanListing } = await import("../server/listing-input.js");
  const data = cleanListing({
    brand: "Toyota",
    model: "RAV4",
    year: 2021,
    period: "day",
    price: 75,
    city: "Bakı",
    type: "SUV",
    fuel: "Benzin",
    transmission: "Avtomat",
    seats: 5,
    deposit: 200,
    mileage: 250,
    minAge: 23,
    experience: 2,
    description: "Yoxlama üçün nümunə elan (yalnız yerli bazada).",
    images: ["/photos/car-1.jpg", "/photos/car-2.jpg", "/photos/car-3.jpg", "/photos/car-4.jpg", "/photos/car-5.jpg", "/photos/car-6.jpg"],
  });
  await sql.transaction([
    sql`INSERT INTO rc_users(id,email,name) VALUES('sample-user','sample@example.test','Nümunə') ON CONFLICT (id) DO NOTHING`,
    sql`INSERT INTO rc_owners(id,name,phone,kind,created_by) VALUES('sample-owner','Nümunə Rentakar','+994501112233','company','sample-user') ON CONFLICT (id) DO NOTHING`,
    sql`INSERT INTO rc_listings(id,owner_id,created_by,status,promotion,data) VALUES('sample-1','sample-owner','sample-user','active','vip',${JSON.stringify(data)}::jsonb) ON CONFLICT (id) DO NOTHING`,
  ]);
}
