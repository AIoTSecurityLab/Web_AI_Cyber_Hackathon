// ตัวเว็บแอดมิน: ตรวจคนเข้า แล้วแสดงข้อมูลแบบอ่านอย่างเดียว
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { filterMembers, filterTeams } from "./data.js";
import { loginPage, membersPage, messagePage, teamPage, teamsPage } from "./views.js";

export const MIN_PASSWORD = 12;
const IDLE_MS = 30 * 60_000; // ไม่ได้ใช้ 30 นาที ต้องเข้าใหม่
const MAX_MS = 8 * 3600_000; // เข้าครั้งหนึ่งใช้ได้ไม่เกิน 8 ชั่วโมง
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60_000; // ใส่ผิดครบ 5 ครั้ง ล็อก 15 นาที

// รับเฉพาะคนที่เปิดผ่านชื่อในเครื่อง กันเว็บอื่นหลอกเบราว์เซอร์ให้มาอ่าน (DNS rebinding)
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

const HEADERS = {
  "Content-Security-Policy": "default-src 'none'; style-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "same-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Cache-Control": "no-store",
};

const fonts = new Set(["thai-400", "thai-600", "latin-400", "latin-600"].map((x) => `anuphan-${x}-normal.woff2`));
const fontDir = new URL("../node_modules/@fontsource/anuphan/files/", import.meta.url);
const digest = (text) => createHash("sha256").update(text).digest();

function hostOk(host) {
  try {
    return LOCAL_HOSTS.includes(new URL(`http://${host}`).hostname);
  } catch {
    return false;
  }
}

async function readForm(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 4096) throw Object.assign(new Error("too large"), { status: 413 });
  }
  return new URLSearchParams(body);
}

/**
 * load()      คืนรายการทีมทั้งหมด
 * csv(judges) คืน { csv, name }
 */
export function createAdmin({ password, load, csv, now = Date.now, log = console.log }) {
  if (!password || password.length < MIN_PASSWORD) {
    throw new Error(`ADMIN_PASSWORD ต้องยาวอย่างน้อย ${MIN_PASSWORD} ตัวอักษร`);
  }
  const expected = digest(password);
  const sessions = new Map();
  let fails = 0;
  let lockedUntil = 0;

  const send = (res, status, body, type = "text/html; charset=utf-8", extra = {}) => {
    res.writeHead(status, { ...HEADERS, "Content-Type": type, ...extra });
    res.end(body);
  };
  const redirect = (res, to, extra = {}) => {
    res.writeHead(303, { ...HEADERS, Location: to, ...extra });
    res.end();
  };
  const cookie = (value, maxAge) => `admin_session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
  const tokenOf = (req) => /(?:^|;\s*)admin_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie ?? "")?.[1];

  function signedIn(req) {
    const token = tokenOf(req);
    const session = token && sessions.get(token);
    if (!session) return false;
    if (now() - session.seen > IDLE_MS || now() - session.created > MAX_MS) {
      sessions.delete(token);
      return false;
    }
    session.seen = now();
    return true;
  }

  async function login(req, res) {
    const given = (await readForm(req)).get("password") ?? "";
    if (now() < lockedUntil) return send(res, 429, loginPage("ใส่ผิดหลายครั้ง รอ 15 นาทีแล้วลองใหม่"));
    if (!timingSafeEqual(digest(given), expected)) {
      log("admin: login failed");
      if (++fails >= MAX_FAILS) {
        lockedUntil = now() + LOCK_MS;
        fails = 0;
      }
      return send(res, 401, loginPage("รหัสผ่านไม่ถูกต้อง"));
    }
    fails = 0;
    const token = randomBytes(32).toString("hex");
    sessions.set(token, { created: now(), seen: now() });
    log("admin: login ok");
    return redirect(res, "/", { "Set-Cookie": cookie(token, MAX_MS / 1000) });
  }

  async function handle(req, res) {
    const host = req.headers.host ?? "";
    if (!hostOk(host)) return send(res, 403, "forbidden", "text/plain");
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname;

    if (req.method === "POST") {
      // ฟอร์มต้องส่งมาจากหน้าแอดมินเอง
      const { origin } = req.headers;
      if (origin && origin !== `http://${host}`) return send(res, 403, "forbidden", "text/plain");
      if (path === "/login") return login(req, res);
      if (path === "/logout") {
        sessions.delete(tokenOf(req));
        return redirect(res, "/login", { "Set-Cookie": cookie("", 0) });
      }
      return send(res, 405, "method not allowed", "text/plain");
    }
    if (req.method !== "GET") return send(res, 405, "method not allowed", "text/plain");

    // ไฟล์หน้าตา ไม่มีข้อมูล
    if (path === "/style.css") return send(res, 200, await readFile(new URL("style.css", import.meta.url)), "text/css; charset=utf-8");
    const font = path.startsWith("/font/") && path.slice(6);
    if (font && fonts.has(font)) return send(res, 200, await readFile(new URL(font, fontDir)), "font/woff2");

    if (path === "/login") return send(res, 200, loginPage());
    if (!signedIn(req)) return redirect(res, "/login");

    const exported = /^\/export\/(organizer|judges)\.csv$/.exec(path)?.[1];
    if (exported) {
      const file = await csv(exported === "judges");
      log(`admin: export ${exported}`);
      return send(res, 200, file.csv, "text/csv; charset=utf-8", { "Content-Disposition": `attachment; filename="${file.name}"` });
    }

    const f = Object.fromEntries(["q", "track", "grade", "school"].map((k) => [k, (url.searchParams.get(k) ?? "").slice(0, 200)]));
    if (path === "/" || path === "/members") {
      const teams = await load();
      return send(res, 200, path === "/" ? teamsPage(teams, filterTeams(teams, f), f) : membersPage(teams, filterMembers(teams, f), f));
    }
    const reference = /^\/team\/([A-Z0-9]{8})$/.exec(path)?.[1];
    const team = reference && (await load()).find((t) => t.reference === reference);
    if (team) return send(res, 200, teamPage(team));
    return send(res, 404, messagePage("ไม่พบหน้านี้", "ตรวจที่อยู่อีกครั้ง"));
  }

  return createServer((req, res) => {
    handle(req, res).catch((error) => {
      log(`admin: error ${error.code ?? error.message}`); // ไม่พิมพ์ข้อมูลผู้สมัครลง log
      if (res.headersSent) return res.end();
      send(res, error.status ?? 500, messagePage("ระบบขัดข้อง", "ดู log ของแอดมิน แล้วลองใหม่"));
    });
  });
}
