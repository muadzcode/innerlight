import mysql from "mysql2/promise";

// Singleton connection pool — reused across hot-reloads in dev.
declare global {
  // eslint-disable-next-line no-var
  var _pool: mysql.Pool | undefined;
}

function createPool() {
  return mysql.createPool({
    uri: process.env.DATABASE_URL!,
    waitForConnections: true,
    connectionLimit: 10,
    idleTimeout: 20000,
    connectTimeout: 10000,
    timezone: "+00:00", // store and retrieve all DATETIME values as UTC
    // Cast TINYINT(1) columns to JS booleans
    typeCast(field, next) {
      if (field.type === "TINY" && field.length === 1) {
        return field.string() === "1";
      }
      return next();
    },
  });
}

const pool = globalThis._pool ?? createPool();
if (process.env.NODE_ENV !== "production") globalThis._pool = pool;

// Tagged template literal — same call-site API as the 'postgres' package.
// Builds a parameterised query with ? placeholders and executes it.
async function sql(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<any[]> {
  let query = "";
  strings.forEach((str, i) => {
    query += str;
    if (i < values.length) query += "?";
  });
  const [rows] = await pool.execute(query, values as any[]);
  return rows as any[];
}

export default sql;
