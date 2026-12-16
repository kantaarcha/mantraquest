export interface ThaiKey {
  id: string;
  normal: string;
  shift: string;
  width?: "normal" | "wide" | "space";
}

export const THAI_KEDMANEE_ROWS: ThaiKey[][] = [
  [
    { id: "Backquote", normal: "_", shift: "%" },
    { id: "Digit1", normal: "ๅ", shift: "+" },
    { id: "Digit2", normal: "/", shift: "๑" },
    { id: "Digit3", normal: "-", shift: "๒" },
    { id: "Digit4", normal: "ภ", shift: "๓" },
    { id: "Digit5", normal: "ถ", shift: "๔" },
    { id: "Digit6", normal: "ุ", shift: "ู" },
    { id: "Digit7", normal: "ึ", shift: "฿" },
    { id: "Digit8", normal: "ค", shift: "๕" },
    { id: "Digit9", normal: "ต", shift: "๖" },
    { id: "Digit0", normal: "จ", shift: "๗" },
    { id: "Minus", normal: "ข", shift: "๘" },
    { id: "Equal", normal: "ช", shift: "๙" },
  ],
  [
    { id: "KeyQ", normal: "ๆ", shift: "๐" },
    { id: "KeyW", normal: "ไ", shift: "\"" },
    { id: "KeyE", normal: "ำ", shift: "ฎ" },
    { id: "KeyR", normal: "พ", shift: "ฑ" },
    { id: "KeyT", normal: "ะ", shift: "ธ" },
    { id: "KeyY", normal: "ั", shift: "ํ" },
    { id: "KeyU", normal: "ี", shift: "๊" },
    { id: "KeyI", normal: "ร", shift: "ณ" },
    { id: "KeyO", normal: "น", shift: "ฯ" },
    { id: "KeyP", normal: "ย", shift: "ญ" },
    { id: "BracketLeft", normal: "บ", shift: "ฐ" },
    { id: "BracketRight", normal: "ล", shift: "," },
    { id: "Backslash", normal: "ฃ", shift: "ฅ" },
  ],
  [
    { id: "KeyA", normal: "ฟ", shift: "ฤ" },
    { id: "KeyS", normal: "ห", shift: "ฆ" },
    { id: "KeyD", normal: "ก", shift: "ฏ" },
    { id: "KeyF", normal: "ด", shift: "โ" },
    { id: "KeyG", normal: "เ", shift: "ฌ" },
    { id: "KeyH", normal: "้", shift: "็" },
    { id: "KeyJ", normal: "่", shift: "๋" },
    { id: "KeyK", normal: "า", shift: "ษ" },
    { id: "KeyL", normal: "ส", shift: "ศ" },
    { id: "Semicolon", normal: "ว", shift: "ซ" },
    { id: "Quote", normal: "ง", shift: "." },
  ],
  [
    { id: "ShiftLeft", normal: "Shift", shift: "Shift", width: "wide" },
    { id: "KeyZ", normal: "ผ", shift: "(" },
    { id: "KeyX", normal: "ป", shift: ")" },
    { id: "KeyC", normal: "แ", shift: "ฉ" },
    { id: "KeyV", normal: "อ", shift: "ฮ" },
    { id: "KeyB", normal: "ิ", shift: "ฺ" },
    { id: "KeyN", normal: "ื", shift: "์" },
    { id: "KeyM", normal: "ท", shift: "?" },
    { id: "Comma", normal: "ม", shift: "ฒ" },
    { id: "Period", normal: "ใ", shift: "ฬ" },
    { id: "Slash", normal: "ฝ", shift: "ฦ" },
    { id: "ShiftRight", normal: "Shift", shift: "Shift", width: "wide" },
  ],
  [{ id: "Space", normal: "แป้นเว้นวรรค", shift: "เว้นวรรค", width: "space" }],
];

export interface KeyMatch {
  keyId: string;
  needsShift: boolean;
  label: string;
}

export function findThaiKeyForChar(char: string): KeyMatch | null {
  if (!char) return null;
  if (char === " ") {
    return { keyId: "Space", needsShift: false, label: "แป้นเว้นวรรค" };
  }
  for (const row of THAI_KEDMANEE_ROWS) {
    for (const k of row) {
      if (k.id === "ShiftLeft" || k.id === "ShiftRight" || k.id === "Space") continue;
      if (k.normal === char) {
        return { keyId: k.id, needsShift: false, label: k.normal };
      }
      if (k.shift === char) {
        return { keyId: k.id, needsShift: true, label: `Shift + ${k.normal}` };
      }
    }
  }
  return null;
}
