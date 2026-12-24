"use server";

import { headers } from "next/headers";
import { isPreview } from "@/lib/preview";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { saveRegistration } from "@/lib/save-registration";
import { verifyTurnstile } from "@/lib/turnstile";
import { validateRegistration } from "@/lib/validation";

const fail = (message, errors = {}) => ({ ok: false, message, errors });

export async function register(payload) {
  if (isPreview()) {
    const checked = validateRegistration(payload);
    return checked.ok ? { ok: true, preview: true, reference: "DEMO" } : fail("ข้อมูลบางช่องยังไม่ถูกต้อง", checked.errors);
  }

  try {
    const closesAt = Date.parse(process.env.REGISTRATION_CLOSES_AT ?? "");
    if (Date.now() > closesAt) return fail("ปิดรับสมัครแล้ว");

    const ip = clientIp(await headers());
    if (!(await allowRequest(ip))) return fail("ส่งถี่เกินไป รอสักครู่ (ประมาณ 10 นาที) แล้วลองใหม่");

    if (!(await verifyTurnstile(payload?.turnstileToken, ip)))
      return fail("ยืนยันว่าไม่ใช่บอทไม่สำเร็จ ลองติ๊กยืนยันใหม่แล้วส่งอีกครั้ง");

    const checked = validateRegistration(payload);
    if (!checked.ok) return fail("ข้อมูลบางช่องยังไม่ถูกต้อง", checked.errors);

    const saved = await saveRegistration(checked.data);
    if (!saved.ok) return fail(Object.values(saved.errors)[0], saved.errors);
    return { ok: true, reference: saved.reference };
  } catch (error) {
    // ห้าม log ข้อมูลผู้สมัคร และห้ามส่งรายละเอียดภายในกลับไปที่เบราว์เซอร์
    // ข้อความของ error จากฐานข้อมูลอาจมีข้อมูลผู้สมัครปนมา จึง log แค่รหัส
    const cause = error?.cause ?? error;
    const config = error?.message?.startsWith("ยังไม่ได้ตั้งค่า");
    console.error("register failed:", config ? error.message : (cause?.code ?? cause?.name));
    return fail("ระบบขัดข้อง ยังไม่ได้บันทึกใบสมัคร กรุณาลองใหม่อีกครั้ง");
  }
}
