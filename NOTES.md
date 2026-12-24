# AI Cyber Hackathon — เว็บรับสมัคร

Next.js (JavaScript) + Postgres + Drizzle + Cloudflare Turnstile

> **สถานะตอนนี้: ใช้งานได้เฉพาะหน้าเว็บ** ฟอร์มกรอกได้จนจบ แต่ยัง **ไม่ส่งหรือเก็บข้อมูลที่ผู้จัด**
> ห้ามเปิดรับสมัครจริงจนกว่าจะต่อ backend

## เปิดดู (ไม่ต้องมีฐานข้อมูลหรือ Docker)

ต้องมี Node.js 20.12 ขึ้นไป

```powershell
npm install
npm run dev                 # เปิด http://localhost:3000
```

ตอน `npm run dev` ปุ่มสมัครเปิดให้ลองเสมอ แม้ยังไม่ถึงวันเปิดรับ
ดูช่วงอื่นได้ด้วย `http://localhost:3000/?state=before` หรือ `?state=closed`

ถ้ารัน `npm run build` แล้ว `npm start` จะยึดตามวันจริงใน `content/schedule.js`
(ก่อน 5 ม.ค. 2570 จะกดสมัครไม่ได้)

## บันทึกแล้วทำต่อ

กด "บันทึกไว้ทำต่อ" แล้วข้อมูลจะเก็บในเบราว์เซอร์ของเครื่องนั้น (localStorage)
เปิดหน้าสมัครอีกครั้งจะกลับมาที่ขั้นที่ค้าง ยังเปิดต่อข้ามเครื่องไม่ได้ เพราะยังไม่มีระบบส่งลิงก์ทางอีเมล

## ไฟล์ไหนทำอะไร

```
content/schedule.js     วันรับสมัคร ประกาศผล วันแข่ง
content/form.js         ขั้นตอนและช่องกรอกของรอบ Online, ช่องทางติดต่อหลังส่ง
content/ (ไฟล์อื่น)      ข้อความ สี คำถาม เกณฑ์ รางวัล Track
app/page.js             หน้าแรก
app/register/           หน้าสมัคร (Wizard.js คุมขั้นตอน, Stage.js คุมม้า)
lib/form-rules.js       กติกาตรวจข้อมูล (จำนวนคำ ลิงก์ อีเมล เบอร์โทร)
lib/draft.js            เก็บแบบร่างในเบราว์เซอร์
lib/registration-state.js  ตัดสินว่าอยู่ช่วงก่อนเปิด เปิดรับ หรือปิดแล้ว
app/globals.css         สไตล์หน้าแรก
app/register/register.css  สไตล์หน้าสมัคร
```

## เพิ่มช่องหรือเพิ่มขั้น

แก้ที่ `content/form.js` ที่เดียว: เพิ่ม 1 บรรทัดใน `fields` หรือเพิ่ม 1 ก้อนใน `form`
แถบขั้นตอน การตรวจข้อมูล และหน้าสรุปจะตามเอง

ชนิดช่องที่มี: `text`, `email`, `tel`, `pick`, `long` (จำกัดคำ), `drive` (ลิงก์ Google Drive), `clip` (ลิงก์วิดีโอ), `agree`

## ทดสอบ

```powershell
npm test
```

## ส่วน backend (ยังไม่ได้ต่อกับฟอร์มใหม่)

ไฟล์เชื่อมฐานข้อมูลและ Turnstile ยังอยู่ครบ แต่โครงตารางและการตรวจข้อมูลเป็น **ฟอร์มรุ่นเก่า**
(ยังไม่มีข้อความ 5 หัวข้อ ลิงก์สไลด์ ลิงก์วิดีโอ ปวช. หรือข้อมูลติดต่อรายคน)

```
db/schema.js, drizzle/       โครงตารางและ migration
db/index.js                  การต่อฐานข้อมูล
app/register/actions.js      รับข้อมูลฝั่ง server
app/register/Turnstile.js    กล่องตรวจบอท
lib/validation.js, turnstile.js, rate-limit.js, save-registration.js, preview.js
scripts/export-csv.js        ส่งออก CSV
```

ขั้นต่อไปเมื่อจะต่อ backend

- ออกแบบตารางใหม่ให้ตรง `content/form.js` และตรวจข้อมูลซ้ำที่ server ด้วย `lib/form-rules.js`
- สไลด์เป็นลิงก์ Google Drive จึงตรวจได้แค่รูปแบบลิงก์ ตรวจสิทธิ์การเปิดดู ชนิดไฟล์ และการแก้ไฟล์หลังปิดรับไม่ได้
- ส่งจาก `send()` ใน `app/register/Wizard.js` แล้วตั้ง `submitConnected = true` ใน `content/form.js`
- เลือกบริการส่งอีเมล ถ้าจะทำลิงก์กลับมาทำต่อข้ามเครื่อง

## ก่อนเปิดรับสมัครจริง

- [ ] ต่อ backend และทดสอบว่าข้อมูลถึงฐานข้อมูลจริง
- [ ] ใช้คีย์ Turnstile จริง และใส่ `TURNSTILE_HOSTNAME`
- [ ] เปลี่ยนรหัสผ่านทุกตัวและ `RATE_LIMIT_SALT`
- [ ] รันหลัง reverse proxy ที่มี HTTPS แล้วตั้ง `CLIENT_IP_HEADER`
- [ ] ไม่ใส่ `DATABASE_ADMIN_URL` ใน environment ของตัวเว็บ
- [ ] ใส่ข้อความขอความยินยอม (PDPA) ใน `content/register.js` และกำหนดว่าจะลบข้อมูลเมื่อไร
- [ ] ตั้งสำรองข้อมูลอัตโนมัติ
- [ ] แก้ข้อความในวงเล็บเหลี่ยมทั้งหมดใน `content/`
