import { Chant, DayColorInfo } from "@/types/chant";
import { toThaiDigits } from "@/lib/thai-digits";

export interface ChantCheckpoint {
  id: string;
  title: string;
  startLineIndex: number;
  endLineIndex: number;
  lineCount: number;
  dayColor?: DayColorInfo;
}

interface RangeGroupSpec {
  id: string;
  title: string;
  start: number;
  end: number; // inclusive
}

const SLUG_CHECKPOINT_GROUPS: Record<string, RangeGroupSpec[]> = {
  tisarana: [
    {
      id: "tisarana-1",
      title: "วาระที่ ๑: พุทธัง–ธัมมัง–สังฆัง สรณัง คัจฉามิ",
      start: 0,
      end: 2,
    },
    {
      id: "tisarana-2",
      title: "วาระที่ ๒: ทุติยัมปิ (ครั้งที่ ๒)",
      start: 3,
      end: 5,
    },
    {
      id: "tisarana-3",
      title: "วาระที่ ๓: ตะติยัมปิ (ครั้งที่ ๓)",
      start: 6,
      end: 8,
    },
  ],
  "metta-sutta-short": [
    {
      id: "metta-1",
      title: "ท่อนที่ ๑: ขอจงไม่มีเวรและไม่เบียดเบียนกัน",
      start: 0,
      end: 1,
    },
    {
      id: "metta-2",
      title: "ท่อนที่ ๒: ขอจงไร้ทุกข์และรักษาตนเป็นสุข",
      start: 2,
      end: 3,
    },
  ],
  "itipiso-full": [
    {
      id: "iti-buddha",
      title: "ห้องที่ ๑: พุทธคุณ (อิติปิ โส ภะคะวา ...)",
      start: 0,
      end: 2,
    },
    {
      id: "iti-dhamma",
      title: "ห้องที่ ๒: ธรรมคุณ (สวากขาโต ...)",
      start: 3,
      end: 4,
    },
    {
      id: "iti-sangha",
      title: "ห้องที่ ๓: สังฆคุณ (สุปะฏิปันโน ...)",
      start: 5,
      end: 8,
    },
  ],
  "pahung-mahaka": [
    {
      id: "pahung-1-2",
      title: "พาหุง บทที่ ๑–๒: พญามาร • อาฬวกยักษ์",
      start: 0,
      end: 3,
    },
    {
      id: "pahung-3-4",
      title: "พาหุง บทที่ ๓–๔: ช้างนาฬาคีรี • อังคุลิมาล",
      start: 4,
      end: 7,
    },
    {
      id: "pahung-5-6",
      title: "พาหุง บทที่ ๕–๖: จิญจมาณวิกา • สัจจกนิครนถ์",
      start: 8,
      end: 11,
    },
    {
      id: "pahung-7-8",
      title: "พาหุง บทที่ ๗–๘: นันโทปนันทะ • ท้าวพกาพรหม",
      start: 12,
      end: 15,
    },
    {
      id: "pahung-summary",
      title: "บทสรุปพาหุง (เอตาปิ พุทธะชะยะมังคะละฯ)",
      start: 16,
      end: 17,
    },
    {
      id: "mahaka-full",
      title: "บทมหากาฯ – ภะวะตุ สัพพะมังคะลัง",
      start: 18,
      end: 999,
    },
  ],
  "chaimongkol-full": [
    {
      id: "cm-namo",
      title: "ช่วงที่ ๑: นะโม ๓ จบ",
      start: 0,
      end: 2,
    },
    {
      id: "cm-tisarana",
      title: "ช่วงที่ ๒: ไตรสรณคมน์",
      start: 3,
      end: 11,
    },
    {
      id: "cm-itipiso",
      title: "ช่วงที่ ๓: อิติปิโส ๓ ห้อง (พุทธ–ธรรม–สังฆคุณ)",
      start: 12,
      end: 20,
    },
    {
      id: "cm-pahung",
      title: "ช่วงที่ ๔: พาหุง ๘ บท + สรุปเอตาปิ",
      start: 21,
      end: 38,
    },
    {
      id: "cm-mahaka",
      title: "ช่วงที่ ๕: บทมหากาฯ – ภะวะตุ สัพพะมังคะลัง",
      start: 39,
      end: 999,
    },
  ],
  "samatana-sila-5": [
    {
      id: "sila-1-3",
      title: "ศีลข้อที่ ๑–๓: งดเว้นฆ่าสัตว์ ลักทรัพย์ ผิดในกาม",
      start: 0,
      end: 2,
    },
    {
      id: "sila-4-5",
      title: "ศีลข้อที่ ๔–๕: งดเว้นมุสาวาทและสุราเมรัย",
      start: 3,
      end: 4,
    },
  ],
  "yatha-sabbhi": [
    {
      id: "yatha-part",
      title: "ช่วงที่ ๑: พระประธานสวด ยะถา วาริวะหา (รินน้ำกรวด)",
      start: 0,
      end: 2,
    },
    {
      id: "sabbhi-part",
      title: "ช่วงที่ ๒: พระสงฆ์สวดพร้อมกัน สัพพีติโย – จัตตาโร ธัมมา",
      start: 3,
      end: 4,
    },
  ],
  "kruat-nam": [
    {
      id: "kruat-1",
      title: "วรรคที่ ๑: อุทิศส่วนกุศลแด่ครูอุปัชฌาย์ บิดามารดา และสรรพสัตว์",
      start: 0,
      end: 5,
    },
    {
      id: "kruat-2",
      title: "วรรคที่ ๒: ตั้งจิตอธิษฐานตัดกิเลสและถึงความพ้นทุกข์",
      start: 6,
      end: 9,
    },
  ],
  chinnabanchorn: [
    {
      id: "cb-intro",
      title: "คำบูชาก่อนสวด (นะโม เม • ยมมะราชาโน)",
      start: 0,
      end: 1,
    },
    {
      id: "cb-1-4",
      title: "บทที่ ๑–๔: อัญเชิญพระพุทธเจ้า ๒๘ พระองค์และอัครสาวก",
      start: 2,
      end: 5,
    },
    {
      id: "cb-5-9",
      title: "บทที่ ๕–๙: พระเถระและอสีติมหาสาวกประจำกาย",
      start: 6,
      end: 10,
    },
    {
      id: "cb-10-12",
      title: "บทที่ ๑๐–๑๒: พระปริตร ๔ ทิศและกำแพงแก้ว ๗ ชั้น",
      start: 11,
      end: 13,
    },
    {
      id: "cb-13-15",
      title: "บทที่ ๑๓–๑๕: ปัดเป่าอุปัทวะและอานุภาพพระรัตนตรัย",
      start: 14,
      end: 999,
    },
  ],
  "chumnum-thewada": [
    {
      id: "sacce-1",
      title: "ช่วงที่ ๑: สัคเค กาเม จะ รูเปฯ – ภุมมา จายันตุ เทวา",
      start: 0,
      end: 2,
    },
    {
      id: "sacce-2",
      title: "ช่วงที่ ๒: ติฏฐันตา สันติเก – ธัมมัสสะวะนะกาโล อะยัมภะทันตา",
      start: 3,
      end: 999,
    },
  ],
  "phaya-nak-naga": [
    {
      id: "naga-cp-1",
      title: "ช่วงที่ ๑: นะโม ๓ จบ • นะติตัง พญามะ (คำบูชาพญานาคราช)",
      start: 0,
      end: 1,
    },
    {
      id: "naga-cp-2",
      title: "ช่วงที่ ๒: กาย วาจา ใจ วันทาปู่ศรีสุทโธ • ขันธปริตร",
      start: 2,
      end: 3,
    },
  ],
  "luang-por-samret-saksit": [
    {
      id: "samret-cp-1",
      title: "ช่วงที่ ๑: ตั้งนะโม ๓ จบ",
      start: 0,
      end: 0,
    },
    {
      id: "samret-cp-2",
      title: "ช่วงที่ ๒: พุทธัง – ธัมมัง – สังฆัง สำเร็จ ศักดิ์สิทธิ์",
      start: 1,
      end: 3,
    },
  ],
  "khandha-paritta": [
    {
      id: "khandha-cp-1",
      title: "ช่วงที่ ๑: แผ่เมตตาถึงพญานาค ๔ ตระกูลและสรรพสัตว์",
      start: 0,
      end: 1,
    },
    {
      id: "khandha-cp-2",
      title: "ช่วงที่ ๒: ขอสรรพสัตว์เป็นสุข & นอบน้อมพระพุทธเจ้า ๗ พระองค์",
      start: 2,
      end: 3,
    },
  ],
  dhammacakkappavattana: [
    {
      id: "dhc-cp-1",
      title: "ภาคที่ ๑: อารัมภบท • ที่สุด ๒ อย่าง • ทางสายกลาง (มรรค ๘)",
      start: 0,
      end: 2,
    },
    {
      id: "dhc-cp-2",
      title: "ภาคที่ ๒: อริยสัจ ๔ (ทุกข์ สมุทัย นิโรธ มรรค)",
      start: 3,
      end: 4,
    },
    {
      id: "dhc-cp-3",
      title: "ภาคที่ ๓: ญาณทัสสนะ ๓ รอบ อาการ ๑๒",
      start: 5,
      end: 5,
    },
    {
      id: "dhc-cp-4",
      title: "ภาคที่ ๔: พระโกณฑัญญะได้ดวงตาเห็นธรรม • พุทธอุทาน",
      start: 6,
      end: 7,
    },
  ],
  anattalakkhana: [
    {
      id: "anl-cp-1",
      title: "ภาคที่ ๑: ขันธ์ ๕ (รูป เวทนา สัญญา สังขาร วิญญาณ) เป็นอนัตตา",
      start: 0,
      end: 2,
    },
    {
      id: "anl-cp-2",
      title: "ภาคที่ ๒: ไตรลักษณ์ถาม–ตอบ & ยถาภูตญาณทัสสนะ",
      start: 3,
      end: 4,
    },
    {
      id: "anl-cp-3",
      title: "ภาคที่ ๓: นิพพิทา วิราคะ วิมุตติ — ปัญจวัคคีย์บรรลุอรหันต์",
      start: 5,
      end: 5,
    },
  ],
  "pongkan-phai-10-thit": [
    {
      id: "p10-cp-1",
      title: "ช่วงที่ ๑: ทิศทั้ง ๔ หลัก (บูรพา • อาคเนย์ • ทักษิณ • หรดี)",
      start: 0,
      end: 3,
    },
    {
      id: "p10-cp-2",
      title: "ช่วงที่ ๒: ทิศที่เหลือ (ปัจฉิม • พายัพ • อุดร • อิสาณ)",
      start: 4,
      end: 7,
    },
    {
      id: "p10-cp-3",
      title: "ช่วงที่ ๓: เบื้องบนและเบื้องล่าง (อากาศ • ปฐวี)",
      start: 8,
      end: 9,
    },
  ],
  "mongkol-chakkawan-8-thit": [
    {
      id: "mc8-cp-1",
      title: "บทที่ ๑–๒: ขอบารมีพระพุทธเจ้า และพระธรรม",
      start: 0,
      end: 1,
    },
    {
      id: "mc8-cp-2",
      title: "บทที่ ๓–๔: ขอบารมีพระปัจเจกพุทธเจ้า และพระอริยสงฆ์",
      start: 2,
      end: 3,
    },
  ],
  "itipiso-noppakhro": [
    {
      id: "np-cp-1",
      title: "ชุดที่ ๑: พระอาทิตย์ • พระจันทร์ • พระอังคาร",
      start: 0,
      end: 2,
    },
    {
      id: "np-cp-2",
      title: "ชุดที่ ๒: พระพุธ • พระเสาร์ • พระพฤหัส",
      start: 3,
      end: 5,
    },
    {
      id: "np-cp-3",
      title: "ชุดที่ ๓: พระราหู • พระศุกร์ • พระเกตุ",
      start: 6,
      end: 8,
    },
  ],
};

