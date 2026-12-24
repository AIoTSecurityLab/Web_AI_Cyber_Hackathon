"use client";

import { useEffect } from "react";

// กดเมนูแล้วเลื่อนแบบนุ่มนวล หยุดทันทีถ้าผู้ใช้เลื่อนเอง
export default function SmoothScroll() {
  useEffect(() => {
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);
    const onClick = (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey) return;
      const id = link.getAttribute("href");
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      history.replaceState(history.state, "", id);
      const from = window.scrollY;
      const bar = document.querySelector(".bar")?.offsetHeight ?? 0;
      const to = id === "#top" ? 0 : target.getBoundingClientRect().top + from - bar;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return window.scrollTo(0, to);
      stop();
      let start = null;
      const step = (now) => {
        start ??= now;
        const p = Math.min(1, (now - start) / 650);
        window.scrollTo(0, from + (to - from) * (1 - (1 - p) ** 4));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    document.addEventListener("click", onClick);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, []);
  return null;
}
