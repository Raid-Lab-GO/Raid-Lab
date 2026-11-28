import { describe, expect, it } from 'vitest';
import type { BattleConfig } from '../types/pokemon';
import {
  CPM_TABLE,
  POKEMON_MAP,
  calculateRaidBattle,
  computeCp,
  getCPM,
  getMegaMultiplier,
  getWeatherMultiplier,
  rankTopCounters,
} from './calculator';

// Machamp (Counter / Dynamic Punch), level 40 hundo, vs a Tier 5 Tyranitar.
function machampVsTyranitar(patch: Partial<BattleConfig> = {}): BattleConfig {
  return {
    attackerId: 'machamp',
    defenderId: 'tyranitar',
    atkLevel: 40,
    atkIV: 15,
    defIV: 15,
    staIV: 15,
    atkFastId: 'COUNTER',
    atkChargedId: 'DYNAMIC_PUNCH',
    atkShadow: false,
    defType1: 'Rock',
    defType2: 'Dark',
    defFastId: 'BITE',
    defChargedId: 'CRUNCH',
    bossShadow: false,
    raidTier: '5',
    customHp: 25000,
    weather: 'none',
    friendship: 1,
    megaAllyId: '',
    partyPower: 1,
    adventureEffect: 'none',
    dodgeBoss: 1,
    ...patch,
  };
}

describe('CP multiplier table', () => {
  it('covers every half level from 1 to 51', () => {
    const levels = Object.keys(CPM_TABLE)
      .map(Number)
      .sort((a, b) => a - b);
    expect(levels).toHaveLength(101);
    expect(levels[0]).toBe(1);
    expect(levels[levels.length - 1]).toBe(51);
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBe(0.5);
      expect(CPM_TABLE[levels[i]]).toBeGreaterThan(CPM_TABLE[levels[i - 1]]);
    }
  });

  it('matches official values', () => {
    expect(getCPM(1)).toBe(0.094);
    expect(getCPM(1.5)).toBeCloseTo(0.13513743, 7);
    expect(getCPM(15)).toBeCloseTo(0.51739395, 8);
    expect(getCPM(20)).toBe(0.5974);
    expect(getCPM(25)).toBe(0.667934);
    expect(getCPM(30)).toBe(0.7317);
    expect(getCPM(35)).toBe(0.76156384);
    expect(getCPM(39.5)).toBeCloseTo(0.78747359, 7);
    expect(getCPM(40)).toBe(0.7903);
    expect(getCPM(50)).toBe(0.8403);
    expect(getCPM(51)).toBe(0.8453);
  });

  it('snaps to the nearest half level and clamps to 1..51', () => {
    expect(getCPM(40.3)).toBe(getCPM(40.5));
    expect(getCPM(0)).toBe(getCPM(1));
    expect(getCPM(60)).toBe(getCPM(51));
  });

  it('gives the well-known hundo CPs', () => {
    const cp = (id: string, level: number) => computeCp(POKEMON_MAP[id], level, 15, 15, 15);
    expect(cp('mewtwo', 40)).toBe(4178);
    expect(cp('mewtwo', 50)).toBe(4724);
    expect(cp('groudon', 20)).toBe(2351);
    expect(cp('groudon', 25)).toBe(2939);
    expect(cp('rayquaza', 20)).toBe(2191);
    expect(cp('machamp', 40)).toBe(3056);
  });
});

