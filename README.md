# AI Cyber Hackathon

เว็บข้อมูลการแข่งขันและหน้าสมัครรอบ Online จัดโดย AI Cyber Security Lab, KMITL

คู่มือนี้ถือว่า **เครื่องยังไม่มีโปรแกรมอะไรเลย** ทำตามทีละขั้น อย่าข้าม

- **ส่วนที่ 1** ลองใช้เว็บในเครื่องตัวเอง (ลงแค่ Git กับ Docker Desktop) ส่วนใหญ่ทำแค่ส่วนนี้พอ
- **ส่วนที่ 2** สำหรับคนที่จะแก้โค้ด (ลง Node.js เพิ่ม)

---

## ส่วนที่ 1: ลองใช้เว็บ (Windows)

ใช้ Mac หรือ Linux ดู [หัวข้อด้านล่าง](#ใช้-mac-หรือ-linux)

วิธีใช้คำสั่ง: คัดลอก **ทีละบรรทัด** ไปวางใน PowerShell (คลิกขวาเพื่อวาง) กด Enter แล้วรอจนเสร็จก่อนพิมพ์บรรทัดต่อไป

### ขั้นที่ 0: เช็กเครื่อง

| ต้องมี | วิธีดู |
|---|---|
| Windows 11 (23H2 ขึ้นไป) หรือ Windows 10 (22H2) | กด `Win + R` พิมพ์ `winver` |
| RAM 8 GB ขึ้นไป | Settings → System → About |
| พื้นที่ว่างประมาณ 10 GB | เปิด File Explorer ดูไดรฟ์ C: |
| Virtualization เปิดอยู่ | Task Manager → Performance → CPU → บรรทัด Virtualization ต้องเป็น `Enabled` |
| อินเทอร์เน็ต | ต้องใช้ทั้งตอนติดตั้งและตอนกดส่งใบสมัคร |

ถ้า Virtualization เป็น `Disabled` ต้องเข้า BIOS ไปเปิด (ค้นด้วยชื่อรุ่นเครื่อง + "enable virtualization")

### ขั้นที่ 1: เปิด PowerShell แบบผู้ดูแล

กดปุ่ม Windows พิมพ์ `powershell` → คลิกขวาที่ Windows PowerShell → **Run as administrator** → Yes

แล้วเช็กว่ามีตัวติดตั้งโปรแกรมของ Windows

```powershell
winget --version
```

ต้องขึ้นเลขรุ่น ถ้าไม่รู้จักคำสั่ง ให้ลง **App Installer** จาก Microsoft Store ก่อน

### ขั้นที่ 2: ลง WSL (ตัวที่ Docker ต้องใช้)

```powershell
wsl --install --no-distribution
wsl --update
```

เสร็จแล้ว **รีสตาร์ตเครื่อง**

### ขั้นที่ 3: ลง Git และ Docker Desktop

เปิด PowerShell แบบผู้ดูแลอีกครั้ง (ตามขั้นที่ 1)

```powershell
winget install --id Git.Git -e
winget install --id Docker.DockerDesktop -e
```

ถ้าถามให้ยอมรับเงื่อนไข พิมพ์ `Y` แล้ว Enter เสร็จแล้ว **รีสตาร์ตเครื่องอีกครั้ง**

### ขั้นที่ 4: เปิด Docker Desktop และตรวจว่าพร้อม

1. เปิดโปรแกรม **Docker Desktop** จากเมนู Start
2. กด Accept เงื่อนไข ถ้าให้สมัครบัญชีกดข้าม (Skip) ได้
3. รอจนมุมซ้ายล่างขึ้นว่า **Engine running** และ **เปิดค้างไว้**

เปิด PowerShell ใหม่แบบ **ธรรมดา** (ไม่ต้อง Run as administrator) แล้วเช็ก

```powershell
git --version
docker --version
docker compose version
docker run --rm hello-world
```

สามบรรทัดแรกต้องขึ้นเลขรุ่น บรรทัดสุดท้ายต้องมีคำว่า `Hello from Docker!`

### ขั้นที่ 5: โหลดโปรเจกต์

```powershell
cd $HOME
git clone -b backend-database-JJ-testing https://github.com/AIoTSecurityLab/Web_AI_Cyber_Hackathon.git
cd Web_AI_Cyber_Hackathon
```

ถ้ามีหน้าต่างให้ล็อกอิน GitHub ให้ล็อกอินด้วยบัญชีที่มีสิทธิ์เข้า repo นี้

### ขั้นที่ 6: สร้างไฟล์ตั้งค่า

```powershell
docker run --rm -v "${PWD}:/app" -w /app node:24-alpine node scripts/setup-env.js --server
```

ต้องขึ้นว่า `สร้าง .env.server แล้ว` (ข้อความต่อท้ายให้ดู DEPLOY.md ไม่ต้องสนใจ ทำคู่มือนี้ต่อได้เลย) ไฟล์นี้มีรหัสผ่านที่สุ่มให้ **ห้ามส่งให้คนอื่น** ทำขั้นนี้ครั้งเดียว

### ขั้นที่ 7: แก้ไฟล์ตั้งค่า

```powershell
notepad .env.server
```

หา 2 บรรทัดนี้แล้วเติมค่า (ห้ามเว้นวรรคหน้าหลังเครื่องหมาย `=`)

```
REGISTRATION_TEST=true
ADMIN_PASSWORD='รหัสแอดมินของคุณ'
```

- `REGISTRATION_TEST=true` เปิดให้ลองสมัครก่อนวันเปิดรับ
- `ADMIN_PASSWORD` ตั้งเอง **อย่างน้อย 12 ตัว** ต้องมี `' '` ครอบ และในรหัสห้ามมี `'`

กด `Ctrl + S` แล้วปิด Notepad

### ขั้นที่ 8: เปิดเว็บ

```powershell
docker compose -f compose.server.yml --env-file .env.server up -d --build
```

ครั้งแรกใช้เวลาหลายนาที เสร็จแล้วเช็ก

```powershell
docker compose -f compose.server.yml --env-file .env.server ps
```

ต้องเห็น `db` และ `web` สถานะ `Up` และ `(healthy)` (ถ้าขึ้น `starting` รอสักครู่แล้วพิมพ์ใหม่)

### ขั้นที่ 9: ลองสมัคร

เปิดเบราว์เซอร์ไปที่ http://localhost:3000/register กรอกจนจบแล้วกดส่ง ต้องได้ **รหัสใบสมัคร**

ใช้ข้อมูลสมมติ ไม่ต้องใส่ข้อมูลจริงของใคร

> วิธีทดลองนี้ใช้คีย์ทดสอบของ Cloudflare ใช้ได้ **ก่อนวันที่ 5 ม.ค. 2570** เท่านั้น ตั้งแต่วันเปิดรับต้องใส่คีย์ Turnstile จริง ดู [DEPLOY.md](DEPLOY.md)

### ขั้นที่ 10: ดูข้อมูลที่สมัครเข้ามา

หน้าแอดมิน

```powershell
docker compose -f compose.server.yml --env-file .env.server up -d admin
```

เปิด http://localhost:4000 ใส่รหัสจากขั้นที่ 7

หรือดูใน PowerShell และส่งออกเป็น CSV (ไฟล์อยู่ในโฟลเดอร์ `exports`)

```powershell
docker compose -f compose.server.yml --env-file .env.server run --rm tools
docker compose -f compose.server.yml --env-file .env.server run --rm tools npm run export
docker compose -f compose.server.yml --env-file .env.server run --rm tools npm run export -- --judges
```

บรรทัดสุดท้ายคือฉบับกรรมการ ไม่มีชื่อสมาชิก อีเมล เบอร์โทร

---

## หลังติดตั้งแล้ว

ทุกครั้งต้องเปิด Docker Desktop ก่อน แล้วเข้าโฟลเดอร์

```powershell
cd $HOME\Web_AI_Cyber_Hackathon
```

**เปิดเว็บ**

```powershell
docker compose -f compose.server.yml --env-file .env.server up -d
```

**หยุด** (ข้อมูลยังอยู่)

```powershell
docker compose -f compose.server.yml --env-file .env.server --profile admin down
```

**อัปเดตเป็นโค้ดล่าสุด**

```powershell
git pull
docker compose -f compose.server.yml --env-file .env.server up -d --build
```

**ลบข้อมูลทั้งหมด** (กู้คืนไม่ได้ ห้ามใช้หลังเปิดรับสมัครจริง)

```powershell
docker compose -f compose.server.yml --env-file .env.server --profile admin down -v
```

---

## ติดปัญหา

| อาการ | วิธีแก้ |
|---|---|
| `git` หรือ `docker` ไม่รู้จักคำสั่ง | ปิด PowerShell แล้วเปิดใหม่ ถ้ายังไม่ได้ให้รีสตาร์ตเครื่อง |
| Docker Desktop ฟ้องเรื่อง WSL หรือ virtualization | สั่ง `wsl --update` แล้วเช็ก Virtualization ตามขั้นที่ 0 |
| `failed to connect to the docker API` | ยังไม่ได้เปิด Docker Desktop หรือยังไม่ขึ้น Engine running |
| ขั้นที่ 6 ฟ้องเรื่อง volume หรือ path | ต้องใช้ PowerShell ไม่ใช่ Command Prompt |
| ขั้นที่ 6 ยังไม่ผ่าน | สั่ง `winget install --id OpenJS.NodeJS.LTS -e` เปิด PowerShell ใหม่ เข้าโฟลเดอร์โปรเจกต์ แล้วสั่ง `node scripts/setup-env.js --server` |
| ขึ้นว่า `ไม่พบค่าใน .env.server` | ไฟล์ว่างหรือยังไม่ได้สร้าง ทำขั้นที่ 6 ใหม่ |
| พอร์ต 3000 ถูกใช้อยู่ | ปิดโปรแกรมที่ใช้อยู่ หรือแก้ `WEB_PORT` ใน `.env.server` แล้วเปิดเว็บตามพอร์ตใหม่ |
| หน้าแอดมินไม่ขึ้น | รหัสต้องยาว 12 ตัวขึ้นไปและมี `' '` ครอบ ดูสาเหตุด้วย `docker compose -f compose.server.yml --env-file .env.server logs admin` |
| ส่งแล้วขึ้น "ระบบขัดข้อง" | ดูด้วย `docker compose -f compose.server.yml --env-file .env.server logs web` |
| `password authentication failed` | `.env.server` ไม่ตรงกับฐานข้อมูลเดิม ถ้าเป็นข้อมูลทดลอง ให้ลบข้อมูลทั้งหมดแล้วเปิดใหม่ |

---

## ใช้ Mac หรือ Linux

### Kali, Ubuntu, Debian (มีสคริปต์ทำให้หมด)

สคริปต์จะเช็กเครื่อง ลง Docker สร้างรหัสผ่าน เปิดเว็บ และตรวจผลให้ ระหว่างทางมีคำถามให้ตอบไม่กี่ข้อ

```bash
sudo apt update && sudo apt install -y git
git clone -b backend-database-JJ-testing https://github.com/AIoTSecurityLab/Web_AI_Cyber_Hackathon.git
cd Web_AI_Cyber_Hackathon
bash install.sh
```

- ถ้าพอร์ต 3000 หรือ 4000 มีโปรแกรมอื่นใช้อยู่ สคริปต์จะถามว่าจะใช้พอร์ตว่างแทนไหม และจำไว้ใน `.env.server`
- ไม่ต้องใส่ `sudo` หน้า `bash` สคริปต์จะขอรหัสผ่านเองเมื่อจำเป็น
- ถ้าติดตรงไหน แก้ตามที่บอกแล้วรันใหม่ได้ รหัสและข้อมูลเดิมไม่หาย
- อัปเดตเป็นโค้ดล่าสุด: `git pull` แล้ว `bash install.sh`
- ถ้าเป็น VM ให้ RAM 4 GB และดิสก์ว่าง 10 GB ขึ้นไป

### Mac

สั่ง `xcode-select --install` (ได้ Git) แล้วโหลด [Docker Desktop](https://www.docker.com/products/docker-desktop/) มาติดตั้ง จากนั้นทำขั้นที่ 5 ถึง 10 เหมือน Windows โดยเปลี่ยน `notepad` เป็น `nano`

---

## ส่วนที่ 2: สำหรับคนที่จะแก้โค้ด

ทำส่วนที่ 1 ถึงขั้นที่ 5 ก่อน ถ้าเปิดเว็บจากส่วนที่ 1 ค้างอยู่ ให้หยุดก่อน (ใช้พอร์ต 3000 เหมือนกัน)

ลง Node.js แล้ว **เปิด PowerShell ใหม่**

```powershell
winget install --id OpenJS.NodeJS.LTS -e
```

เข้าโฟลเดอร์โปรเจกต์แล้วพิมพ์ทีละบรรทัด

```powershell
cd $HOME\Web_AI_Cyber_Hackathon
npm.cmd install
npm.cmd run setup        # สร้างไฟล์ .env และสุ่มรหัสผ่านให้ (ทำครั้งเดียว)
npm.cmd run db:up        # เปิดฐานข้อมูล
npm.cmd run db:migrate   # สร้างตาราง
npm.cmd run db:check     # ตรวจสิทธิ์ ต้องขึ้น "ผ่าน" ทุกบรรทัด
npm.cmd run dev          # เปิดเว็บ
```

เปิด http://localhost:3000 แก้โค้ดแล้วหน้าเว็บเปลี่ยนตาม หยุดด้วย `Ctrl + C`

ครั้งต่อไปสั่งแค่ `npm.cmd run db:up` และ `npm.cmd run dev`

| ต้องการ | คำสั่ง |
|---|---|
| รายชื่อทีม | `npm.cmd run db:show` |
| CSV ผู้จัด / กรรมการ | `npm.cmd run export` / `npm.cmd run export -- --judges` |
| หน้าแอดมิน | ใส่ `ADMIN_PASSWORD` ใน `.env` แล้ว `npm.cmd run admin` |
| หยุดฐานข้อมูล | `npm.cmd run db:down` |

ข้อมูลของส่วนที่ 2 **แยกคนละชุด** กับส่วนที่ 1

(Mac / Linux ใช้ `npm` แทน `npm.cmd`)

---

## เอกสารอื่น

- [DEPLOY.md](DEPLOY.md) ขึ้นเซิร์ฟเวอร์จริง
- [NOTES.md](NOTES.md) โครงสร้างไฟล์และการแก้ไข
- [DATABASE.md](DATABASE.md) ฐานข้อมูลและความปลอดภัย
