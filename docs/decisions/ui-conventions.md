# UI conventions

Hiago's preferences, given as feedback on 2026-11-28. Follow them in every new screen.

## No captions; "i" tips instead

**Decision:** no caption or subtitle text under fields, headers or buttons. An explanation goes in an "i" next to the field name that opens a bubble on tap.

**Why:** Hiago wants a layout clear enough not to need captions, and tap-to-open works the same on phones.

**How to apply:** use `src/components/ui/InfoTip.tsx` (usually through `FieldLabel`). The text goes in `info.*` in both string files.

## Shared controls

- Dropdowns use `ui/GlassSelect.tsx`; native `<select>` is out.
- Switches use `ui/SegmentedControl.tsx` (or the small pill groups already used in toolbars).
- Elite TM / legacy moves carry the `ui/LegacyBadge.tsx` tag: "Legado" in pt-BR, "Legacy" in English.
- The Mega ally boost is an Off / 1.1× / 1.3× switch (`config.megaAllyBoost`), not a list of Pokémon.
- The boss-moveset mode control was removed: rankings use the boss moves picked in the Simulator, and the time bar marks the best, average and worst case (`engine/bossScenarios.ts`).

## Official pt-BR game terms

**Decision:** pt-BR text uses the words the game itself uses, never a literal translation.

**Examples:** "Ataque", not "Golpe"; "Ataque Ágil" and "Ataque Carregado"; "PC" and "PS"; "Sombroso"; "Reide"; friendship levels Bom amigo / Ótimo amigo / Ultra-amigo / Melhor amigo.

**How to apply:** when unsure of a term, check how the game shows it in pt-BR before inventing one.

## Phones first

Every screen must work at phone width (the app has a bottom tab bar on phones). Large lists get a compact view: the Team tab has a gallery/list switch and a search box because a Poke Genie import can add hundreds of Pokémon.
