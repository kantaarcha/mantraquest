export type DharmaShopCategory =
  | "สกิลฝึกสติ"
  | "กรอบยศ & ฉายา"
  | "บรรยากาศหรู";

export interface DharmaShopItem {
  id: string;
  name: string;
  category: DharmaShopCategory;
  price: number;
  badgeLabel: string;
  description: string;
  effectDetail: string;
  exclusiveGroup?: "frame" | "title" | "theme";
  titleText?: string;
}

export const DHARMA_SHOP_ITEMS: DharmaShopItem[] = [
  {
    id: "skill-wisdom-hint",
    name: "สกิล: ปัญญาญาณเปิดทาง",
    category: "สกิลฝึกสติ",
    price: 30,
    badgeLabel: "สกิลช่วยเหลือ",
    description:
      "เพิ่มปุ่ม 'ช่วยพิมพ์ ๑ ตัว' บนแถบเครื่องมือฝึกพิมพ์ สำหรับเวลาสะดุดศัพท์บาลีหรือวรรณยุกต์ยาก ๆ",
    effectDetail: "ใช้งานจริงในกล่องฝึกพิมพ์ (เติมอักษรถัดไปให้ทันที ๑ ตัว)",
  },
  {
    id: "skill-zen-focus",
    name: "สกิล: สมาธิแก้วผลึก",
    category: "สกิลฝึกสติ",
    price: 45,
    badgeLabel: "ออร่าโฟกัส",
    description:
      "ประดับวงแหวนแสงทองอ่อนรอบคำที่กำลังพิมพ์ ช่วยนำสายตาและประคองสติให้จดจ่อได้นิ่งขึ้น",
    effectDetail: "แสดงกรอบโฟกัสทองคำบนตัวอักษรปัจจุบันขณะฝึกพิมพ์",
  },
  {
    id: "skill-temple-bell",
    name: "สกิล: กังสดาลระฆังสติ",
    category: "สกิลฝึกสติ",
    price: 40,
    badgeLabel: "เสียงระฆังวัด",
    description:
      "เสียงระฆังกังสดาลวัดไทยนุ่มนวลกังวานเบา ๆ ทุกครั้งที่พิมพ์จบบรรทัด จบบทสวด และระหว่างนับลูกประคำ",
    effectDetail: "สังเคราะห์เสียงระฆังนุ่มนวลในเบราว์เซอร์ (เปิด/ปิดสลับได้)",
  },
  {
    id: "title-kalyanamitta",
    name: "ฉายา: กัลยาณมิตรผู้ใฝ่ธรรม",
    category: "กรอบยศ & ฉายา",
    price: 25,
    badgeLabel: "ฉายามงคล",
    description:
      "ฉายาประจำตัวอันอบอุ่น ประดับต่อท้ายชื่อของคุณทั้งบนหน้าแรกและหน้าสถิติ",
    effectDetail: "แสดงฉายา 'กัลยาณมิตรผู้ใฝ่ธรรม' คู่กับชื่อผู้ใช้",
    exclusiveGroup: "title",
    titleText: "กัลยาณมิตรผู้ใฝ่ธรรม",
  },
  {
    id: "frame-golden-lotus",
    name: "กรอบ: สุวรรณปทุมมาศ",
    category: "กรอบยศ & ฉายา",
    price: 35,
    badgeLabel: "กรอบทองคำ",
    description:
      "กรอบบัตรประจำตัวขอบทองคำไล่เฉดสง่างาม เสริมความโดดเด่นให้ป้ายสวัสดีหน้าแรกและโปรไฟล์",
    effectDetail: "ประดับกรอบทองหรูรอบป้ายชื่อหน้าแรกและหน้าสถิติ",
    exclusiveGroup: "frame",
  },
  {
    id: "frame-emerald-jade",
    name: "กรอบ: รัตนะหยกมรกต",
    category: "กรอบยศ & ฉายา",
    price: 60,
    badgeLabel: "กรอบหยกโบราณ",
    description:
      "กรอบหยกมรกตขลิบทองอันประณีต สัญลักษณ์แห่งความเยือกเย็น สงบระงับ และปัญญา",
    effectDetail: "ประดับกรอบหยกมรกตขลิบทองรอบป้ายชื่อหน้าแรกและหน้าสถิติ",
    exclusiveGroup: "frame",
  },
  {
    id: "title-mantra-pandit",
    name: "ฉายา: มหาบัณฑิตแห่งมนตรา",
    category: "กรอบยศ & ฉายา",
    price: 80,
    badgeLabel: "ฉายาเกียรติยศ",
    description:
      "ฉายาระดับสูงสำหรับผู้ทรงจำบทสวดมนต์และขยันหมั่นเพียรในการฝึกสติประจำวัน",
    effectDetail: "แสดงฉายา 'มหาบัณฑิตแห่งมนตรา' คู่กับชื่อผู้ใช้",
    exclusiveGroup: "title",
    titleText: "มหาบัณฑิตแห่งมนตรา",
  },
  {
    id: "theme-golden-pavilion",
    name: "บรรยากาศ: เรือนไม้สักทองยามค่ำ",
    category: "บรรยากาศหรู",
    price: 55,
    badgeLabel: "ธีมวิหารทอง",
    description:
      "ยกระดับกล่องฝึกพิมพ์ด้วยขอบทองสองชั้นและฉากเรืองแสงทองอ่อนละมุน ดุจสวดมนต์ในวิหารอันเงียบสงบ",
    effectDetail: "ปรับโฉมกล่องฝึกพิมพ์เป็นลายวิหารทองหรูหรา",
    exclusiveGroup: "theme",
  },
];

export function getShopItemById(id: string): DharmaShopItem | undefined {
  return DHARMA_SHOP_ITEMS.find((item) => item.id === id);
}
