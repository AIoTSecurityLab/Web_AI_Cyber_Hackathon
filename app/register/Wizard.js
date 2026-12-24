"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { form, initialValues } from "@/content/form";
import { registerText, tracks } from "@/content/register";
import { dates } from "@/content/schedule";
import { site } from "@/content/site";
import { trackTopics } from "@/content/tracks";
import { clearDraft, hasDraft, loadDraft, saveDraft } from "@/lib/draft";
import { checkField, countWords, isPageDone, isShown } from "@/lib/form-rules";
import { clearSubmissionKey, dropExpiredKey, submissionKey } from "@/lib/submission-key";
import { register } from "./actions";
import Field from "./Field";
import Finish from "./Finish";
import { animate, calm, OUT, shake, shoot } from "./motion";
import SaveDialog from "./SaveDialog";
import Stage from "./Stage";
import Summary from "./Summary";
import Turnstile from "./Turnstile";

const pages = form;
const OPTIONAL_PARTS = ["leg3", "flag", "cloth", "rope"]; // ชิ้นที่แสดงเงาเฉพาะเมื่อมีช่องนั้นในฟอร์ม
const allFields = pages.flatMap((p) => p.fields);
const two = (n) => String(n).padStart(2, "0");

function Arrow() {
  return (
    <svg className="ar" viewBox="0 0 64 32" aria-hidden="true">
      <path className="sh" d="M4 16H56" />
      <path className="hd" d="M42 3 57 16 42 29" />
    </svg>
  );
}

// ชิ้นส่วนม้าที่ได้จากข้อมูลตอนนี้
function horseParts(values, reach, flying) {
  const byPart = {};
  pages.forEach((page, index) => {
    for (const field of page.fields) {
      if (!field.part) continue;
      (byPart[field.part] ??= []).push({ field, page, index });
    }
  });
  const parts = {};
  for (const [name, list] of Object.entries(byPart)) {
    const live = list.filter(({ field }) => isShown(field, values));
    const { field, index } = list[0];
    if (field.type === "long") {
      const words = countWords(values[field.id]);
      const past = index < reach;
      parts[name] = name === "body" || name === "neck" ? { words, past } : words > 0 && (words >= 15 || past);
    } else {
      parts[name] = live.length > 0 && live.every((x) => !checkField(x.field, values)) && !(flying && field.type === "drive");
    }
  }
  return parts;
}

