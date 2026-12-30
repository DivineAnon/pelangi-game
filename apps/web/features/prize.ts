import { earnedBadges, isUnlocked, worlds } from '@pelangi/content';
import type { Profile } from '@pelangi/game-core';
import { activeChild, useStore } from '@/services/store';
import type { Prize } from './Celebration';

/** Runs `record` and reports what the child gained by it. */
export function prizeFor(before: Profile, record: () => void): Prize {
  record();
  const after = activeChild(useStore.getState().save)!.profile;
  const gained = (now: string[], then: string[]) => now.filter((x) => !then.includes(x));
  return {
    stars: after.stars - before.stars, coins: after.coins - before.coins,
    sticker: gained(after.stickers, before.stickers)[0], animal: gained(after.animals, before.animals)[0],
    newWorld: worlds.some((_, i) => isUnlocked(after, i) && !isUnlocked(before, i)),
    badges: gained(earnedBadges(after), earnedBadges(before)),
  };
}
