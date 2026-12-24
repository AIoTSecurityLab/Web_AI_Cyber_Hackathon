# AI Cyber Hackathon — เว็บรับสมัคร

Next.js (JavaScript) + Postgres + Drizzle + Cloudflare Turnstile

> ฟอร์มบันทึกลงฐานข้อมูลได้แล้ว แต่ **ยังไม่พร้อมเปิดรับสมัครจริง** ดูรายการท้ายไฟล์
> วิธีรันอยู่ใน [README.md](README.md)

ตอน `npm run dev` ปุ่มสมัครเปิดให้ลองเสมอ แม้ยังไม่ถึงวันเปิดรับ
ดูช่วงอื่นได้ด้วย `http://localhost:3000/?state=before` หรือ `?state=closed`
ถ้ารัน `npm run build` แล้ว `npm start` จะยึดตามวันจริงใน `content/schedule.js`
และต้องตั้ง `TURNSTILE_HOSTNAME` กับคีย์ Turnstile จริง ไม่อย่างนั้นจะส่งไม่ได้

## อยากแก้อะไร แก้ที่ไหน

| เรื่อง | ไฟล์ | แก้แล้วต้องทำ |
|---|---|---|
| รหัสผ่าน ที่อยู่ฐานข้อมูล คีย์ Turnstile | `.env` | เปิดเว็บใหม่ (ถ้าเปลี่ยนรหัสฐานข้อมูล ต้องล้างข้อมูลด้วย) |
| ความยาวสูงสุด จำนวนครั้งกันยิงรัว | `lib/limits.js` | ถ้าแก้ความยาว: `npm run db:generate` แล้ว `npm run db:migrate` |
| โครงตาราง | `db/schema.js` | `npm run db:generate` แล้ว `npm run db:migrate` |
| ชั้นปี ชื่อ Track | `content/register.js` | `npm run db:generate` แล้ว `npm run db:migrate` |
| สิทธิ์ของตาราง | `drizzle/` (เพิ่ม migration ใหม่ ห้ามแก้ไฟล์เดิมหลังใช้จริง) | `npm run db:migrate` |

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
admin/                  หน้าแอดมิน แยกจากเว็บรับสมัคร (app.js ตรวจคนเข้า, views.js หน้าตา)
lib/limits.js           เพดานความยาวและกันยิงรัว
lib/form-rules.js       กติกาตรวจข้อมูล (จำนวนคำ ลิงก์ อีเมล เบอร์โทร)
lib/draft.js            เก็บแบบร่างในเบราว์เซอร์
install.sh              ติดตั้งและเปิดทั้งชุดบน Kali, Ubuntu, Debian
components/ScrollMotion.js  ทำให้ animation ตามการเลื่อนใช้ได้ในเบราว์เซอร์ที่ยังไม่รองรับ (ช่วงต้องตรงกับ globals.css)
lib/expiry.js           อายุของแบบร่างและรหัสกันส่งซ้ำ (7 วัน หรือถึงวันปิดรับ)
lib/registration-state.js  ตัดสินว่าอยู่ช่วงก่อนเปิด เปิดรับ หรือปิดแล้ว
app/globals.css         สไตล์หน้าแรก
app/register/register.css  สไตล์หน้าสมัคร
```

## เพิ่มช่องหรือเพิ่มขั้น

หน้าเว็บ: แก้ที่ `content/form.js` เพิ่ม 1 บรรทัดใน `fields` หรือเพิ่ม 1 ก้อนใน `form`
แถบขั้นตอน การตรวจข้อมูล และหน้าสรุปจะตามเอง
การบันทึก: ต้องเพิ่มคอลัมน์ใน `db/schema.js` และเพิ่มใน `lib/submission.js` ด้วย (`npm test` จะเตือนถ้าลืม)

ชนิดช่องที่มี: `text`, `email`, `tel`, `pick`, `long` (จำกัดคำ), `drive` (ลิงก์ Google Drive), `clip` (ลิงก์วิดีโอ), `agree`

## ทดสอบ

```powershell
npm test
```

## ตอนกดส่งเกิดอะไรขึ้น

```
app/register/actions.js     จุดเดียวที่รับข้อมูล: ช่วงเวลา → กันยิงรัว → ตรวจข้อมูล → Turnstile → บันทึก
lib/submission.js           ตรวจและจัดรูปข้อมูลฝั่ง server
lib/turnstile.js            ถาม Cloudflare ว่าไม่ใช่บอท
lib/rate-limit.js           กันยิงรัว
lib/save-registration.js    บันทึก 3 ตารางในครั้งเดียว และแปลข้อผิดพลาดข้อมูลซ้ำ
db/index.js                 การต่อฐานข้อมูล
db/schema.js, drizzle/      โครงตารางและ migration
db/init/01-roles.sql        สร้างบัญชี owner / app / reader
scripts/                    setup, db:check, db:show, export
lib/export.js               สร้าง CSV (ใช้ทั้งคำสั่ง export และหน้าแอดมิน)
Dockerfile, compose.server.yml  ชุดรันบนเซิร์ฟเวอร์ (DEPLOY.md)
```

สไลด์และวิดีโอเป็นลิงก์ ระบบตรวจได้แค่รูปแบบลิงก์ ตรวจสิทธิ์การเปิดดู ชนิดไฟล์ และการแก้ไฟล์หลังปิดรับไม่ได้

## ก่อนเปิดรับสมัครจริง

- [ ] ใช้คีย์ Turnstile จริง และใส่ `TURNSTILE_HOSTNAME`
- [ ] สุ่มรหัสผ่านและค่าลับชุดใหม่บนเซิร์ฟเวอร์ (ดู [DEPLOY.md](DEPLOY.md))
- [x] Docker ของตัวเว็บ โดยตัวเว็บได้เฉพาะรหัสบัญชี app
- [ ] รันหลัง reverse proxy ของแล็บที่มี HTTPS
- [ ] ใส่ข้อความขอความยินยอม (PDPA) ใน `content/register.js` และเปลี่ยน `consentVersion`
- [ ] สำรองข้อมูลอัตโนมัติ และลองกู้คืน
- [ ] สคริปต์ลบข้อมูลภายใน 15 พ.ค. 2570
- [ ] แก้ข้อความในวงเล็บเหลี่ยมทั้งหมดใน `content/`