describe('weather boost', () => {
  it('only boosts move types the weather boosts', () => {
    expect(getWeatherMultiplier('FIGHTING', 'cloudy')).toBe(1.2);
    expect(getWeatherMultiplier('FIGHTING', 'sunny')).toBe(1);
    expect(getWeatherMultiplier('FIRE', 'sunny')).toBe(1.2);
    expect(getWeatherMultiplier('DARK', 'fog')).toBe(1.2);
    expect(getWeatherMultiplier('ICE', 'none')).toBe(1);
  });

  it('Machamp vs Tyranitar: base damage per hit', () => {
    const r = calculateRaidBattle(machampVsTyranitar())!;
    expect(r.fastDmg).toBe(23);
    expect(r.chargedDmg).toBe(147);
    expect(r.fastsNeeded).toBe(6);
    expect(r.cycleTime).toBe(8.5);
    expect(r.dps).toBeCloseTo((6 * 23 + 147) / 8.5, 10);
  });

  it('cloudy weather boosts Fighting moves', () => {
    const r = calculateRaidBattle(machampVsTyranitar({ weather: 'cloudy' }))!;
    expect(r.fastWeather).toBe(1.2);
    expect(r.fastDmg).toBe(27);
    expect(r.chargedDmg).toBe(176);
  });

  it('weather that does not boost Fighting changes nothing for the attacker', () => {
    const base = calculateRaidBattle(machampVsTyranitar())!;
    const sunny = calculateRaidBattle(machampVsTyranitar({ weather: 'sunny' }))!;
    expect(sunny.fastDmg).toBe(base.fastDmg);
    expect(sunny.chargedDmg).toBe(base.chargedDmg);
    expect(sunny.dps).toBe(base.dps);
  });

  it('fog boosts the boss Dark moves but not the Fighting attacker', () => {
    const base = calculateRaidBattle(machampVsTyranitar())!;
    const fog = calculateRaidBattle(machampVsTyranitar({ weather: 'fog' }))!;
    expect(fog.dps).toBe(base.dps);
    expect(fog.bossDps).toBeGreaterThan(base.bossDps);
  });
});

describe('Mega boost', () => {
  const p = (id: string) => POKEMON_MAP[id];

  it('is off without any Mega', () => {
    expect(getMegaMultiplier('FIGHTING', p('machamp'), null)).toBe(1);
  });

  it('Megas boost their own attacks automatically', () => {
    expect(getMegaMultiplier('GHOST', p('gengar_mega'))).toBe(1.3);
    expect(getMegaMultiplier('POISON', p('gengar_mega'))).toBe(1.3);
    expect(getMegaMultiplier('FIGHTING', p('gengar_mega'))).toBe(1.1);
  });

  it('an ally Mega gives 1.3x to its types and 1.1x to the rest', () => {
    expect(getMegaMultiplier('FIGHTING', p('machamp'), p('lucario_mega'))).toBe(1.3);
    expect(getMegaMultiplier('FIGHTING', p('machamp'), p('gengar_mega'))).toBe(1.1);
  });

  it('Primals boost their fixed type sets', () => {
    expect(getMegaMultiplier('ELECTRIC', p('raikou'), p('kyogre_primal'))).toBe(1.3);
    expect(getMegaMultiplier('GRASS', p('raikou'), p('groudon_primal'))).toBe(1.3);
    expect(getMegaMultiplier('PSYCHIC', p('mewtwo'), p('rayquaza_mega'))).toBe(1.3);
    expect(getMegaMultiplier('ICE', p('mewtwo'), p('kyogre_primal'))).toBe(1.1);
  });

  it('boosts do not stack: the best one applies', () => {
    expect(getMegaMultiplier('GHOST', p('gengar_mega'), p('lucario_mega'))).toBe(1.3);
    expect(getMegaMultiplier('FIGHTING', p('gengar_mega'), p('lucario_mega'))).toBe(1.3);
  });

  it('Machamp with a Mega Lucario ally gets the same-type boost', () => {
    const r = calculateRaidBattle(machampVsTyranitar({ megaAllyId: 'lucario_mega' }))!;
    expect(r.fastMega).toBe(1.3);
    expect(r.fastDmg).toBe(30);
  });

  it('Machamp with a Mega Gengar ally gets only the 1.1x boost', () => {
    const r = calculateRaidBattle(machampVsTyranitar({ megaAllyId: 'gengar_mega' }))!;
    expect(r.fastMega).toBe(1.1);
    expect(r.fastDmg).toBe(25);
  });

  it('top counters apply the self-boost to Mega attackers', () => {
    const config = machampVsTyranitar();
    const filters = { includeShadow: false, includeMega: true, includeUnreleased: false };
    const list = rankTopCounters(config, filters, 'dps', 40, 2000);
    const lucario = list.find((e) => e.pokemon.id === 'lucario_mega')!;
    expect(lucario).toBeDefined();
    const direct = calculateRaidBattle({
      ...config,
      attackerId: 'lucario_mega',
      atkFastId: lucario.fastMove.id,
      atkChargedId: lucario.chargedMove.id,
    })!;
    expect(direct.fastMega).toBe(1.3);
    expect(lucario.dps).toBeCloseTo(direct.dps, 10);
  });
});
