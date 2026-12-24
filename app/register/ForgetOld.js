"use client";

import { useEffect } from "react";
import { hasDraft } from "@/lib/draft";
import { dropExpiredKey } from "@/lib/submission-key";

// หน้าปิดรับไม่มีฟอร์ม จึงต้องสั่งลบข้อมูลที่หมดอายุจากตรงนี้ (hasDraft ลบแบบร่างที่หมดอายุให้เอง)
export default function ForgetOld() {
  useEffect(() => {
    hasDraft();
    dropExpiredKey();
  }, []);
  return null;
}
