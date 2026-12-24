// โหมดทดลอง: รัน npm run dev โดยยังไม่ได้ตั้งค่าฐานข้อมูล (ไม่มี DATABASE_URL)
// กรอกได้จนจบแต่ไม่บันทึกอะไร บนเซิร์ฟเวอร์จริงโหมดนี้ปิดเสมอ
export const isPreview = () => process.env.NODE_ENV === "development" && !process.env.DATABASE_URL;
