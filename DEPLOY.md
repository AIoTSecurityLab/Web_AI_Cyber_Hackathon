# รันทั้งชุดใน Docker (เว็บ + ฐานข้อมูล)

ใช้ตอนขึ้นเซิร์ฟเวอร์ เครื่องนั้นต้องมีแค่ Docker (พร้อม Docker Compose) และ Git ไม่ต้องลง Node.js
ถ้ากำลังแก้โค้ดอยู่ ใช้ `npm run dev` ตาม [README.md](README.md) เหมือนเดิม สองแบบนี้เก็บข้อมูลแยกกัน

## เปิดครั้งแรก

**ทางลัดบน Ubuntu, Debian, Kali:** หลัง `git clone` สั่ง `bash install.sh` จะลง Docker และเปิดเว็บให้
ถ้าจะรับสมัครจริง ยังต้องแก้ค่า Turnstile ในตารางด้านล่างและต่อ reverse proxy เอง หรือจะทำเองทีละขั้นตามนี้

ต้อง push ไฟล์ชุดนี้ขึ้น GitHub ก่อน แล้วบนเซิร์ฟเวอร์พิมพ์

```bash
git clone -b backend-database-JJ-testing https://github.com/AIoTSecurityLab/Web_AI_Cyber_Hackathon.git
cd Web_AI_Cyber_Hackathon
docker run --rm -v "${PWD}:/app" -w /app node:24-alpine node scripts/setup-env.js --server
```

บรรทัดสุดท้ายสร้างไฟล์ `.env.server` พร้อมสุ่มรหัสผ่านให้ เปิดไฟล์นี้แล้วแก้

| ค่า | ใส่อะไร |
|---|---|
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | คีย์จริงจาก Cloudflare (เมนู Turnstile เพิ่มโดเมนของเว็บ) |
| `TURNSTILE_HOSTNAME` | โดเมนของเว็บ เช่น `hack.example.ac.th` |
| `REGISTRATION_TEST` | `true` ถ้าอยากลองสมัครก่อนวันเปิดรับ |

จากนั้นสั่ง

```bash
docker compose -f compose.server.yml --env-file .env.server up -d --build
```

ครั้งแรกใช้เวลาหลายนาที ระบบจะสร้างบัญชีฐานข้อมูลและตารางให้เอง
เว็บอยู่ที่ `http://127.0.0.1:3000` ของเครื่องนั้น และเปิดใหม่เองหลังรีบูต (ถ้า Docker ตั้งให้เริ่มพร้อมเครื่อง)

**เก็บไฟล์ `.env.server` ไว้ให้ดี** ถ้าหายหรือสร้างใหม่ รหัสจะไม่ตรงกับฐานข้อมูลเดิม

## ให้คนนอกเข้าได้ (สำหรับคนดูแล reverse proxy)

ตัวเว็บไม่มี HTTPS เอง ให้ reverse proxy ของแล็บรับ HTTPS แล้วส่งต่อมาที่พอร์ต 3000 (หรือเลข `WEB_PORT` ถ้าเปลี่ยน)
proxy ต้องส่ง header `Host` จริง และ `X-Forwarded-For` ตัวอย่างสำหรับ nginx

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $http_host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

- ใช้โดเมนหรือโดเมนย่อยของตัวเอง การวางใต้ path เช่น `/hack` ยังไม่รองรับ
- ถ้า proxy รันใน Docker หรืออยู่คนละเครื่อง จะเรียก `127.0.0.1` ไม่ถึง ต้องปรับ `WEB_BIND` หรือต่อ network เพิ่ม
- เซิร์ฟเวอร์ต้องต่อออกไป `challenges.cloudflare.com` ได้

## หน้าแอดมิน

ดูทีม สมาชิก และผลงาน กรองข้อมูล และดาวน์โหลด CSV ได้ ดูได้อย่างเดียว แก้หรือลบไม่ได้

**ตั้งรหัสครั้งแรก** เปิด `.env.server` แล้วเพิ่ม (หรือแก้) บรรทัดนี้ อย่างน้อย 12 ตัว ในรหัสห้ามมีเครื่องหมาย `'`

