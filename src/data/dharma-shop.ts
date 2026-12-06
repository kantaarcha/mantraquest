export type DharmaShopCategory =
  | "สกิลฝึกสติ"
  | "กรอบ & บรรยากาศถาวร"
  | "ของสะสมสั่งสมบารมี";

export interface RelicBonusSpec {
  practicePoints?: number;
  dailyCheckInPoints?: number;
}

export interface DharmaShopItem {
  id: string;
  name: string;
  category: DharmaShopCategory;
  price: number;
  badgeLabel: string;
  description: string;
  effectDetail: string;
  exclusiveGroup?: "title";
  alwaysActive?: boolean;
  titleText?: string;
  relicBonus?: RelicBonusSpec;
}

export const DHARMA_SHOP_ITEMS: DharmaShopItem[] = [
  // ==================== สกิลฝึกสติ (เปิดใช้ร่วมกันได้ทุกสกิล) ====================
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
    id: "skill-aura-streak",
    name: "สกิล: ประทีปคอมโบสติ",
    category: "สกิลฝึกสติ",
    price: 50,
    badgeLabel: "ตัวนับคอมโบ",
    description:
      "แสดงตัวนับคอมโบพิมพ์ถูกต่อเนื่องแบบเรียลไทม์พร้อมประกายสีทอง กระตุ้นสติและความแม่นยำระหว่างพิมพ์",
    effectDetail: "แสดงป้ายคอมโบต่อเนื่องเหนือแถบความคืบหน้าขณะฝึกพิมพ์",
  },

  // ==================== กรอบเดียวถาวร & บรรยากาศเดียวถาวร + ฉายาเกียรติยศ ====================
  {
    id: "frame-sacred-mandala",
    name: "กรอบ: อัญมณีสุวรรณรัตนะ (ชิ้นเดียวถาวร)",
    category: "กรอบ & บรรยากาศถาวร",
    price: 50,
    badgeLabel: "กรอบมาสเตอร์พีซ",
    alwaysActive: true,
    description:
      "กรอบบัตรประจำตัวหนึ่งเดียวตลอดชีพ! ขอบทองคู่ซ้อนเงาเรืองรอง ประดับลายดอกบัวสี่มุม อัญมณีรัตนตรัย และแสงชิมเมอร์หรูหราทั้งหน้าแรกและหน้าสถิติ",
    effectDetail:
      "ใส่ถาวรอัตโนมัติ (กรอบลายดอกบัวมุม ๔ ทิศ + อัญมณี + แสงเรืองรองหรู)",
  },
  {
    id: "theme-sacred-sanctuary",
    name: "บรรยากาศ: อุโบสถสุวรรณวิหาร (ชิ้นเดียวถาวร)",
    category: "กรอบ & บรรยากาศถาวร",
    price: 60,
    badgeLabel: "วิหารมาสเตอร์พีซ",
    alwaysActive: true,
    description:
      "บรรยากาศกล่องฝึกพิมพ์ระดับสูงสุดเพียงหนึ่งเดียว! ประดับลวดลายวิหารสี่มุม แถบศิริมงคลทองคำ และรัศมีแสงเทียนอบอุ่นให้สวดมนต์อย่างสงบลุ่มลึก",
    effectDetail:
      "ใส่ถาวรอัตโนมัติในกล่องฝึกพิมพ์ (ลายวิหาร ๔ มุม + รัศมีแสงเทียน + แถบศิริมงคล)",
  },
  {
    id: "title-dhamma-seeker",
    name: "ฉายา: ผู้แสวงหาแสงธรรม",
    category: "กรอบ & บรรยากาศถาวร",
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
    category: "กรอบ & บรรยากาศถาวร",
    price: 25,
    badgeLabel: "ฉายามงคล",
    description:
      "ฉายาประจำตัวอันอบอุ่น ประดับต่อท้ายชื่อของคุณทั้งบนหน้าแรกและหน้าสถิติ",
    effectDetail: "แสดงฉายา 'กัลยาณมิตรผู้ใฝ่ธรรม' คู่กับชื่อผู้ใช้",
    exclusiveGroup: "title",
    titleText: "กัลยาณมิตรผู้ใฝ่ธรรม",
  },
  {
    id: "title-mantra-pandit",
    name: "ฉายา: มหาบัณฑิตแห่งมนตรา",
    category: "กรอบ & บรรยากาศถาวร",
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
    category: "กรอบ & บรรยากาศถาวร",
    price: 95,
    badgeLabel: "ฉายาสูงสุด",
    description:
      "ฉายาเกียรติยศสูงสุดสำหรับผู้ฝึกอักขระบาลีและศึกษาหลักธรรมถึงระดับชั้นเอก",
    effectDetail: "แสดงฉายา 'จอมปราชญ์อักษรบาลี' คู่กับชื่อผู้ใช้",
    exclusiveGroup: "title",
    titleText: "จอมปราชญ์อักษรบาลี",
  },

  // ==================== ของสะสมสั่งสมบารมี (รวมพลังถาวรทุกชิ้น ไม่ต้องสลับใส่) ====================
  {
    id: "relic-jasmine-garland",
    name: "พวงมาลัยดอกมะลิบูชาพระ",
    category: "ของสะสมสั่งสมบารมี",
    price: 25,
    badgeLabel: "บูชาสั่งสม",
    alwaysActive: true,
    description:
      "เครื่องบูชาหอมบริสุทธิ์ ตั้งประดับร่วมบนแท่นบูชาประจำตัว และส่งผลเสริมแต้มสติร่วมกับของสะสมชิ้นอื่นได้ทันทีโดยไม่ต้องสลับ",
    effectDetail: "ตั้งบูชาบนแท่นถาวร + เพิ่ม +๑ แต้มสติทุกรอบที่ฝึกพิมพ์/ท่องจำจบ",
    relicBonus: { practicePoints: 1 },
  },
  {
    id: "relic-golden-candle",
    name: "เทียนชัยส่องปัญญา",
    category: "ของสะสมสั่งสมบารมี",
    price: 35,
    badgeLabel: "บูชาสั่งสม",
    alwaysActive: true,
    description:
      "แสงประทีปแห่งปัญญาส่องสว่างบนแท่นบูชาประจำตัว สะสมร่วมกับพวงมาลัยและพานบัวเพื่อเพิ่มผลบุญแต้มสติทบต้นทุกรอบ",
    effectDetail: "ตั้งบูชาบนแท่นถาวร + เพิ่ม +๑ แต้มสติทุกรอบที่ฝึกจบบท",
    relicBonus: { practicePoints: 1 },
  },
  {
    id: "relic-sandalwood-incense",
    name: "เครื่องหอมธูปไม้จันทน์กฤษณา",
    category: "ของสะสมสั่งสมบารมี",
    price: 45,
    badgeLabel: "บูชาสั่งสม",
    alwaysActive: true,
    description:
      "กลิ่นหอมอันสงบเยือกเย็นจากไม้จันทน์ ประดับถาวรบนแท่นบูชา พร้อมเพิ่มแต้มสติพิเศษทุกครั้งที่ลงชื่อรับพรประจำวัน",
    effectDetail: "ตั้งบูชาบนแท่นถาวร + โบนัสเช็กอินประจำวันเพิ่ม +๓ แต้มสติ/วัน",
    relicBonus: { dailyCheckInPoints: 3 },
  },
  {
    id: "relic-phra-phuttha-lotus",
    name: "พานพุ่มบัวทองพุทธบูชา",
    category: "ของสะสมสั่งสมบารมี",
    price: 60,
    badgeLabel: "บูชาสั่งสม",
    alwaysActive: true,
    description:
      "พานพุ่มดอกบัวทองคำประณีตสำหรับสักการะพระรัตนตรัย ตั้งตระหง่านบนหิ้งพระส่วนตัวและทบแต้มสติทุกรอบที่ฝึก",
    effectDetail: "ตั้งบูชาบนแท่นถาวร + เพิ่ม +๒ แต้มสติทุกรอบที่ฝึกจบบท",
    relicBonus: { practicePoints: 2 },
  },
  {
    id: "relic-dhammacakka",
    name: "ธรรมจักรแก้วหมุนเวียน",
    category: "ของสะสมสั่งสมบารมี",
    price: 80,
    badgeLabel: "มงคลสั่งสม",
    alwaysActive: true,
    description:
      "สัญลักษณ์แห่งการประกาศพระสัทธรรม เสริมพลังทั้งการฝึกประจำบทและการลงชื่อเจริญสติประจำวันพร้อมกันอย่างยั่งยืน",
    effectDetail:
      "ตั้งบูชาบนแท่นถาวร + เพิ่ม +๒ แต้มสติทุกรอบฝึก และ +๕ แต้มสติเมื่อเช็กอินรายวัน",
    relicBonus: { practicePoints: 2, dailyCheckInPoints: 5 },
  },
  {
    id: "relic-naga-crystal",
    name: "แก้วมณีพญานาคราช",
    category: "ของสะสมสั่งสมบารมี",
    price: 90,
    badgeLabel: "รัตนมงคลสูงสุด",
    alwaysActive: true,
    description:
      "อัญมณีศักดิ์สิทธิ์ระดับสูงสุดประจำแท่นบูชา รวมพลังร่วมกับเครื่องบูชาทุกชิ้นเพื่อเพิ่มแต้มสติทุกรอบอย่างคุ้มค่ายาวนาน",
    effectDetail: "ตั้งบูชาบนแท่นถาวร + เพิ่ม +๓ แต้มสติทุกรอบที่ฝึกจบบท",
    relicBonus: { practicePoints: 3 },
  },
];

export function getShopItemById(id: string): DharmaShopItem | undefined {
  return DHARMA_SHOP_ITEMS.find((item) => item.id === id);
}

export function calculateRelicBonuses(purchasedIds: string[]): {
  practiceBonusPoints: number;
  dailyCheckInBonusPoints: number;
  ownedRelics: DharmaShopItem[];
} {
  const ownedSet = new Set(purchasedIds);
  const ownedRelics = DHARMA_SHOP_ITEMS.filter(
    (item) => item.category === "ของสะสมสั่งสมบารมี" && ownedSet.has(item.id)
  );
  let practiceBonusPoints = 0;
  let dailyCheckInBonusPoints = 0;
  for (const relic of ownedRelics) {
    practiceBonusPoints += relic.relicBonus?.practicePoints ?? 0;
    dailyCheckInBonusPoints += relic.relicBonus?.dailyCheckInPoints ?? 0;
  }
  return {
    practiceBonusPoints,
    dailyCheckInBonusPoints,
    ownedRelics,
  };
}
