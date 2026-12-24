import { defineConfig } from "drizzle-kit";

try {
  process.loadEnvFile(".env");
} catch {
  // ไม่มี .env: ใช้ค่าจาก environment ของระบบ
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.js",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_ADMIN_URL ?? "" },
});
