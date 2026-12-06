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
    id: "skill-word-jump",
    name: "สกิล: วาร์ปคำบาลีคล่อง",
    category: "สกิลฝึกสติ",
    price: 35,
    badgeLabel: "ช่วยจบคำ",
    description:
      "เพิ่มปุ่ม 'เติมคำนี้ให้ครบ' ในกล่องฝึกพิมพ์ สำหรับช่วยเติมคำบาลียาว ๆ ที่ติดขัดให้ผ่านไปได้ลื่นไหล",
    effectDetail: "เพิ่มปุ่มเติมคำปัจจุบันให้จบทันทีในกล่องฝึกพิมพ์",
  },
  {
    id: "skill-aura-streak",
    name: "สกิล: ประทีปคอมโบสติ",
    category: "สกิลฝึกสติ",
    price: 50,
    badgeLabel: "ตัวนับคอมโบ",
    description:
      "แสดงตัวนับคอมโบพิมพ์ถูกต่อเนื่องแบบเรียลไทม์พร้อมประกายสีทอง กระตุ้นสติและความแม่นยำระหว่างพิมพ์",
    effectDetail: "แสดงป้ายคอมโบต่อเนื่องเหนือแถบความคืบหน้าขณะฝึกพิมพ์",
  },
  {
    id: "title-dhamma-seeker",
    name: "ฉายา: ผู้แสวงหาแสงธรรม",
    category: "กรอบยศ & ฉายา",
    price: 20,
    badgeLabel: "ฉายาเริ่มต้น",
    description:
      "ฉายาเรียบง่ายราคาประหยัดสำหรับผู้เริ่มต้นเส้นทางแห่งสติและปัญญา",
    effectDetail: "แสดงฉายา 'ผู้แสวงหาแสงธรรม' คู่กับชื่อผู้ใช้",
    exclusiveGroup: "title",
    titleText: "ผู้แสวงหาแสงธรรม",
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
    id: "frame-royal-sapphire",
    name: "กรอบ: ไพลินนพรัตน์",
    category: "กรอบยศ & ฉายา",
    price: 75,
    badgeLabel: "กรอบไพลินหรู",
    description:
      "กรอบอัญมณีสีน้ำเงินไพลินขลิบทองล้ำค่า ดุจนภาอันสงบนิ่งยามค่ำคืน",
    effectDetail: "ประดับกรอบไพลินน้ำเงินขลิบทองรอบป้ายชื่อหน้าแรกและหน้าสถิติ",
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
    id: "title-pali-master",
    name: "ฉายา: จอมปราชญ์อักษรบาลี",
    category: "กรอบยศ & ฉายา",
    price: 95,
    badgeLabel: "ฉายาสูงสุด",
    description:
      "ฉายาเกียรติยศสูงสุดสำหรับผู้ฝึกอักขระบาลีและศึกษาหลักธรรมถึงระดับชั้นเอก",
    effectDetail: "แสดงฉายา 'จอมปราชญ์อักษรบาลี' คู่กับชื่อผู้ใช้",
    exclusiveGroup: "title",
    titleText: "จอมปราชญ์อักษรบาลี",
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
  {
    id: "theme-lotus-pond",
    name: "บรรยากาศ: สระบัวหยกยามอรุณ",
    category: "บรรยากาศหรู",
    price: 65,
    badgeLabel: "ธีมสระบัวหยก",
    description:
      "พื้นหลังกล่องฝึกพิมพ์โทนเขียวหยกอ่อนละมุนเย็นตา ขอบมรกตขลิบทอง เสมือนภาวนาริมสระบัวหลวง",
    effectDetail: "ปรับโฉมกล่องฝึกพิมพ์เป็นธีมสระบัวหยกเย็นสบายตา",
    exclusiveGroup: "theme",
  },
];

export function getShopItemById(id: string): DharmaShopItem | undefined {
  return DHARMA_SHOP_ITEMS.find((item) => item.id === id);
}
