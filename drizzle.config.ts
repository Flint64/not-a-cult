import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
  schemaFilter: ["public"],
  tablesFilter: [
    "media",
    "season",
    "users",
    "user_media",
    "user_season",
    "list",
    "list_member",
    "list_item",
    "list_season",
    "list_season_progress",
  ],
});
