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
