// เพดานข้อมูล แก้ที่นี่ที่เดียว ใช้ทั้งหน้าเว็บ ฝั่งเซิร์ฟเวอร์ และฐานข้อมูล
// ถ้าแก้ตัวเลขใน chars ต้องอัปเดตฐานข้อมูลด้วย: npm run db:generate แล้ว npm run db:migrate
export const chars = {
  team: 60,
  name: 100,
  school: 150,
  email: 254,
  url: 500,
  answer: 4000, // หัวข้อ 200 คำ
  longAnswer: 6000, // หัวข้อ 300 คำ
};

// กันยิงรัว: จำนวนครั้งที่กดส่งได้ต่อช่วงเวลา
export const rate = {
  windowMinutes: 10,
  perIp: 20, // นักเรียนทั้งโรงเรียนอาจใช้ IP เดียวกัน อย่าตั้งต่ำเกินไป
  everyone: 300, // ใช้เมื่อไม่รู้ IP (ไม่มี reverse proxy)
};
