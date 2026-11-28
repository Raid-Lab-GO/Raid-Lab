# DPS model

All of this lives in `src/utils/calculator.ts`. `calculateRaidBattle(config)` simulates one attacker against one boss, `rankAttackerMovesets` runs it for every moveset of one attacker, and `rankTopCounters` runs a faster copy of the same math over every Pokémon in `pokemon.json`. The tests in `src/utils/calculator.test.ts` pin the parts below that have a known right answer.

## Stats

- **CP multiplier (CPM):** the official table in half-level steps from 1 to 51. Whole levels come from the game master (`PLAYER_LEVEL_SETTINGS`); half levels use the game's rule `sqrt((a² + b²) / 2)`. `getCPM` snaps to the nearest half level and clamps to 1..51.
- **Attacker:** `atk = (base + IV) × CPM`, same for def; HP is `floor((base sta + IV) × CPM)`.
- **Shadow attacker:** atk × 1.2, def × 0.833.
- **Boss:** base stats + 15 IVs, times a fixed boss CPM: 0.5974 for tier 1, 0.73 for tier 3, 0.79 for tier 5 and above (including Mega, tier 6 and tier 7). A shadow boss gets atk × 1.2.
- **Boss HP** is fixed per tier: 600 (T1), 3,600 (T3), 15,000 (T5), 22,500 (T6), 25,000 (T7), or a custom value.

## Damage per hit

```
damage = floor(0.5 × power × attackerAtk / defenderDef × multiplier) + 1
```

`multiplier` is the product of:

| Factor | Value |
| --- | --- |
| STAB | 1.2 when the move type matches one of the attacker's types |
| Type effectiveness | 1.6 / 0.625 / 0.390625 per defending type, multiplied for dual types |
| Weather | 1.2 when the selected weather boosts the move's type (from `WEATHER_AFFINITY_*`); applies to the boss's moves too |
| Mega boost | 1.3 for moves of the Mega's types, 1.1 for any other move. A Mega or Primal attacker boosts itself; an ally Mega (`megaAllyId`) boosts everyone. Only the highest boost applies. Primal Kyogre, Primal Groudon and Mega Rayquaza use their fixed type sets from `PRIMAL_EVO_SETTINGS`. |
| Friendship | the selected friendship level's bonus |
| Behemoth Blade (adventure effect) | atk × 1.1. Behemoth Bash gives def × 1.1 instead. |

Party Power multiplies charged move damage after rounding. A dodged boss charged move is scaled by the dodge setting.

## DPS, TDO and time to win

- **Cycle:** the attacker uses `ceil(chargedEnergy / fastEnergy)` fast moves, then one charged move. `DPS = cycle damage / cycle time`, with move durations from the game master.
- **Boss DPS:** the same cycle for the boss's moveset, against the attacker's def.
- **Time to faint** = attacker HP / boss DPS. **TDO** = DPS × time to faint.
- **Top counters** use 15/15/15 IVs at the chosen level, and can sort by DPS, TDO or ER = `(DPS³ × TDO)^¼`.
- **Solo check:** faints = `ceil(bossHP / TDO)`; time = bossHP / DPS plus 10 seconds per relobby. It's soloable if that fits in 300 seconds with at most 6 faints. The suggested team size is total time / 300, rounded up.

## Known gaps

These all make results less exact as fight times. They mostly cancel out when you compare counters against each other, which is what the rankings are for.

- **No energy from damage taken.** Attackers in raids also gain energy when hit; here they only gain it from fast moves, so tanky attackers with expensive charged moves are slightly undervalued.
- **Energy doesn't carry over** between cycles: `ceil` rounds the number of fast moves up every cycle.
- **No boss move delay.** Real bosses wait about 1.5 to 2.5 seconds between attacks, so boss DPS here is too high and TDO too low.
- **No fight start delay, latency or charge-move animation time** beyond the move's own duration. Moves have `damageWindowStart` and `damageWindowEnd` in `moves.json` now, but nothing uses them yet.
- **Relobby is a flat 10 seconds** and the raid timer a flat 300 seconds.
- **Boss CPM and HP are fixed per tier.** Elite, Shadow, Max/Dynamax and special event bosses with other values aren't modeled except through the custom HP field.
- **Party Power** applies to every charged move, not only when the party meter is full.
- **Dodging** is a single multiplier on boss charged moves; the time lost dodging isn't counted.
- **No Max moves, no Mega signature moves** (`VM_MOVE_*`), and Hidden Power uses the Normal-type entry's numbers for every type.
