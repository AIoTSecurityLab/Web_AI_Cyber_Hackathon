"use client";

import { useEffect, useRef } from "react";
import { contacts } from "@/content/form";
import { dates } from "@/content/schedule";
import { gateScene } from "@/lib/art-register";
import { animate, OUT } from "./motion";

const HTML = { __html: gateScene };

export default function Finish({ team, track, reference, repeat, preview }) {
  const root = useRef(null);
  const title = useRef(null);

  useEffect(() => {
    title.current.focus({ preventScroll: true });
    scrollTo(0, 0);
    const node = root.current;
    const roll = { duration: 1700, easing: "cubic-bezier(.2,.7,.3,1)" };
    animate(node.querySelector(".gh2"), [{ transform: "translateX(900px)" }, { transform: "none" }], { ...roll, fill: "backwards" });
    node.querySelectorAll(".wh").forEach((w) => animate(w, [{ transform: "rotate(1100deg)" }, { transform: "none" }], roll));
    animate(
      node.querySelector(".pc"),
      [
        { transform: "translateY(0)" },
        { transform: "translateY(410px)", offset: 0.75 },
        { transform: "translateY(396px)", offset: 0.87 },
        { transform: "translateY(410px)" },
      ],
      { duration: 560, delay: 1650, easing: "cubic-bezier(.6,0,.9,.6)", fill: "backwards" },
    );
    node.querySelectorAll(".cn li").forEach((li, i) =>
      animate(li, [{ transform: "translateX(-110vw)" }, { transform: "none" }], {
        duration: 620,
        delay: 500 + i * 110,
        easing: OUT,
        fill: "backwards",
      }),
    );
  }, []);

  return (
    <div className="fin" ref={root}>
      <div className="ftx">
        <h1 className="d" tabIndex={-1} ref={title}>ส่งผลงานแล้ว</h1>
        {preview && <p className="note">โหมดทดลอง: ข้อมูลยังไม่ได้ส่งถึงผู้จัด</p>}
        {repeat && <p className="note">ระบบรับใบสมัครนี้ไว้ก่อนแล้ว การแก้ไขหลังจากนั้นไม่ถูกบันทึก</p>}
        <p>
          ทีม {team} ลงแข่งใน {track}
          {reference && <> รหัสใบสมัคร <b>{reference}</b> เก็บภาพหน้าจอนี้ไว้</>}
        </p>
        <p>ประกาศผลรอบ Online {dates.result} ทางอีเมลและในกลุ่มผู้สมัคร</p>
        <h2 className="d">ช่องทางติดต่อ</h2>
        <ul className="cn">
          {contacts.map((c) => (
            <li key={c.label} className={c.main ? "mn" : undefined}>
              <a {...(c.url ? { href: c.url, target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span>
                  <b>{c.label}</b>
                  {c.text}
                </span>
                <svg className="ar" viewBox="0 0 64 32" aria-hidden="true">
                  <path className="sh" d="M4 16H56" />
                  <path className="hd" d="M42 3 57 16 42 29" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <svg className="gt" viewBox="0 0 1200 430" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" dangerouslySetInnerHTML={HTML} />
    </div>
  );
}
