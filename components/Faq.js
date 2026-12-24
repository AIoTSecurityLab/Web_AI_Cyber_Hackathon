"use client";

import { useState } from "react";
import Lines from "@/components/Lines";
import { faq, faqHead, faqVisible } from "@/content/faq";

function Item({ q, a, open }) {
  return (
    <details open={open}>
      <summary>
        <span>{q}</span>
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path d="M13 2V24M2 13H24" stroke="var(--cyan)" strokeWidth="4" />
        </svg>
      </summary>
      <p>{a}</p>
    </details>
  );
}

export default function Faq() {
  const [all, setAll] = useState(false);
  const extra = faq.length - faqVisible;
  return (
    <section id="faq">
      <div className="w fqg faq-grid">
        <h2 className="d h2">
          <Lines text={faqHead} />
        </h2>
        <div className="fq">
          {faq.slice(0, faqVisible).map((item, i) => (
            <Item key={item.q} {...item} open={i === 0} />
          ))}
          <div id="more" hidden={!all}>
            {faq.slice(faqVisible).map((item) => (
              <Item key={item.q} {...item} />
            ))}
          </div>
          {extra > 0 && (
            <div className="faq-more">
              <button type="button" aria-expanded={all} aria-controls="more" onClick={() => setAll(!all)}>
                {all ? "ย่อคำถาม" : `ดูอีก ${extra} คำถาม`}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
