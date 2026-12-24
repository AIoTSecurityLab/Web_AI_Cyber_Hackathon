// animation ที่สั่งจากโค้ด ปิดทั้งหมดเมื่อผู้ใช้ตั้งลดการเคลื่อนไหว
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const OUT = "cubic-bezier(.16,1,.3,1)";

export const animate = (el, frames, options) => (calm() || !el?.animate ? null : el.animate(frames, options));

const slide = (axis, list) => list.map((n) => ({ transform: `translate${axis}(${n}px)` }));

export const shake = (el) => animate(el, slide("X", [0, -9, 8, -5, 3, 0]), { duration: 320 });

// ลูกศรยิงออกจากปุ่มแล้ววนกลับมา
export const shoot = (arrow) =>
  animate(
    arrow,
    [
      { transform: "none" },
      { transform: "translateX(130px)", offset: 0.45 },
      { transform: "translateX(-90px)", opacity: 0, offset: 0.46 },
      { transform: "translateX(-60px)", opacity: 0, offset: 0.6 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 520, easing: "ease-out" },
  );
