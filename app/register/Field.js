"use client";

import { tracks } from "@/content/register";
import { countWords, isDriveLink, videoHost } from "@/lib/form-rules";

function Choice({ field, value, option, className, onChange, style, children, id, described }) {
  return (
    <label className={className} style={style}>
      <input
        type="radio"
        name={field.id}
        id={id}
        value={option}
        checked={value === option}
        onChange={() => onChange(option)}
        aria-describedby={described}
      />
      <span>{children ?? option}</span>
    </label>
  );
}

function Long({ field, value, onChange, error, described }) {
  const words = countWords(value);
  return (
    <div className={`f wd${error ? " bad" : ""}${words > field.maxWords ? " over" : ""}`} data-f={field.id}>
      <label className="vh" htmlFor={field.id}>{field.label}</label>
      <p className="hint" id={`${field.id}h`}>{field.hint}</p>
      <textarea
        id={field.id}
        rows={8}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={described}
        aria-invalid={error ? true : undefined}
      />
      <div className="wb">
        <i style={{ transform: `scaleX(${Math.min(1, words / field.maxWords)})` }} />
      </div>
      <div className="ct">
        <p className="e" id={`${field.id}e`} role="alert">{error}</p>
        <span>{words} / {field.maxWords} คำ</span>
      </div>
    </div>
  );
}

export default function Field({ field, value = "", error, hidden, onChange, onBlur }) {
  const { id, type } = field;
  const described = [field.hint && `${id}h`, `${id}e`].filter(Boolean).join(" ");
  const bad = error ? " bad" : "";
  const message = <p className="e" id={`${id}e`} role="alert">{error}</p>;

  if (type === "head") {
    return (
      <div className="sub wd" hidden={hidden}>
        <h2>{field.label}</h2>
      </div>
    );
  }
  if (type === "long") return <Long {...{ field, value, onChange, error, described }} />;

  if (type === "track") {
    return (
      <div className={`f wd${bad}`} data-f={id}>
        <div className="tk" role="radiogroup" aria-label={field.label}>
          {tracks.map((t, i) => (
            <Choice key={t.value} {...{ field, value, onChange, described }} option={t.value} id={`t${i}`} style={{ "--c": `var(--${t.color})` }}>
              <b>{t.value}</b>
              {t.tagline}
            </Choice>
          ))}
        </div>
        {message}
      </div>
    );
  }
  if (type === "pick") {
    return (
      <fieldset className={`f gr${field.big ? " wd sz" : ""}${bad}`} data-f={id} hidden={hidden}>
        <legend>{field.label}</legend>
        {field.options.map((option, i) => (
          <Choice key={option} {...{ field, value, option, onChange, described }} id={`${id}-${i}`} />
        ))}
        {message}
      </fieldset>
    );
  }
  if (type === "agree") {
    return (
      <div className={`f wd${bad}`} data-f={id}>
        <label className="ag">
          <input type="checkbox" id={id} checked={!!value} onChange={(e) => onChange(e.target.checked)} aria-describedby={described} />
          <i />
          <span>{field.label}</span>
        </label>
        {message}
      </div>
    );
  }

  const link = type === "clip" || type === "drive";
  const host = type === "clip" ? videoHost(value) : type === "drive" && isDriveLink(value) ? "Google Drive" : "";
  return (
    <div className={`f${link ? " wd" : ""}${bad}`} data-f={id} hidden={hidden}>
      <label htmlFor={id}>{field.label}</label>
      {field.hint && <p className="hint" id={`${id}h`}>{field.hint}</p>}
      <input
        id={id}
        type={link ? "url" : type}
        autoComplete={field.autoComplete ?? "off"}
        maxLength={field.max ?? 300}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-describedby={described}
        aria-invalid={error ? true : undefined}
      />
      {message}
      {link && (
        <div className="cl" hidden={!host}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d={type === "clip" ? "M8 4 36 20 8 36Z" : "M7 3H25L33 11V37H7Z"} />
          </svg>
          <b>{host ? `ลิงก์จาก ${host}` : ""}</b>
        </div>
      )}
    </div>
  );
}
