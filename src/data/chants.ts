import { Chant } from "@/types/chant";
import { BEGINNER_CHANTS } from "./chants/beginner";
import { TRI_RATANA_CHANTS } from "./chants/tri-ratana";
import { CEREMONY_CHANTS } from "./chants/ceremony";
import { SUTTA_CHANTS } from "./chants/sutta";
import { KATHA_CHANTS } from "./chants/katha";
import { BELIEF_CHANTS } from "./chants/belief";

export const CHANTS: Chant[] = [
  ...BEGINNER_CHANTS,
  ...TRI_RATANA_CHANTS,
  ...CEREMONY_CHANTS,
  ...SUTTA_CHANTS,
  ...KATHA_CHANTS,
  ...BELIEF_CHANTS,
];

export const CEREMONY_SEQUENCE = CHANTS.filter(
  (c) => typeof c.ceremonyOrder === "number"
).sort((a, b) => (a.ceremonyOrder ?? 99) - (b.ceremonyOrder ?? 99));

export function getChantBySlug(slug: string): Chant | undefined {
  return CHANTS.find((c) => c.slug === slug);
}

export function getNextChant(currentSlug: string): Chant {
  const idx = CHANTS.findIndex((c) => c.slug === currentSlug);
  if (idx === -1 || idx === CHANTS.length - 1) return CHANTS[0];
  return CHANTS[idx + 1];
}
