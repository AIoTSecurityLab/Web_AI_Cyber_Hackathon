"use client";

import { forwardRef, memo, useEffect, useImperativeHandle, useRef } from "react";
import Lines from "@/components/Lines";
import { stageHorse } from "@/lib/art-register";
import { animate, OUT } from "./motion";

// สร้างครั้งเดียว ไม่ให้ React วาดทับชิ้นส่วนที่ประกอบไว้แล้ว
const HTML = { __html: stageHorse };
const Horse = memo(
  forwardRef(function Horse(_, ref) {
    return (
      <svg
        ref={ref}
        className="hs"
        viewBox="40 -6 730 732"
        role="img"
        aria-label="ม้าโทรจันที่ค่อยๆ ต่อขึ้นตามข้อมูลที่กรอก"
        dangerouslySetInnerHTML={HTML}
      />
    );
  }),
);

const PLANKS = { body: 7, neck: 8 };

// parts: { base: true, body: { words, past }, ... }
const Stage = forwardRef(function Stage({ note, parts, crew, inspect }, ref) {
  const svg = useRef(null);
  const cap = useRef(null);
  const full = useRef({});
  const q = (selector) => svg.current?.querySelector(selector);

  function thud(name) {
    if (name === "tail") {
      const turn = (deg, offset) => ({ transform: `rotate(${deg}deg)`, offset });
      animate(q(".p-tail"), [turn(-95), turn(14, 0.35), turn(-12, 0.58), turn(6, 0.8), { transform: "none" }], {
        duration: 950,
        easing: "ease-out",
      });
      return;
    }
    if (name === "flag") {
      animate(q(".flg"), [1, 0.72, 1.08, 0.86, 1].map((x) => ({ transform: `scaleX(${x})` })), {
        duration: 900,
        delay: 350,
        easing: "ease-in-out",
      });
    }
    animate(q(".rig"), [0, 7, -3, 0].map((y) => ({ transform: `translateY(${y}px)` })), {
      duration: 260,
      delay: 230,
      easing: "ease-out",
    });
  }

  function put(name, on) {
    const part = q(`[data-p="${name}"]`);
    if (!part || part.classList.contains("in") === on) return;
    part.classList.toggle("in", on);
    q(`[data-g="${name}"]`)?.classList.toggle("off", on);
    if (on && name !== "base") thud(name);
  }

  // ลำตัวและคอค่อยๆ เต็มตามจำนวนคำ
  function plank(name, { words, past }) {
    const rows = PLANKS[name];
    let n = words ? Math.min(rows, Math.ceil(words / (40 / rows))) : 0;
    if (words && past) n = rows;
    const fill = q(`[data-f="${name}"]`);
    if (!fill) return;
    fill.style.transform = `scaleY(${n / rows})`;
    q(`[data-p="${name}"]`).classList.toggle("in", n > 0);
    q(`[data-g="${name}"]`).classList.toggle("off", n === rows);
    if (n === rows && !full.current[name]) thud(name);
    full.current[name] = n === rows;
    if (name === "neck") q(".mane").classList.toggle("in", n === rows);
  }

  useEffect(() => {
    for (const [name, value] of Object.entries(parts)) {
      if (name in PLANKS) plank(name, value);
      else put(name, value);
    }
    [1, 2, 3].forEach((i) => {
      const head = q(`#cr${i}`);
      head.classList.toggle("in", i <= crew);
      head.style.setProperty("--i", i);
      head.style.setProperty("--cx", `${(crew === 3 ? [330, 446, 562] : [380, 512, 0])[i - 1]}px`);
    });
  });

  useEffect(() => {
    animate(cap.current, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(-10% 0 -10% 0)" }], {
      duration: 520,
      easing: OUT,
    });
  }, [note]);

  useImperativeHandle(ref, () => ({
    target: () => svg.current.getBoundingClientRect(),
    // สั่นหัวเมื่อยังกรอกไม่ครบ
    refuse() {
      animate(q(".p-head"), [0, -9, 7, -5, 0].map((d) => ({ transform: `rotate(${d}deg)` })), {
        duration: 460,
        easing: "ease-in-out",
      });
      animate(q(".rig"), [0, -16, 6, 0].map((x) => ({ transform: `translateX(${x}px)` })), {
        duration: 380,
        easing: "ease-out",
      });
    },
    // ม้าเข็นออกจากจอตอนกดส่ง คืน animation (หรือ null ถ้าลดการเคลื่อนไหว)
    leave() {
      const timing = { duration: 1150, delay: 150, easing: "cubic-bezier(.6,0,.9,.6)" };
      svg.current.querySelectorAll(".wh").forEach((w) => animate(w, [{ transform: "none" }, { transform: "rotate(-900deg)" }], timing));
      return animate(
        q(".rig"),
        [{ transform: "none" }, { transform: "translateX(46px)", offset: 0.24 }, { transform: "translateX(-1300px)" }],
        { ...timing, fill: "forwards" },
      );
    },
  }));

  return (
    <aside className={`stg${inspect ? " insp" : ""}`} id="stg">
      {note && (
        <p className="d cap" aria-hidden="true" ref={cap}>
          <Lines text={note} />
        </p>
      )}
      <Horse ref={svg} />
    </aside>
  );
});

export default Stage;
