const THAI_DIGITS = ["๐", "๑", "๒", "๓", "๔", "๕", "๖", "๗", "๘", "๙"];

/**
 * Converts all ASCII digits (0-9) in a number or string into Thai numerals (๐-๙).
 */
export function toThaiDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => THAI_DIGITS[Number(d)] ?? d);
}
