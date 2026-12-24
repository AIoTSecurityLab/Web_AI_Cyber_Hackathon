// หน้าแอดมิน:  npm run admin  แล้วเปิด http://localhost:4000
// บน Docker/เซิร์ฟเวอร์ ดูวิธีใน DEPLOY.md
import { buildCsv } from "../lib/export.js";
import { connect } from "../scripts/env.js";
import { createAdmin, MIN_PASSWORD } from "./app.js";
import { loadTeams } from "./data.js";

const sql = connect("DATABASE_READER_URL"); // บัญชีอ่านอย่างเดียว
const password = process.env.ADMIN_PASSWORD ?? "";
if (password.length < MIN_PASSWORD) {
  console.error(`ตั้ง ADMIN_PASSWORD อย่างน้อย ${MIN_PASSWORD} ตัวอักษรก่อน (ในไฟล์ .env หรือ .env.server)`);
  process.exit(1);
}

const port = Number(process.env.ADMIN_PORT) || 4000;
// รันตรงในเครื่องฟังเฉพาะเครื่องตัวเอง ส่วนใน Docker จำกัดด้วยการเปิดพอร์ตที่ 127.0.0.1
const bind = process.env.ADMIN_BIND || "127.0.0.1";

createAdmin({ password, load: () => loadTeams(sql), csv: (judges) => buildCsv(sql, judges) }).listen(port, bind, () =>
  console.log(`หน้าแอดมิน: http://localhost:${port}`),
);

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(0));
