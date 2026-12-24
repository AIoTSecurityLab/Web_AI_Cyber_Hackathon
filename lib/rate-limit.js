import "server-only";
import { createHash } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";

const WINDOW_MINUTES = 10;
const PER_IP = 20; // นักเรียนทั้งโรงเรียนอาจใช้ IP เดียวกัน อย่าตั้งต่ำเกินไป
const EVERYONE = 300; // ใช้เมื่อไม่รู้ IP (ไม่มี reverse proxy)

export function clientIp(headers) {
  const name = process.env.CLIENT_IP_HEADER;
  if (!name) return null;
  // ค่าท้ายสุดคือค่าที่ proxy ของเราเติมเอง ค่าก่อนหน้าผู้ใช้ปลอมได้
  return headers.get(name)?.split(",").at(-1)?.trim() || null;
}

export async function allowRequest(ip) {
  const db = getDb();
  const salt = process.env.RATE_LIMIT_SALT ?? "";
  const key = ip ? createHash("sha256").update(`${salt}:${ip}`).digest("hex") : "everyone";
  const expired = sql`${rateLimits.windowStart} < now() - make_interval(mins => ${WINDOW_MINUTES})`;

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

  return row.count <= (ip ? PER_IP : EVERYONE);
}
