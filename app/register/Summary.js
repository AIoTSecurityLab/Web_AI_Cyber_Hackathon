import { isShown } from "@/lib/form-rules";

// สรุปก่อนส่ง สร้างจากรายการหัวข้อเอง หัวข้อที่เพิ่มใหม่จะขึ้นโดยไม่ต้องแก้ที่นี่
function lines(page, values) {
  const groups = [[]];
  for (const f of page.fields) {
    if (!isShown(f, values)) continue;
    if (f.type === "head") {
      groups.push([]);
      continue;
    }
    const value = values[f.id];
    if (value) groups.at(-1).push(value);
  }
  return groups.filter((g) => g.length).map((g) => g.join(", "));
}

export default function Summary({ pages, values, onEdit }) {
  return (
    <dl id="sum">
      {pages.filter((p) => !p.end).map((p) => {
        const rows = lines(p, values);
        const team = p.fields.some((f) => f.type === "head");
        return (
          <div key={p.id}>
            <dt>{p.rail}</dt>
            <dd className={team ? "free" : undefined}>
              {rows.map((text, i) => (i === 0 ? <span key={i}>{text}</span> : <small key={i}>{text}</small>))}
            </dd>
            <dd>
              <button type="button" aria-label={`แก้${p.title}`} onClick={() => onEdit(p.id)}>แก้</button>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
