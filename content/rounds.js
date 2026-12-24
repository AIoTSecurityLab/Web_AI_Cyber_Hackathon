import { dates } from "./schedule.js";

// เกณฑ์คะแนน 2 รอบ  แถบแสดงผล 1 ช่อง = 5%
export const rounds = [
  {
    head: "แข่ง 2 รอบ",
    no: "รอบที่ 1",
    name: "Online",
    when: `สมัครและส่งผลงาน ${dates.register}\nประกาศผล ${dates.result}`,
    criteria: [
      ["Problem Statement & Challenge Fit", 20],
      ["Creativity & Innovation", 30],
      ["Business & Impact", 20],
      ["Feasibility & Technical", 15],
      ["Scalability", 15],
    ],
  },
  {
    head: "คนละเกณฑ์",
    no: "รอบที่ 2",
    name: "Onsite",
    when: `${dates.onsite} (2 วัน 1 คืน)\nคณะวิศวกรรมศาสตร์ อาคารเรียนรวม 12 ชั้น`,
    criteria: [
      ["Clarity of the Problem", 20],
      ["Innovation of the Solution", 20],
      ["Prototype", 25],
      ["Business Implementation", 20],
      ["Pitch & Q&A", 15],
    ],
  },
];

export const prize = {
  head: "เงินรางวัลรวม",
  total: "[฿XXX,XXX]",
  places: [
    { amount: "[฿XX,XXX]", label: "ชนะเลิศ" },
    { amount: "[฿XX,XXX]", label: "รองชนะเลิศอันดับ 1" },
    { amount: "[฿XX,XXX]", label: "รองชนะเลิศอันดับ 2" },
  ],
};
