import Link from "next/link";
import { registerText } from "@/content/register";
import { dates } from "@/content/schedule";
import { site } from "@/content/site";
import { isPreview } from "@/lib/preview";
import { registrationState } from "@/lib/registration-state";
import ForgetOld from "./ForgetOld";
import Wizard from "./Wizard";
import "./register.css";

export const metadata = { title: `${registerText.title} | ${site.name}` };
// ตัดสินช่วงรับสมัครตอนมีคนเปิดหน้า ไม่ฝังค่าตอน build
export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }) {
  const state = registrationState((await searchParams).state);
  if (state === "open") return <Wizard siteKey={process.env.TURNSTILE_SITE_KEY ?? ""} preview={isPreview()} />;
  return (
    <div className="pg" id="reg">
      <ForgetOld />
      <div className="shut">
        <h1 className="d">{state === "before" ? "ยังไม่เปิดรับสมัคร" : "ปิดรับสมัครแล้ว"}</h1>
        <p>{state === "before" ? `เปิดรับ ${dates.register}` : `ประกาศผลรอบ Online ${dates.result}`}</p>
        <Link className="btn" href="/">กลับหน้าแรก</Link>
      </div>
    </div>
  );
}
