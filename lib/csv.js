// แปลงเป็น CSV ที่เปิดด้วย Excel ได้
// ช่องที่ขึ้นต้นด้วย = + - @ อาจถูก Excel รันเป็นสูตร จึงใส่ ' นำหน้า
export function toCsv(header, rows) {
  const cell = (value) => {
    let s = value == null ? "" : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
