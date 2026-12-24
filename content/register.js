// ข้อความและกติกาของฟอร์มสมัคร

export const tracks = [
  { value: "Red Team", tagline: "จำลองการโจมตี", color: "magenta" },
  { value: "Blue Team", tagline: "ตรวจจับและป้องกัน", color: "cyan" },
  { value: "Purple Team", tagline: "ฝึกและยกระดับ", color: "purple" },
  { value: "Others", tagline: "ไอเดียนอกสามสายแรก", color: "lavender" },
];

export const grades = ["ม.5", "ม.6", "ปวช."];
export const minMembers = 2;
export const maxMembers = 3;

export const registerText = {
  title: "สมัครแข่ง",
  consent: "[ข้อความขอความยินยอมเก็บข้อมูลส่วนบุคคล รอผู้จัด]",
  // ข้อความด้านล่างใช้ตอนต่อ backend (app/register/actions.js)
  doneTitle: "ส่งใบสมัครแล้ว",
  doneNote: "ระบบบันทึกใบสมัครของทีมคุณเรียบร้อย กรุณาเก็บภาพหน้าจอนี้ไว้",
};
