// ข้อความหน้าแรก  (\n = ขึ้นบรรทัดใหม่)  วันที่อยู่ที่ content/schedule.js
import { dates } from "./schedule.js";

export const site = {
  name: "AI Cyber Hackathon",
  title: "AI Cyber\nHackathon",
  question: "เราจะใช้ AI รับมือ\nภัยคุกคามทางไซเบอร์ได้อย่างไร",
  description: "การแข่งขัน AI Cyber Hackathon สำหรับนักเรียน ม.5–ม.6 และ ปวช. จัดโดย AI Cyber Security Lab, KMITL",
  horseAlt: "ม้าโทรจันไม้ แถบสแกนของ AI ส่องเห็นผู้บุกรุกที่ซ่อนอยู่ข้างใน",
};

// ปุ่มสมัคร: long ปุ่มใหญ่หน้าแรก, short เมนูบน, bar ปุ่มล่างบนมือถือ
export const ctaLabels = {
  before: { long: `เปิดรับสมัคร ${dates.opens}`, short: `เปิด ${dates.opensShort}`, bar: `เปิดรับสมัคร ${dates.opens}` },
  open: { long: "ลงสนามได้แล้ว สมัครเลย", short: "สมัครแข่ง", bar: "สมัครแข่ง" },
  closed: { long: "ปิดรับสมัครแล้ว", short: "ปิดรับแล้ว", bar: "ปิดรับสมัครแล้ว" },
};

export const nav = [
  { href: "#track", label: "Track" },
  { href: "#round", label: "รอบแข่ง" },
  { href: "#prize", label: "รางวัล" },
  { href: "#faq", label: "FAQ" },
];

// ข้อความ 3 ช่วงตอนเลื่อนผ่านม้าโทรจัน (ต้องมี 3 ช่วง เพราะจังหวะ animation ผูกไว้)
export const captions = ["ภัยไซเบอร์\nมักดูเหมือน\nของขวัญ", "AI ช่วยให้เห็น\nสิ่งที่ซ่อนอยู่", "แล้วทีมคุณ\nจะรับมืออย่างไร"];

// lead = แสดงเป็นบรรทัดเด่นบนมือถือ, accent = ช่องสีฟ้าบนจอคอม
export const facts = [
  { label: "รับสมัครรอบ Online", value: dates.register, short: dates.register, lead: true, accent: true },
  { label: "วันแข่ง Onsite", value: dates.onsite, short: dates.onsite, lead: true },
  { label: "ใครสมัครได้", value: "ม.5 – ม.6, ปวช.", short: "ม.5 – ม.6, ปวช." },
  { label: "ทีมละ", value: "2 – 3 คน", short: "ทีมละ 2 – 3 คน" },
  { label: "ค่าสมัคร", value: "ฟรี", short: "ฟรี" },
];

export const footer = {
  organizer: "AI Cyber Security Lab, KMITL",
  contact: "[อีเมล / Facebook / Discord]",
  sponsors: ["[Sponsor 1]", "[Sponsor 2]", "[Sponsor 3]"],
};
