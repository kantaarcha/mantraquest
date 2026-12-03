export interface PaliCharTip {
  char: string;
  name: string;
  keyHint: string;
  example: string;
  explanation: string;
}

export interface PaliVocab {
  pali: string;
  thaiRead: string;
  meaning: string;
}

export const PALI_SPECIAL_CHARS: PaliCharTip[] = [
  {
    char: "ฺ",
    name: "พินทุ (จุดใต้พยัญชนะ)",
    keyHint: "Shift + B (แป้น ท/ฺ)",
    example: "พุทฺธํ, ตสฺส, สมฺมา",
    explanation: "ใช้กำกับใต้พยัญชนะบาลี เพื่อบอกว่าเป็นตัวสะกดหรือพยัญชนะควบกล้ำ ไม่ออกเสียงอะ",
  },
  {
    char: "ํ",
    name: "นิคหิต (หยาดน้ำค้าง)",
    keyHint: "Shift + Y (แป้น ั/ํ)",
    example: "พุทฺธํ, ธมฺมํ, อรหํ",
    explanation: "วงกลมเล็กเหนือพยัญชนะ ใช้แทนเสียงแม่กง (-ัง) ในภาษาบาลี",
  },
  {
    char: "ฆ",
    name: "ฆอระฆัง",
    keyHint: "Shift + S (แป้น ห/ฆ)",
    example: "สงฺฆํ, สงฺโฆ, อนีฆา",
    explanation: "พบบ่อยในคำที่เกี่ยวกับ 'พระสงฆ์' หรือคำว่า 'อนีฆา' (ไม่มีทุกข์)",
  },
  {
    char: "ฌ",
    name: "ฌอเฌอ",
    keyHint: "Shift + G (แป้น เ/ฌ)",
    example: "อพฺยาปชฺฌา",
    explanation: "พบบ่อยในบทแผ่เมตตา 'อัพยาปัชฌา' และบทธรรมะเรื่องฌาน",
  },
  {
    char: "ฏ",
    name: "ฏอปฏัก",
    keyHint: "Shift + D (แป้น ก/ฏ)",
    example: "สุปฏิปนฺโน",
    explanation: "ระวังสับสนกับ ฎ (ฎอชฎา) ซึ่งอยู่บนแป้น Shift + E",
  },
  {
    char: "ณ",
    name: "ณอเณร",
    keyHint: "Shift + I (แป้น ร/ณ)",
    example: "วิชฺชาจรณสมฺปนฺโน",
    explanation: "พบบ่อยในคำบาลี เช่น จรณะ, ปัญญา, กรุณา",
  },
];

export const PALI_VOCABULARY: PaliVocab[] = [
  { pali: "นโม", thaiRead: "นะ-โม", meaning: "ความนอบน้อม, การเคารพ" },
  { pali: "ภควา / ภควโต", thaiRead: "ภะ-คะ-วา", meaning: "พระผู้มีพระภาคเจ้า (ผู้มีโชค/ผู้จำแนกธรรม)" },
  { pali: "อรหํ", thaiRead: "อะ-ระ-หัง", meaning: "ผู้ไกลจากกิเลส, พระอรหันต์" },
  { pali: "สมฺมาสมฺพุทฺโธ", thaiRead: "สัม-มา-สัม-พุท-โธ", meaning: "ผู้ตรัสรู้ชอบได้โดยพระองค์เอง" },
  { pali: "สกฺกาเรน", thaiRead: "สัก-กา-เร-นะ", meaning: "ด้วยเครื่องสักการะ" },
  { pali: "อภิปูชยามิ", thaiRead: "อะ-ภิ-ปู-ชะ-ยา-มิ", meaning: "ข้าพเจ้าขอบูชาอย่างยิ่ง" },
  { pali: "สพฺเพ สตฺตา", thaiRead: "สัพ-เพ สัต-ตา", meaning: "สัตว์ทั้งหลายทั้งปวง" },
  { pali: "อเวรา โหนฺตุ", thaiRead: "อะ-เว-รา โหน-ตุ", meaning: "จงเป็นผู้ไม่มีเวรแก่กันเถิด" },
];
