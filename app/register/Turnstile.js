"use client";

import { useEffect, useRef } from "react";

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// token ใช้ได้ครั้งเดียว เปลี่ยนค่า attempt เพื่อขอใหม่หลังส่งไม่สำเร็จ
export default function Turnstile({ siteKey, attempt, onToken, onError }) {
  const box = useRef(null);
  const handlers = useRef({ onToken, onError });
  handlers.current = { onToken, onError };

  useEffect(() => {
    if (!siteKey) return handlers.current.onError();
    let id = null;
    let cancelled = false;
    const render = () => {
      if (cancelled || id !== null) return;
      id = window.turnstile.render(box.current, {
        sitekey: siteKey,
        action: "register",
        theme: "light",
        callback: (token) => handlers.current.onToken(token),
        "expired-callback": () => handlers.current.onToken(""),
        "error-callback": () => handlers.current.onError(),
      });
    };
    let script = document.querySelector(`script[src="${SRC}"]`);
    if (window.turnstile) render();
    else {
      if (!script) {
        script = document.createElement("script");
        script.src = SRC;
        script.async = true;
        document.head.append(script);
      }
      script.addEventListener("load", render);
      script.addEventListener("error", handlers.current.onError);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener("load", render);
      if (id !== null) window.turnstile.remove(id);
    };
  }, [siteKey, attempt]);

  return <div ref={box} className="turnstile" />;
}
