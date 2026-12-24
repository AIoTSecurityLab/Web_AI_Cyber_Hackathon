// สร้างไฟล์ตั้งค่าพร้อมสุ่มรหัสผ่านให้
//   npm run setup                        ได้ .env (พัฒนาในเครื่อง)
//   node scripts/setup-env.js --server   ได้ .env.server (ชุด Docker ดู DEPLOY.md)
import { randomBytes } from "node:crypto";
import { chownSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";

// ต้นแบบของ .env.server (แบบพัฒนาในเครื่องใช้ .env.example)
const SERVER_TEMPLATE = `# ค่าสำหรับชุด server (compose.server.yml) ดู DEPLOY.md
# ไฟล์นี้ห้ามส่งขึ้น git หรือส่งให้คนอื่น

# ---------- ต้องแก้ก่อนเปิดจริง ----------
# คีย์จาก Cloudflare Turnstile (ค่าที่ให้มาเป็นคีย์ทดสอบ ผ่านเสมอ)
TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
# โดเมนของเว็บ ไม่ต้องมี https:// เช่น hack.example.ac.th
TURNSTILE_HOSTNAME=

# ใส่ true เพื่อทดลองสมัครก่อนวันเปิดรับ (ไม่มีผลตั้งแต่วันเปิดรับเป็นต้นไป)
REGISTRATION_TEST=

# ---------- การต่อกับ reverse proxy ----------
# header ที่ proxy ใส่ IP ผู้ใช้มาให้
CLIENT_IP_HEADER=x-forwarded-for
# เว็บฟังที่ไหน: 127.0.0.1 = เฉพาะในเครื่องนี้
WEB_BIND=127.0.0.1
WEB_PORT=3000

# ---------- หน้าแอดมิน ----------
# ตั้งรหัสเอง อย่างน้อย 12 ตัว ใส่ระหว่างเครื่องหมาย ' ' และในรหัสห้ามมีเครื่องหมาย '
ADMIN_PASSWORD=''
# พอร์ตหน้าแอดมิน (เปิดได้เฉพาะในเครื่องนี้)
ADMIN_PORT=4000

# ---------- สุ่มให้อัตโนมัติ ไม่ต้องแก้ ----------
DB_SUPERUSER_PASSWORD=change_me_super
DB_OWNER_PASSWORD=change_me_owner
DB_APP_PASSWORD=change_me_app
DB_READER_PASSWORD=change_me_reader
# ใช้สร้างรหัสใบสมัคร ตั้งแล้วอย่าเปลี่ยนระหว่างเปิดรับ
REFERENCE_SECRET=change_me_reference
RATE_LIMIT_SALT=change_me_salt
# เจ้าของไฟล์ CSV ที่ส่งออก (Linux)
TOOLS_UID=1000
TOOLS_GID=1000
`;

const server = process.argv.includes("--server");
const target = server ? ".env.server" : ".env";

// ไฟล์ที่มีรหัสอยู่แล้วไม่เขียนทับ ส่วนไฟล์เปล่า (เช่นที่ Notepad สร้างให้) ถือว่ายังไม่มี
const old = existsSync(target) ? readFileSync(target, "utf8") : "";
if (/^DB_SUPERUSER_PASSWORD=/m.test(old)) {
  console.log(`มีไฟล์ ${target} อยู่แล้ว ไม่เขียนทับ`);
  process.exit(0);
}
if (old.trim()) {
  renameSync(target, `${target}.old`);
  console.log(`พบ ${target} ที่ยังไม่มีรหัส เปลี่ยนชื่อเป็น ${target}.old`);
}

const secrets = new Map();
let text = (server ? SERVER_TEMPLATE : readFileSync(".env.example", "utf8")).replace(/change_me_[a-z]+/g, (name) => {
  if (!secrets.has(name)) secrets.set(name, randomBytes(24).toString("hex"));
  return secrets.get(name);
});

// เจ้าของโฟลเดอร์โปรเจกต์ (บน Linux ใช้กับไฟล์ที่สร้างผ่าน Docker)
const owner = statSync(".");
if (server && owner.uid !== 0) {
  text = text.replace(/^TOOLS_UID=.*$/m, `TOOLS_UID=${owner.uid}`).replace(/^TOOLS_GID=.*$/m, `TOOLS_GID=${owner.gid}`);
}
writeFileSync(target, text, { mode: 0o600 });

if (server) {
  mkdirSync("exports", { recursive: true });
  // ถ้าสคริปต์รันด้วย root ให้คืนความเป็นเจ้าของ ไม่อย่างนั้นจะเปิดไฟล์ไม่ได้
  if (process.getuid?.() === 0) {
    chownSync(target, owner.uid, owner.gid);
    chownSync("exports", owner.uid || 1000, owner.gid || 1000);
  }
  console.log("สร้าง .env.server แล้ว ทำต่อตาม DEPLOY.md");
} else {
  console.log("สร้าง .env แล้ว ต่อไปรัน: npm run db:up");
}
