// โหมดดูหน้าตา: รัน npm run dev โดยยังไม่ได้ตั้งค่าฐานข้อมูล (ไม่มี DATABASE_URL)
// ฟอร์มจะตรวจข้อมูลและแสดงหน้าสำเร็จ แต่ไม่บันทึกอะไร
// ใช้ได้เฉพาะตอนพัฒนา บนเซิร์ฟเวอร์จริงโหมดนี้ปิดเสมอ
export const isPreview = () => process.env.NODE_ENV === "development" && !process.env.DATABASE_URL;

export const TEST_SITE_KEY = "1x00000000000000000000AA"; // คีย์ทดสอบสาธารณะของ Cloudflare
