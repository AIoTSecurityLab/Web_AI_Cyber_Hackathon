import "server-only";
import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";
import { rate } from "@/lib/limits";

export function clientIp(headers) {
  const name = process.env.CLIENT_IP_HEADER;
  if (!name) return null;
  // ค่าท้ายสุดคือค่าที่ proxy ของเราเติมเอง ค่าก่อนหน้าผู้ใช้ปลอมได้
  return headers.get(name)?.split(",").at(-1)?.trim() || null;
}

export async function allowRequest(ip) {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) throw new Error("ยังไม่ได้ตั้งค่า RATE_LIMIT_SALT ในไฟล์ .env");
  const db = getDb();
  // ไม่เก็บ IP ตรงๆ
  const key = ip ? createHmac("sha256", salt).update(ip).digest("hex") : "everyone";
  const expired = sql`${rateLimits.windowStart} < now() - make_interval(mins => ${rate.windowMinutes})`;

  await db.delete(rateLimits).where(lt(rateLimits.windowStart, sql`now() - interval '1 day'`));
  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, windowStart: sql`now()` })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimits.count} + 1 end`,
        windowStart: sql`case when ${expired} then now() else ${rateLimits.windowStart} end`,
      },
    })
    .returning({ count: rateLimits.count });

  return row.count <= (ip ? rate.perIp : rate.everyone);
}