/**
 * Build concise section checkpoints for a chant instead of listing every single line.
 * Keeps long chants easy to navigate so learners can skip already-mastered sections.
 */
export function getChantCheckpoints(chant: Chant): ChantCheckpoint[] {
  const total = chant.lines.length;
  if (total === 0) return [];

  // Special case: Yant Krophet displays all 8 day-color directions cleanly
  if (chant.hasDayColors) {
    return chant.lines.map((line, idx) => ({
      id: line.id,
      title: line.dayColor
        ? `${line.dayColor.day} • ${line.dayColor.colorName} (${toThaiDigits(
            line.dayColor.japaCount
          )} จบ)`
        : line.section ?? `บรรทัดที่ ${toThaiDigits(idx + 1)}`,
      startLineIndex: idx,
      endLineIndex: idx,
      lineCount: 1,
      dayColor: line.dayColor,
    }));
  }

  const customSpecs = SLUG_CHECKPOINT_GROUPS[chant.slug];
  if (customSpecs) {
    return customSpecs
      .filter((spec) => spec.start < total)
      .map((spec) => {
        const startLineIndex = Math.max(0, spec.start);
        const endLineIndex = Math.min(total - 1, spec.end);
        return {
          id: spec.id,
          title: spec.title,
          startLineIndex,
          endLineIndex,
          lineCount: endLineIndex - startLineIndex + 1,
        };
      });
  }

  // Default: use each line's own section for short chants (<= 4 lines)
  return chant.lines.map((line, idx) => ({
    id: line.id,
    title: line.section ?? `ช่วงที่ ${toThaiDigits(idx + 1)}`,
    startLineIndex: idx,
    endLineIndex: idx,
    lineCount: 1,
  }));
}
