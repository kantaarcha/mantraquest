import { ACHIEVEMENT_BADGES } from "@/lib/achievements";
import { UserProgress } from "@/types/chant";

export interface MindfulnessWallet {
  badgePoints: number;
  practicePoints: number;
  activityPoints: number;
  totalEarned: number;
  spentPoints: number;
  availablePoints: number;
}

export function calculateMindfulnessWallet(
  progress: UserProgress
): MindfulnessWallet {
  const badgePoints = ACHIEVEMENT_BADGES.filter((badge) =>
    badge.checkUnlocked(progress)
  ).reduce((sum, badge) => sum + badge.rewardPoint, 0);

  const chantEntries = Object.values(progress.chants);
  const totalTyping = chantEntries.reduce((s, c) => s + c.completedTyping, 0);
  const totalMemorize = chantEntries.reduce((s, c) => s + c.completedMemorize, 0);

  // Every completed typing round earns +10 pts, memorize round earns +8 pts
  const practicePoints = totalTyping * 10 + totalMemorize * 8;
  const activityPoints = progress.activityPoints ?? 0;
  const totalEarned = badgePoints + practicePoints + activityPoints;
  const spentPoints = progress.spentPoints ?? 0;
  const availablePoints = Math.max(0, totalEarned - spentPoints);

  return {
    badgePoints,
    practicePoints,
    activityPoints,
    totalEarned,
    spentPoints,
    availablePoints,
  };
}
