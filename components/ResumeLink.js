"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hasDraft } from "@/lib/draft";

// แสดง "ทำใบสมัครต่อ" เฉพาะเมื่อมีแบบร่างในเบราว์เซอร์นี้
export default function ResumeLink() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(hasDraft()), []);
  return show ? <Link className="rs" href="/register">ทำใบสมัครต่อ</Link> : null;
}
