"use client";

import { useEffect } from "react";

// เบราว์เซอร์ที่ยังไม่รองรับ animation-timeline (เช่น Firefox ก่อน 159, Safari ก่อน 26)
// ใช้ keyframes ชุดเดิมใน globals.css แล้วคำนวณความคืบหน้าจากการเลื่อนใส่ให้ในตัวแปร --at
// ช่วงของแต่ละตัวต้องตรงกับ animation-range ใน globals.css
export default function ScrollMotion() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;

    const hero = document.getElementById("top");
    const runner = document.querySelector(".run");
    const items = [];
    const add = (selector, root, subjectOf, from, to) =>
      root.querySelectorAll(selector).forEach((el, i) => items.push({ el, subject: subjectOf(el), from: from(i), to: to(i) }));
    const range = (kind, t) => () => [kind, t];
    const card = (el) => el.closest("article");
    add(".fr .roll, .fr .beam", document, card, range("entry", 0.3), range("entry", 1));
    add(".fr .enter, .fr .unroll", document, card, range("entry", 0.4), range("cover", 0.5));
    add(".big", document, (el) => el, range("entry", 0), range("cover", 0.45));
    document.querySelectorAll(".pk").forEach((pk) =>
      add("i", pk, () => pk, (i) => ["cover", (1 + 2 * i) / 100], (i) => ["cover", (3 + 2 * i) / 100]),
    );

    let frame = 0;
    const update = () => {
      frame = 0;
      const view = window.innerHeight;
      const next = [];
      if (hero) {
        const box = hero.getBoundingClientRect();
        next.push([hero, -box.top / (box.height - view)]);
      }
      if (runner) next.push([runner, window.scrollY / (document.documentElement.scrollHeight - view)]);
      for (const { el, subject, from, to } of items) {
        const box = subject.getBoundingClientRect();
        const height = subject.offsetHeight ?? box.height; // ไม่นับการย่อขยายจาก animation
        const seen = view - (box.top + box.height / 2 - height / 2);
        const at = ([kind, t]) => t * (kind === "entry" ? Math.min(height, view) : view + height);
        next.push([el, (seen - at(from)) / (at(to) - at(from))]);
      }
      for (const [el, progress] of next) el.style.setProperty("--at", Math.min(1, Math.max(0, progress || 0)).toFixed(4));
    };
    const schedule = () => (frame ||= requestAnimationFrame(update));

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return null;
}
