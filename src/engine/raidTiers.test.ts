import { describe, expect, it } from 'vitest';
import { RAID_TIERS, getRaidBossHp, getRaidTierInfo } from './raidTiers';
import type { RaidTier } from '../types/pokemon';

describe('raid tiers', () => {
  it('uses the custom HP with a 100 HP floor', () => {
    expect(getRaidTierInfo('custom', 40000).hp).toBe(40000);
    expect(getRaidTierInfo('custom', 5).hp).toBe(100);
    expect(getRaidTierInfo('custom', 0).hp).toBe(25000);
  });

  it('falls back to Tier 5 for an unknown tier', () => {
    expect(getRaidTierInfo('9' as RaidTier, 0)).toEqual(RAID_TIERS['5']);
  });

  it('getRaidBossHp reads the tier HP', () => {
    expect(getRaidBossHp('4', 0)).toBe(9000);
  });
});
