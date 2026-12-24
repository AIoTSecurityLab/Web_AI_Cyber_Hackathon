import "server-only";
import { isEarlyTest } from "@/lib/registration-state";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// คืน true เฉพาะเมื่อ Cloudflare ยืนยันเท่านั้น ถ้าติดต่อไม่ได้ให้ถือว่าไม่ผ่าน
export async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("ยังไม่ได้ตั้งค่า TURNSTILE_SECRET_KEY ในไฟล์ .env");
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  const host = process.env.TURNSTILE_HOSTNAME;
  if (!host && process.env.NODE_ENV === "production" && !isEarlyTest()) throw new Error("ยังไม่ได้ตั้งค่า TURNSTILE_HOSTNAME ในไฟล์ .env");

  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);

  try {
    const res = await fetch(VERIFY_URL, { method: "POST", body, cache: "no-store", signal: AbortSignal.timeout(8000) });
    const data = await res.json();
    if (data.success !== true) return false;
    // คีย์ทดสอบของ Cloudflare ไม่ตอบ hostname และ action จริง จึงตรวจเฉพาะเมื่อตั้งโดเมนแล้ว
    return !host || (data.hostname === host && data.action === "register");
  } catch (error) {
    console.error("turnstile verify failed:", error?.name);
    return false;
  }
}
