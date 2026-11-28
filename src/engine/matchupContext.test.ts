import { describe, expect, it } from 'vitest';
import { adventureDefMult, matchupContext } from './battleModel';
import { POKEMON_MAP } from './gameData';
import { calculateRaidBattle } from './raidBattle';
import { BATTLE, RAID_TIERS } from './raidTiers';
import { getCPM } from './stats';
import { machampVsTyranitar } from './testFixtures';

const tyranitar = POKEMON_MAP['tyranitar'];

describe('matchupContext', () => {
  it('builds the boss from base stats + 15 IVs at the tier CPM', () => {
    const ctx = matchupContext(machampVsTyranitar(), tyranitar);
    expect(ctx.bossAtk).toBeCloseTo((tyranitar.atk + 15) * RAID_TIERS['5'].cpm);
    expect(ctx.bossDef).toBeCloseTo((tyranitar.def + 15) * RAID_TIERS['5'].cpm);
    expect(ctx.defTypes).toEqual(['Rock', 'Dark']);
    expect(ctx.dodging).toBe(false);
  });

  it('applies shadow boss attack, dodging and Behemoth Blade', () => {
    const ctx = matchupContext(
      machampVsTyranitar({ bossShadow: true, dodgeBoss: 0.25, adventureEffect: 'blade', friendship: 1.1 }),
      tyranitar
    );
    expect(ctx.bossAtk).toBeCloseTo((tyranitar.atk + 15) * RAID_TIERS['5'].cpm * BATTLE.shadowAtkMult);
    expect(ctx.dodging).toBe(true);
    expect(ctx.sharedAtkMult).toBeCloseTo(1.1 * 1.1);
  });

  it('lists a repeated second type once and treats Party Power 0 as off', () => {
    const ctx = matchupContext(machampVsTyranitar({ defType2: 'Rock', partyPower: 0 }), tyranitar);
    expect(ctx.defTypes).toEqual(['Rock']);
    expect(ctx.partyPower).toBe(1);
  });

  it('gives Behemoth Bash a defense boost and nothing else one', () => {
    expect(adventureDefMult(machampVsTyranitar({ adventureEffect: 'bash' }))).toBe(1.1);
    expect(adventureDefMult(machampVsTyranitar({ adventureEffect: 'blade' }))).toBe(1);
  });
});

describe('guards', () => {
  it('returns no result for a move id that is not in the data', () => {
    expect(calculateRaidBattle(machampVsTyranitar({ defChargedId: 'NOT_A_MOVE' }))).toBeNull();
  });

  it('treats a non-numeric level as level 40', () => {
    expect(getCPM(Number.NaN)).toBe(getCPM(40));
  });
});
