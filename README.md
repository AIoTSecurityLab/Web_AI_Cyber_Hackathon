# AI Cyber Hackathon

เว็บข้อมูลการแข่งขันและหน้าสมัครรอบ Online จัดโดย AI Cyber Security Lab, KMITL

## ติดตั้งครั้งแรก

ลงโปรแกรม 3 ตัว

- [Node.js](https://nodejs.org/) รุ่น LTS (20.12 ขึ้นไป)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ลงแล้วเปิดค้างไว้ รอจนขึ้นว่า running
- [Git](https://git-scm.com/) (ถ้ามีโฟลเดอร์โปรเจกต์อยู่แล้วไม่ต้อง)

เปิด Terminal แล้วพิมพ์ทีละบรรทัด

```bash
git clone https://github.com/AIoTSecurityLab/Web_AI_Cyber_Hackathon.git
cd Web_AI_Cyber_Hackathon
npm install
npm run setup        # สร้างไฟล์ .env และสุ่มรหัสผ่านให้ (ทำครั้งเดียว)
npm run db:up        # เปิดฐานข้อมูล ครั้งแรกจะโหลดสักพัก
npm run db:migrate   # สร้างตาราง
npm run db:check     # ตรวจสิทธิ์ ต้องขึ้น "ผ่าน" ทุกบรรทัด
npm run dev          # เปิดเว็บ
```

เปิด http://localhost:3000/register กรอกจนจบแล้วกดส่ง (ต้องต่ออินเทอร์เน็ต เพราะตัวกันบอทโหลดจาก Cloudflare)

## ครั้งต่อไป

```bash
npm run db:up
npm run dev
```

## ดูข้อมูลที่สมัครเข้ามา

เปิด Terminal อีกหน้าต่าง

```bash
npm run db:show                 # รายชื่อทีม
npm run export                  # ไฟล์ CSV ฉบับผู้จัด อยู่ในโฟลเดอร์ exports
npm run export -- --judges      # ฉบับกรรมการ ไม่มีชื่อ อีเมล เบอร์โทร
```

## หน้าแอดมิน

เปิด `.env` เพิ่มบรรทัด `ADMIN_PASSWORD='รหัสของคุณ'` (อย่างน้อย 12 ตัว) แล้วรัน

```bash
npm run db:up
npm run admin
```

เปิด http://localhost:4000 ดูได้อย่างเดียว ปิดด้วย `Ctrl + C`

## หยุด และล้างข้อมูล

- หยุดเว็บ: กด `Ctrl + C`
- หยุดฐานข้อมูล: `npm run db:down` (ข้อมูลยังอยู่)
- ล้างข้อมูลทั้งหมด: `docker compose down -v` แล้ว `npm run db:up` และ `npm run db:migrate` ใหม่

## ติดปัญหา

| อาการ | วิธีแก้ |
|---|---|
| PowerShell บอกว่า running scripts is disabled | พิมพ์ `npm.cmd` แทน `npm` หรือใช้ Command Prompt |
| failed to connect to the docker API | เปิด Docker Desktop แล้วรอจนขึ้นว่า running |
| port 5433 ถูกใช้อยู่ | ปิดโปรแกรมที่ใช้พอร์ตนั้น หรือเปลี่ยน 5433 ทั้งใน `docker-compose.yml` และ `.env` |
| password authentication failed | `.env` ไม่ตรงกับฐานข้อมูลเดิม ล้างข้อมูลตามหัวข้อด้านบน |
| ส่งแล้วขึ้น "ระบบขัดข้อง" | ดูบรรทัด `register failed:` ใน Terminal ถ้าเป็น `ECONNREFUSED` คือยังไม่ได้ `npm run db:up` |
| เว็บขึ้นคำว่า "โหมดทดลอง" | ยังไม่มีไฟล์ `.env` (ข้อมูลไม่ถูกบันทึก) ให้รัน `npm run setup` แล้วเปิดเว็บใหม่ |

ถ้าอยากดูแค่หน้าเว็บ ใช้ `npm install` กับ `npm run dev` พอ ไม่ต้องมี Docker

ถ้าจะรันทั้งเว็บและฐานข้อมูลใน Docker หรือขึ้นเซิร์ฟเวอร์ ดู [DEPLOY.md](DEPLOY.md)

โครงสร้างไฟล์และการแก้ไขอยู่ใน [NOTES.md](NOTES.md) ส่วนเหตุผลด้านความปลอดภัยอยู่ใน [DATABASE.md](DATABASE.md)
