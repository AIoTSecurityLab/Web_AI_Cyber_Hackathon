// ใช้กับภาพใน lib/art.js เท่านั้น ห้ามส่งข้อความจากผู้ใช้เข้ามา
export default function Art({ svg, ...props }) {
  return <svg {...props} dangerouslySetInnerHTML={{ __html: svg }} />;
}
