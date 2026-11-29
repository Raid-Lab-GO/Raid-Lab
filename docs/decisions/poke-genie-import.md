# Poke Genie import (2026-11-28, PR #15)

**Decision:** the Team tab imports a Poke Genie CSV export in the browser. Only rows with all three IVs, a fast move and a charged move are added; the rest are counted by reason. Re-importing the same file adds nothing. Files over 20 MB are refused.

**Why:** Hiago scans his collection in Poke Genie and wants it in Raid Lab without typing each Pokémon.

## Format facts (Hiago's export, Nov 2026, 2,918 rows)

- English names. Columns used: `Name, Form, Atk IV, Def IV, Sta IV, Level Min, Quick Move, Charge Move, Charge Move 2, Shadow/Purified` (0 normal, 1 Shadow, 2 Purified).
- `Form` is empty or `Normal` for the base form; region words `Alola/Galar/Hisui/Paldea`; `Mega` when scanned while Mega Evolved (imported as the base form); `Shield` is Zamazenta Crowned Shield.
- Only about 4% of rows carry moves (Poke Genie only knows them for Pokémon scanned from the detail screen): 123 imported, 0 unmatched species or moves.

## How to apply

- Code: `apps/web/src/state/csv.ts`, `pokeGenieMatch.ts`, `pokeGenieImport.ts`; UI in `apps/web/src/components/raid/team/`. If a species, form or move fails to match, extend `pokeGenieMatch.ts` and add a test.
- Hiago's real export is private: never commit it. Tests use made-up rows under the real header.
- Both `Charge Move` and `Charge Move 2` are imported and stored (`secondChargedMoveId` on `SavedTeamPokemon`). The Team tab evaluates both charged moves against the current boss and loads the higher-DPS move when sending the Pokémon to the simulator.
