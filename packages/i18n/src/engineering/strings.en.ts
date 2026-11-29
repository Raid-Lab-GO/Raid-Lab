export const engineeringStringsEN = {
  title: 'Inside Raid Lab',
  description: 'How Raid Lab keeps game data reproducible, battle math testable and the site responsive.',
  flowTitle: 'From game data to a matchup',
  flow: [
    {
      title: 'Validate the inputs',
      text: 'Build scripts refresh Game Master snapshots and check IDs, move references and timestamps. A saved snapshot makes offline builds reproducible.',
    },
    {
      title: 'Calculate once in the engine',
      text: 'The TypeScript engine applies the same damage and type-effectiveness rules for the simulator, test fixtures and static pages.',
    },
    {
      title: 'Render for the task',
      text: 'Astro renders the Pokédex and reference pages to HTML. React islands power interactive controls. A Web Worker ranks raid counters off the page’s main thread.',
    },
  ],
  tradeoffsTitle: 'Design decisions',
  tradeoffs: [
    {
      title: 'Build output grows with the Pokédex',
      text: 'Pre-rendering both languages produces thousands of files. A visitor opens one species page at a time, without loading the full game database on that page.',
    },
    {
      title: 'Model limitations stay visible',
      text: 'Damage and Max Battle scenarios expose their assumptions. Boss measurements can change across events, so a result describes the chosen scenario.',
    },
    {
      title: 'Private inputs stay in the browser',
      text: 'Poke Genie imports and IV Vision screenshots are processed locally. Shared raid settings use a URL fragment.',
    },
  ],
  validationTitle: 'How changes are checked',
  validation:
    'The repository checks package boundaries, types, formatting, numerical regression tests and coverage before building. Chromium smoke tests exercise interactive routes under the production content policy.',
  methodology: 'Read the damage model',
  source: 'Browse the source',
  ci: 'See CI runs',
} as const;
