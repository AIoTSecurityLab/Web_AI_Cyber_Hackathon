"use server";

// จุดเดียวที่เว็บรับข้อมูลผู้สมัคร ลำดับ: ช่วงเวลา → กันยิงรัว → ตรวจข้อมูล → กันบอท → บันทึก
import { headers } from "next/headers";
import { registerText } from "@/content/register";
import { isPreview } from "@/lib/preview";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { makeReference } from "@/lib/reference";
import { registrationState } from "@/lib/registration-state";
import { saveRegistration } from "@/lib/save-registration";
import { checkSubmission } from "@/lib/submission";
import { verifyTurnstile } from "@/lib/turnstile";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const fail = (message, errors) => ({ ok: false, message, errors });

export async function register(payload) {
  if (isPreview()) return fail("โหมดทดลอง ยังไม่ได้ตั้งค่าฐานข้อมูล");
  try {
    if (registrationState() !== "open") return fail("ตอนนี้ไม่ได้อยู่ในช่วงรับสมัคร");

    const ip = clientIp(await headers());
    if (!(await allowRequest(ip))) return fail("ส่งถี่เกินไป รอประมาณ 10 นาทีแล้วลองใหม่");

    const checked = checkSubmission(payload?.values);
    if (!checked.ok) return fail("ข้อมูลบางช่องยังไม่ถูกต้อง", checked.errors);

    const key = payload?.submissionKey;
    if (typeof key !== "string" || !UUID.test(key)) return fail("โหลดหน้าใหม่แล้วลองส่งอีกครั้ง");

    if (!(await verifyTurnstile(payload?.token, ip))) return fail("ยืนยันว่าไม่ใช่บอทไม่สำเร็จ ลองยืนยันใหม่แล้วส่งอีกครั้ง");

    const reference = makeReference(key, process.env.REFERENCE_SECRET);
    const saved = await saveRegistration(checked.data, {
      reference,
      submissionKey: key,
      consentVersion: registerText.consentVersion,
    });
    if (!saved.ok) return fail(Object.values(saved.errors)[0], saved.errors);
    return { ok: true, reference, repeat: !!saved.repeat };
  } catch (error) {
    // ข้อความ error จากฐานข้อมูลมีข้อมูลผู้สมัครปนได้ จึง log แค่รหัส และไม่ส่งรายละเอียดกลับไป
    const cause = error?.cause ?? error;
    const config = error?.message?.startsWith("ยังไม่ได้ตั้งค่า");
    console.error("register failed:", config ? error.message : (cause?.code ?? cause?.name));
    return fail("ระบบขัดข้อง ยังไม่ได้บันทึกใบสมัคร กรุณาลองใหม่อีกครั้ง");
  }
}
