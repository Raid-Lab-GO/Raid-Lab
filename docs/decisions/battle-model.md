# Battle model: verified vs estimated

The full model is in [docs/dps-model.md](../dps-model.md) and in the app's "Como calculamos" tab (`packages/i18n/src/method.ts`); update both when a constant changes.

## Verified in the game master

`BATTLE_SETTINGS` and friendship templates (checked 2026-11-28): Melhor amigo 1.12×, `energyDeltaPerHealthLost` 0.5, dodge 500 ms, swap 1,000 ms, enemy attack interval 1.5 s. Groudon's current stats (270/228/205) give a 100% CP of 2,351 at level 20.

## Not in the game master (estimates)

Boss HP, boss CPM, raid timers, Super Mega (tier 7) HP and shields, and the Party Power charge rate. Party Power is modelled as an average share. The app and docs say these are community-measured or estimated, so results rank counters; they are not exact fight times.

**How to apply:** cite the source (game master key or "community-measured") next to every constant; pin tests to known numbers, not to whatever the code returns.
