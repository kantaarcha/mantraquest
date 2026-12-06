import { TypingFont } from "@/types/chant";

export interface TypingFontOption {
  value: TypingFont;
  label: string;
  shortLabel: string;
  className: string;
}

export const TYPING_FONT_OPTIONS: TypingFontOption[] = [
  {
    value: "thasadith",
    label: "Thasadith (ค่าเริ่มต้น • คมชัด สุขุม)",
    shortLabel: "Thasadith",
    className: "typing-font-thasadith",
  },
  {
    value: "chulacharas",
    label: "ChulaCharasNew (จุฬาลงกรณ์ • สง่างาม)",
    shortLabel: "ChulaCharasNew",
    className: "typing-font-chulacharas",
  },
  {
    value: "google-sans-thai",
    label: "Google Sans Thai (โมเดิร์น ไร้หัว อ่านไว)",
    shortLabel: "Google Sans Thai",
    className: "typing-font-google-sans-thai",
  },
  {
    value: "sarabun",
    label: "Sarabun (สารบรรณ • ทางการ อ่านสบายตา)",
    shortLabel: "Sarabun",
    className: "typing-font-sarabun",
  },
  {
    value: "noto-serif-thai",
    label: "Noto Serif Thai (ตัวมีเชิง • สไตล์คัมภีร์)",
    shortLabel: "Noto Serif Thai",
    className: "typing-font-noto-serif-thai",
  },
  {
    value: "noto-sans-thai-looped",
    label: "Noto Sans Thai Looped (มีหัวชัด • สังเกตพินทุ)",
    shortLabel: "Noto Thai Looped",
    className: "typing-font-noto-sans-thai-looped",
  },
  {
    value: "ibm-plex-thai",
    label: "IBM Plex Sans Thai (เรียบหรู สมดุลสายตา)",
    shortLabel: "IBM Plex Thai",
    className: "typing-font-ibm-plex-thai",
  },
  {
    value: "prompt",
    label: "Prompt (เรขาคณิต โปร่งสบาย)",
    shortLabel: "Prompt",
    className: "typing-font-prompt",
  },
];

const FONT_SET = new Set<string>(TYPING_FONT_OPTIONS.map((opt) => opt.value));

export function resolveTypingFont(value: unknown): TypingFont {
  if (typeof value === "string" && FONT_SET.has(value)) {
    return value as TypingFont;
  }
  return "thasadith";
}

export function getTypingFontClass(font: TypingFont | string | undefined): string {
  const resolved = resolveTypingFont(font);
  return (
    TYPING_FONT_OPTIONS.find((opt) => opt.value === resolved)?.className ??
    "typing-font-thasadith"
  );
}
