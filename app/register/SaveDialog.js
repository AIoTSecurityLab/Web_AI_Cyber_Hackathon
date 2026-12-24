"use client";

import { useEffect, useRef } from "react";
import { dates } from "@/content/schedule";
import { KEEP_DAYS } from "@/lib/expiry";
import { animate, OUT } from "./motion";

// status: "saved" | "failed" | "removed"
const TEXT = {
  saved: [
    "จอดม้าไว้แล้ว",
    `บันทึกไว้ในเบราว์เซอร์ของเครื่องนี้ จากนี้บันทึกให้เองทุกครั้งที่แก้ เปิดหน้าสมัครอีกครั้งเพื่อทำต่อได้ แบบร่างเก็บไว้ ${KEEP_DAYS} วันหลังแก้ครั้งล่าสุด และปิดรับ ${dates.closes} ถ้าใช้คอมร่วมกับคนอื่น ให้ลบแบบร่างก่อนลุก`,
  ],
  failed: ["บันทึกไม่ได้", "เบราว์เซอร์นี้ไม่ยอมให้เก็บข้อมูล เช่นอยู่ในโหมดส่วนตัว กรอกให้จบในครั้งเดียว หรือลองเบราว์เซอร์อื่น"],
  removed: ["ลบแบบร่างแล้ว", "ข้อมูลที่เก็บไว้ในเครื่องถูกลบ สิ่งที่กรอกอยู่บนหน้านี้ยังอยู่จนกว่าจะปิดหน้า"],
};

export default function SaveDialog({ status, onClose, onRemove }) {
  const dialog = useRef(null);
  useEffect(() => {
    const d = dialog.current;
    if (status && !d.open) {
      d.showModal();
      animate(d, [{ transform: "translateY(60px)" }, { transform: "none" }], { duration: 380, easing: OUT });
    }
    if (!status && d.open) d.close();
  }, [status]);

  const [title, body] = TEXT[status] ?? ["", ""];
  const stored = status === "saved";
  return (
    <dialog id="dg" ref={dialog} aria-labelledby="dh" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <h2 className="d" id="dh">{title}</h2>
      <p>{body}</p>
      <button type="button" className="go" onClick={onClose}>กรอกต่อ</button>
      {stored && <button type="button" className="ln" onClick={onRemove}>ลบแบบร่าง</button>}
    </dialog>
  );
}
