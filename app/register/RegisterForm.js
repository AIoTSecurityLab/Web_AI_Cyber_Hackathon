"use client";

import { useEffect, useRef, useState } from "react";
import { grades, maxMembers, minMembers, registerText, tracks } from "@/content/register";
import { limits, validateRegistration } from "@/lib/validation";
import { register } from "./actions";
import Turnstile from "./Turnstile";

const MISSING = "ยังกรอกไม่ครบหรือไม่ถูกต้อง ดูช่องที่มีแถบสีชมพู";

function read(form, count) {
  const data = new FormData(form);
  const get = (name) => data.get(name) ?? "";
  return {
    track: get("track"),
    team: get("team"),
    members: Array.from({ length: count }, (_, i) => ({
      name: get(`members.${i}.name`),
      school: get(`members.${i}.school`),
      grade: get(`members.${i}.grade`),
      email: get(`members.${i}.email`),
      phone: get(`members.${i}.phone`),
    })),
  };
}

function Field({ name, label, errors, ...props }) {
  const error = errors[name];
  return (
    <label>
      {label}
      <input name={name} className={error ? "bad" : undefined} aria-invalid={error ? true : undefined} {...props} />
      {error && <small>{error}</small>}
    </label>
  );
}

export default function RegisterForm({ siteKey }) {
  const [count, setCount] = useState(minMembers);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const form = useRef(null);
  const doneBox = useRef(null);
  const botFailed = () => setMessage("โหลดตัวยืนยันว่าไม่ใช่บอทไม่สำเร็จ ลองรีเฟรชหน้านี้");

  useEffect(() => {
    if (done) {
      window.scrollTo(0, 0);
      doneBox.current?.focus({ preventScroll: true });
    }
  }, [done]);

  // พาไปยังช่องแรกที่ผิด
  useEffect(() => {
    const first = Object.keys(errors)[0];
    if (!first) return;
    const el = form.current?.elements.namedItem(first);
    (el instanceof RadioNodeList ? el[0] : el)?.focus();
  }, [errors]);

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const payload = read(form.current, count);
    const checked = validateRegistration(payload);
    if (!checked.ok) {
      setErrors(checked.errors);
      setMessage(MISSING);
      return;
    }
    setErrors({});
    setMessage("");
    setSending(true);
    let result;
    try {
      result = await register({ ...payload, turnstileToken: token });
    } catch {
      result = { ok: false, message: "ส่งไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่", errors: {} };
    }
    setSending(false);
    if (result.ok) {
      setDone({ ...checked.data, reference: result.reference, preview: result.preview });
      return;
    }
    setMessage(result.message);
    setErrors(result.errors ?? {});
    setToken("");
    setAttempt((n) => n + 1);
  }

  if (done) {
    const rows = [
      ["รหัสใบสมัคร", done.reference],
      ["Track", done.track],
      ["ชื่อทีม", done.team],
      ...done.members.map((m) => [`คนที่ ${m.position}`, `${m.name} ${m.grade} ${m.school}`]),
      ["ติดต่อ", `${done.members[0].email} ${done.members[0].phone}`],
    ];
    return (
      <div className="ok" ref={doneBox} tabIndex={-1}>
        <h2 className="d">{done.preview ? "กรอกครบแล้ว" : registerText.doneTitle}</h2>
        <dl className="sum">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>{done.preview ? "โหมดดูหน้าตา ยังไม่ได้บันทึกข้อมูล" : registerText.doneNote}</p>
      </div>
    );
  }

  return (
    // method="post" กันข้อมูลหลุดไปอยู่ใน URL ถ้ากดส่งก่อนหน้าเว็บโหลดเสร็จ
    <form ref={form} method="post" noValidate onSubmit={submit}>
      {message && (
        <p className="er" role="alert">{message}</p>
      )}

      <h2 className="d">เลือก 1 Track</h2>
      <div className={`tk${errors.track ? " bad" : ""}`} role="radiogroup" aria-label="Track">
        {tracks.map((t) => (
          <label key={t.value} style={{ "--c": `var(--${t.color})` }}>
            <input type="radio" name="track" value={t.value} />
            <span>
              <b>{t.value}</b>
              {t.tagline}
            </span>
          </label>
        ))}
      </div>

      <h2 className="d">ทีมของคุณ</h2>
      <Field name="team" label="ชื่อทีม" errors={errors} autoComplete="off" maxLength={limits.team} />

      {Array.from({ length: count }, (_, i) => {
        const key = `members.${i}`;
        return (
          <section className="mb" key={key}>
            <h3>{i === 0 ? "คนที่ 1 (หัวหน้าทีม)" : `คนที่ ${i + 1}`}</h3>
            <div className="g2">
              <Field name={`${key}.name`} label="ชื่อ-นามสกุล" errors={errors} autoComplete="off" maxLength={limits.name} />
              <Field name={`${key}.school`} label="โรงเรียน" errors={errors} autoComplete="off" maxLength={limits.school} />
              {i === 0 && (
                <>
                  <Field name={`${key}.email`} label="อีเมล" errors={errors} type="email" autoComplete="email" maxLength={limits.email} />
                  <Field name={`${key}.phone`} label="เบอร์โทร" errors={errors} type="tel" autoComplete="tel" maxLength={limits.phone} />
                </>
              )}
              <fieldset className={`gr${errors[`${key}.grade`] ? " bad" : ""}`}>
                <legend>ชั้น</legend>
                {grades.map((g) => (
                  <label key={g}>
                    <input type="radio" name={`${key}.grade`} value={g} />
                    <span>{g}</span>
                  </label>
                ))}
              </fieldset>
            </div>
            {i >= minMembers && i === count - 1 && (
              <button type="button" className="ln" onClick={() => setCount(count - 1)}>เอาคนที่ {i + 1} ออก</button>
            )}
          </section>
        );
      })}
      {count < maxMembers && (
        <button type="button" className="ln" onClick={() => setCount(count + 1)}>เพิ่มคนที่ {count + 1}</button>
      )}

      <Turnstile siteKey={siteKey} attempt={attempt} onToken={setToken} onError={botFailed} />
      <button className="sbm" type="submit" disabled={sending || !token}>
        {sending ? "กำลังส่ง…" : "ส่งใบสมัคร"}
      </button>
      <p className="nt">{registerText.consent}</p>
    </form>
  );
}