```
ADMIN_PASSWORD='รหัสของคุณ'
```

**เปิดใช้** (ถ้าเพิ่ง `git pull` หรือเพิ่งได้ไฟล์ชุดนี้ ให้สั่ง `up -d --build` ก่อนหนึ่งครั้ง)

```bash
docker compose -f compose.server.yml --env-file .env.server up -d admin
```

- เปลี่ยนพอร์ตได้ด้วย `ADMIN_PORT` ใน `.env.server` (ตัวอย่างด้านล่างใช้ 4000)
- เครื่องตัวเอง: เปิด http://localhost:4000
- บนเซิร์ฟเวอร์: ที่เครื่องของคุณพิมพ์ `ssh -L 4000:127.0.0.1:4000 ชื่อผู้ใช้@เซิร์ฟเวอร์` ค้างไว้ แล้วเปิด URL เดียวกัน

**ดูเสร็จแล้วปิด**

```bash
docker compose -f compose.server.yml --env-file .env.server stop admin
```

สิ่งที่ป้องกันไว้: เปิดได้เฉพาะในเครื่องเซิร์ฟเวอร์ ใส่ผิด 5 ครั้งล็อก 15 นาที ไม่ใช้ 30 นาทีต้องเข้าใหม่ และเว็บรับสมัครต่อมาหน้านี้ไม่ได้
**ห้าม** เปลี่ยนพอร์ตให้เปิดออกนอกเครื่องหรือให้ reverse proxy ส่งต่อ เพราะหน้านี้ไม่มี HTTPS ของตัวเอง
คนที่อ่าน `.env.server` ได้หรือมีสิทธิ์ใช้ Docker บนเครื่องนั้น เห็นข้อมูลได้อยู่แล้ว รหัสนี้กันได้เฉพาะคนอื่น

## คำสั่งที่ใช้บ่อย

ทุกคำสั่งขึ้นต้นด้วย `docker compose -f compose.server.yml --env-file .env.server`

| ต้องการ | ต่อท้ายด้วย |
|---|---|
| ดูสถานะ | `ps` |
| ดู log ของเว็บ | `logs web` |
| ดูรายชื่อทีม | `run --rm tools` |
| CSV ฉบับผู้จัด | `run --rm tools npm run export` |
| CSV ฉบับกรรมการ | `run --rm tools npm run export -- --judges` |
| ตรวจสิทธิ์ฐานข้อมูล | `run --rm tools npm run db:check` |
| ใช้ค่าใหม่หลังแก้ `.env.server` | `up -d` |
| อัปเดตเว็บหลัง `git pull` | `up -d --build` |
| หยุดทั้งหมด (ข้อมูลยังอยู่) | `--profile admin down` |

ไฟล์ CSV อยู่ในโฟลเดอร์ `exports` มีข้อมูลส่วนบุคคล อย่าส่งต่อโดยไม่จำเป็น

## ก่อนเปิดรับจริง

ล้างใบสมัครที่ใช้ทดลอง คำสั่งนี้ **ลบข้อมูลทั้งหมด ห้ามใช้หลังเปิดรับแล้ว**

```bash
docker compose -f compose.server.yml --env-file .env.server --profile admin down -v
docker compose -f compose.server.yml --env-file .env.server up -d
```

แล้วลบ `true` ออกจาก `REGISTRATION_TEST` (ถ้าลืม ระบบก็เลิกใช้ค่านี้เองตั้งแต่วันเปิดรับ)

ยังไม่มีระบบสำรองข้อมูลอัตโนมัติ ต้องทำก่อนเปิดรับจริง

## ลองในเครื่องตัวเองก่อน (Windows)

เปิด Docker Desktop หยุด `npm run dev` ก่อนเพราะใช้พอร์ต 3000 เหมือนกัน
เปิด PowerShell ในโฟลเดอร์โปรเจกต์ ใส่ `REGISTRATION_TEST=true` หลังสร้าง `.env.server` แล้วใช้คำสั่งเดียวกับด้านบน
(ไม่ต้อง clone ใหม่) เสร็จแล้วเปิด http://localhost:3000/register
