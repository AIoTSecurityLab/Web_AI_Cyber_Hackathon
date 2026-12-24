import Link from "next/link";
import { ctaLabels } from "@/content/site";

// ปุ่มสมัคร 3 ช่วง: ก่อนเปิด / เปิดรับ / ปิดแล้ว
export default function Cta({ state, size = "long" }) {
  const label = ctaLabels[state][size];
  if (state !== "open") {
    return <span className="btn no" aria-disabled="true">{label}</span>;
  }
  return <Link className="btn" href="/register">{label}</Link>;
}
