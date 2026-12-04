import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // `prisma generate` runs on install without a database, so the URL stays optional.
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