export default function Wizard({ siteKey, preview }) {
  const [ready, setReady] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [nav, setNav] = useState({ cur: pages[0].id, from: null });
  const [leaving, setLeaving] = useState(null);
  const [far, setFar] = useState(0);
  const [returning, setReturning] = useState(false);
  const [resumed, setResumed] = useState(null);
  const [saving, setSaving] = useState(false); // ผู้กรอกกดบันทึกแล้ว
  const [savedAt, setSavedAt] = useState("");
  const [dialog, setDialog] = useState(null);
  const [flying, setFlying] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null); // คำตอบจากเซิร์ฟเวอร์เมื่อส่งสำเร็จ
  const [token, setToken] = useState(""); // จาก Turnstile
  const [attempt, setAttempt] = useState(0);
  const [problem, setProblem] = useState("");
  const sent = !!result;
  const wanted = useRef(null); // ช่องที่ต้องพาไปหลังเปลี่ยนหน้า
  const [say, setSay] = useState("");

  const stage = useRef(null);
  const sections = useRef({});
  const next = useRef(null);
  const wizard = useRef(null);
  const tick = useRef(null);
  const latest = useRef({});
  latest.current = { values, saving };

  const cur = nav.cur;
  const at = pages.findIndex((p) => p.id === cur);
  const page = pages[at];
  let firstBad = pages.findIndex((p) => !isPageDone(p, values));
  if (firstBad < 0) firstBad = pages.length - 1;
  const reach = Math.max(at, Math.min(far, firstBad));

  const stamp = () => {
    const t = new Date();
    setSavedAt(`${two(t.getHours())}:${two(t.getMinutes())}`);
    animate(tick.current, [{ strokeDashoffset: 30 }, { strokeDashoffset: 0 }], { duration: 420, easing: "ease-out" });
  };

  // เปิดหน้ามาแล้วมีแบบร่าง ให้พาไปขั้นที่ค้าง
  useEffect(() => {
    dropExpiredKey();
    const draft = hasDraft() ? loadDraft() : null;
    if (draft) {
      const v = { ...initialValues, ...draft };
      let n = pages.findIndex((p) => !isPageDone(p, v));
      if (n < 0) n = pages.length - 1;
      const left = pages.filter((p) => !p.end && !isPageDone(p, v)).length;
      const message = left ? `เหลืออีก ${left} ขั้น` : "เหลือแค่ตรวจและส่ง";
      setValues(v);
      setSaving(true);
      setFar(n);
      setNav({ cur: pages[n].id, from: null });
      setResumed({ page: pages[n].id, message });
      setSay(`กลับมาแล้ว ${message} ทำต่อที่ ${pages[n].title}`);
    }
    setReady(true);
  }, []);

  // บันทึกเองหลังหยุดพิมพ์ เมื่อผู้กรอกเปิดการบันทึกแล้ว
  useEffect(() => {
    if (!saving || !ready) return;
    const timer = setTimeout(() => {
      try {
        saveDraft(values);
        stamp();
      } catch {
        setSavedAt("");
        setDialog("failed");
        setSaving(false);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [values, saving, ready]);

  // ปิดหน้าก่อนครบเวลา ก็ยังเก็บสิ่งที่พิมพ์ล่าสุด
  useEffect(() => {
    const flush = () => {
      const now = latest.current;
      if (!now.saving) return;
      try {
        saveDraft(now.values);
      } catch {
        // หน้ากำลังปิด แจ้งอะไรไม่ได้แล้ว
      }
    };
    addEventListener("pagehide", flush);
    return () => {
      removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  // เลื่อนหน้าเปลี่ยนขั้น
  useLayoutEffect(() => {
    const { cur: to, from, back } = nav;
    if (!from) return;
    const a = sections.current[from];
    const b = sections.current[to];
    const d = back ? -1 : 1;
    a.inert = true;
    a.style.zIndex = 0;
    b.inert = false;
    b.style.zIndex = 1;
    const out = animate(a, [{ transform: "none" }, { transform: `translateX(${-105 * d}%)` }], {
      duration: 320,
      easing: "cubic-bezier(.5,0,.8,.4)",
      fill: "both",
    });
    const into = animate(b, [{ transform: `translateX(${105 * d}%)` }, { transform: "none" }], {
      duration: 480,
      delay: 90,
      easing: OUT,
      fill: "backwards",
    });
    const finish = () => {
      a.inert = false;
      setLeaving(null);
    };
    if (out) out.onfinish = () => {
      finish();
      out.cancel();
    };
    else finish();
    const top = wizard.current.getBoundingClientRect().top;
    if (scrollY > 0) scrollTo(0, innerWidth > 860 ? 0 : Math.max(0, scrollY + top));
    b.querySelector("h1").focus({ preventScroll: true });
    const jump = () => {
      if (!wanted.current) return;
      b.querySelector(`[data-f="${wanted.current}"] input, [data-f="${wanted.current}"] textarea`)?.focus();
      wanted.current = null;
    };
    if (into) into.onfinish = jump;
    else jump();
    return () => {
      a.inert = false;
      out?.cancel();
      into?.cancel();
    };
  }, [nav]);

  function show(id) {
    if (id === cur) return;
    const to = pages.findIndex((p) => p.id === id);
    if (pages[to].end) setReturning(false);
    setFar(Math.max(reach, to));
    setResumed(null);
    setToken("");
    setLeaving(cur);
    setNav({ cur: id, from: cur, back: to < at });
  }

  function refuse() {
    shake(next.current);
    stage.current?.refuse();
  }

  // แสดงข้อผิดพลาดของขั้นนี้ แล้วพาไปช่องแรกที่ผิด
  function validate(target) {
    const found = {};
    let first = null;
    for (const f of target.fields) {
      const message = checkField(f, values);
      found[f.id] = message;
      if (message && !first) first = f;
    }
    setErrors((old) => ({ ...old, ...found }));
    if (!first) return true;
    refuse();
    const box = sections.current[target.id].querySelector(`[data-f="${first.id}"]`);
    box.querySelector("input,textarea").focus();
    return false;
  }

  function change(field, value) {
    const v = { ...values, [field.id]: value };
    setValues(v);
    setErrors((old) => {
      if (!old[field.id]) return old;
      return { ...old, [field.id]: checkField(field, v) };
    });
    // ลิงก์สไลด์เพิ่งใช้ได้
    if (field.type === "drive" && !calm() && checkField(field, values) && !checkField(field, v)) {
      fly(document.getElementById(field.id));
    }
  }

  function blur(field) {
    if (values[field.id] && ["email", "tel", "drive", "clip"].includes(field.type)) {
      setErrors((old) => ({ ...old, [field.id]: checkField(field, values) }));
    }
  }

  // กระดาษบินจากช่องลิงก์ไปเป็นหัวม้า
  function fly(zone) {
    const from = zone.getBoundingClientRect();
    const to = stage.current.target();
    const paper = document.createElement("div");
    paper.className = "fly";
    zone.closest("#reg").append(paper);
    setFlying(true);
    const done = () => {
      paper.remove();
      setFlying(false);
    };
    const flight = animate(
      paper,
      [
        { transform: `translate(${from.left + from.width / 2 - 46}px,${from.top}px)` },
        { transform: `translate(${(from.left + to.left + to.width) / 2}px,${Math.min(from.top, to.top) + 20}px) rotate(-24deg)`, offset: 0.5 },
        { transform: `translate(${to.left + to.width * 0.5}px,${to.top + to.height * 0.44}px) rotate(-60deg) scale(.25)` },
      ],
      { duration: 620, easing: "cubic-bezier(.4,0,.5,1)" },
    );
    if (flight) flight.onfinish = flight.oncancel = done;
    else done();
  }

  function submit(event) {
    event.preventDefault();
    if (!ready || sending || !validate(page)) return;
    if (page.end) return send();
    shoot(next.current.querySelector(".ar"));
    if (returning) {
      const bad = pages.find((p) => !p.end && !isPageDone(p, values));
      return show(bad ? bad.id : "end");
    }
    show(pages[at + 1].id);
  }

  async function send() {
    const bad = pages.find((p) => !isPageDone(p, values));
    if (bad) return show(bad.id);
    if (!preview && !token) {
      setProblem("รอช่องยืนยันว่าไม่ใช่บอทให้ขึ้นเครื่องหมายถูกก่อน แล้วกดส่งอีกครั้ง");
      return refuse();
    }
    setSending(true);
    setProblem("");
    let reply;
    try {
      const owner = String(values.m1mail).trim().toLowerCase();
      reply = preview ? { ok: true } : await register({ values, token, submissionKey: submissionKey(owner) });
    } catch {
      reply = { ok: false, message: "ส่งไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง" };
    }
    if (!reply.ok) return reject(reply);

    const done = () => {
      // โหมดทดลองยังไม่ได้ส่งจริง จึงไม่ลบแบบร่างทิ้ง
      if (!preview) {
        setSaving(false);
        clearDraft();
        clearSubmissionKey();
      }
      setResult(reply);
      setSending(false);
    };
    const leave = stage.current.leave();
    if (leave) leave.onfinish = () => {
      done();
      leave.cancel();
    };
    else done();
  }

  // เซิร์ฟเวอร์ไม่รับ: บอกเหตุผล และพาไปช่องที่ผิด
  function reject(reply) {
    setSending(false);
    setToken("");
    setAttempt((n) => n + 1); // token ใช้ได้ครั้งเดียว ขอใหม่
    setProblem(reply.message);
    refuse();
    const found = reply.errors ?? {};
    setErrors((old) => ({ ...old, ...found }));
    const target = pages.find((p) => p.fields.some((f) => found[f.id]));
    if (target && !target.end) {
      wanted.current = target.fields.find((f) => found[f.id]).id;
      setReturning(true);
      show(target.id);
    }
  }

  function save() {
    if (!ready || sending) return;
    try {
      saveDraft(values);
      setSaving(true);
      stamp();
      setDialog("saved");
    } catch {
      setDialog("failed");
    }
  }

  function removeDraft() {
    setSaving(false);
    setSavedAt("");
    clearDraft();
    clearSubmissionKey();
    setDialog("removed");
  }

  const track = tracks.find((t) => t.value === values.track);
  const nextPage = pages[at + 1];
  const nextLabel = sending
    ? "กำลังส่ง…"
    : page.end
      ? "ส่งผลงาน"
      : returning
        ? "กลับไปตรวจ"
        : nextPage.end
          ? "ไปตรวจก่อนส่ง"
          : `ต่อไป ${nextPage.rail}`;
  const want = OPTIONAL_PARTS.filter((name) => allFields.some((f) => f.part === name && isShown(f, values)));

  return (
    <div
      className={`pg ${want.map((w) => `want-${w}`).join(" ")}`}
      id="reg"
      style={{ "--tk": track ? `var(--${track.color})` : "var(--lavender)" }}
    >
      <div className="hdr">
        <div className="rbar">
          <Link className="d" href="/">{site.name}</Link>
          <b className="on1">
            สมัครรอบ Online
            {preview && <span className="test">โหมดทดลอง</span>}
          </b>
          <span>
            {!sent && (
              <button type="button" id="sv" className={savedAt ? "ok" : undefined} onClick={save}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path ref={tick} d="M4 13 10 19 21 5" />
                </svg>
                <i>{savedAt ? `บันทึกแล้ว ${savedAt}` : "บันทึกไว้ทำต่อ"}</i>
              </button>
            )}
            <Link href="/">กลับหน้าแรก</Link>
          </span>
        </div>
        {!sent && (
          <ol className="rl" style={{ "--n": pages.length }}>
            {pages.map((p, i) => (
              <li key={p.id} className={i === at ? "on" : i < reach ? "dn" : ""}>
                <button
                  type="button"
                  style={{ "--k": i === at ? 0.5 : 1 }}
                  disabled={i > reach}
                  aria-label={`ขั้นที่ ${i + 1} จาก ${pages.length} ${p.rail}`}
                  aria-current={i === at ? "step" : undefined}
                  onClick={() => {
                    if (sending || (i > at && !validate(page))) return;
                    show(p.id);
                  }}
                >
                  {p.rail}
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {sent ? (
        <Finish team={values.team} track={values.track} reference={result.reference} repeat={result.repeat} preview={preview} />
      ) : (
        <div className="wz" ref={wizard}>
          <Stage
            ref={stage}
            note={resumed?.page === cur ? `กลับมาแล้ว\n${resumed.message}` : ""}
            parts={horseParts(values, reach, flying)}
            crew={values.size === "3 คน" ? 3 : 2}
            inspect={page.end && !sending}
          />
          <form id="rf" noValidate onSubmit={submit}>
            <div className="sts">
              {pages.map((p) => (
                <section
                  key={p.id}
                  className="st"
                  data-page={p.id}
                  hidden={p.id !== cur && p.id !== leaving}
                  ref={(node) => {
                    sections.current[p.id] = node;
                  }}
                >
                  {p.percent ? (
                    <>
                      <div className="hh">
                        <h1 className="d" tabIndex={-1}>{p.title}</h1>
                        <b className="d pct" aria-label={`คะแนน ${p.percent} เปอร์เซ็นต์`}>{p.percent}%</b>
                      </div>
                      <p className="lead">{p.english}</p>
                    </>
                  ) : (
                    <h1 className="d" tabIndex={-1}>{p.title}</h1>
                  )}
                  {p.id === "track" && <p className="lead">ปิดรับ {dates.closes}</p>}
                  {p.id === "prob" && (
                    <p className="tpc">{values.track ? `โจทย์ใน ${values.track} เช่น ${trackTopics[values.track].join(", ")}` : ""}</p>
                  )}
                  {p.end && <Summary pages={pages} values={values} onEdit={(id) => {
                    if (sending) return;
                    setReturning(true);
                    show(id);
                  }} />}
                  <div className="fs">
                    {p.fields.map((f) => (
                      <Field
                        key={f.id}
                        field={f}
                        value={values[f.id]}
                        error={errors[f.id]}
                        hidden={!isShown(f, values)}
                        onChange={(value) => change(f, value)}
                        onBlur={() => blur(f)}
                      />
                    ))}
                  </div>
                  {p.end && (
                    <div className="bot">
                      {!preview && cur === p.id && (
                        <Turnstile
                          siteKey={siteKey}
                          attempt={attempt}
                          onToken={(t) => {
                            setToken(t);
                            if (t) setProblem("");
                          }}
                          onError={() => setProblem("ตัวยืนยันกันบอททำงานไม่ได้ ตรวจอินเทอร์เน็ตหรือปิดตัวบล็อกโฆษณา แล้วโหลดหน้าใหม่")}
                        />
                      )}
                      <p className="e" role="alert">{problem}</p>
                    </div>
                  )}
                </section>
              ))}
            </div>
            <div className="ac">
              <button type="button" className="bk" aria-label="ย้อนกลับ" disabled={at === 0 || sending} onClick={() => show(pages[at - 1].id)}>
                <Arrow />
              </button>
              <button type="submit" className="nx" ref={next} disabled={!ready || sending}>
                <span>{nextLabel}</span>
                <Arrow />
              </button>
            </div>
          </form>
        </div>
      )}
      <p className="vh" role="status">{say}</p>
      <SaveDialog status={dialog} onClose={() => setDialog(null)} onRemove={removeDraft} />
      <noscript>
        <p className="shut">ต้องเปิด JavaScript เพื่อ{registerText.title}</p>
      </noscript>
    </div>
  );
}
