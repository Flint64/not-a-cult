// import "dotenv/config";
// import { drizzle } from "drizzle-orm/node-postgres";
// import { Pool } from "pg";

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
// });

// const db = drizzle({ client: pool });

// async function main() {
//   const result = await db.execute("select 1");
//   console.log("Query result:", result);
// }

// main()
//   .then(async () => {
//     await pool.end();
//     console.log("Connection closed");
//   })
//   .catch(async (error) => {
//     console.error("Error:", error);
//     await pool.end();
//     process.exit(1);
//   });