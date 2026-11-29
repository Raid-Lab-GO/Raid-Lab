import { describe, expect, it } from 'vitest';
import { normalizeEvents, normalizeRaids } from './build-events.mjs';

const { eventID, name, link } = {
  eventID: 'game-event_1',
  name: 'Raid &amp; Max',
  link: 'https://leekduck.com/events/game-event_1/',
};
const event = {
  eventID,
  name,
  link,
  start: '2026-12-05T14:00:00',
  end: '2026-12-05T17:00:00.000',
};

describe('event feed', () => {
  it('preserves local wall times, absolute times and unannounced events', () => {
    const [local, worldwide, undated] = normalizeEvents([
      event,
      {
        ...event,
        eventID: 'global',
        link: 'https://leekduck.com/events/global/',
        start: event.start + 'Z',
        end: event.end + 'Z',
      },
      { ...event, eventID: 'undated', link: 'https://leekduck.com/events/undated/', start: null, end: null },
    ]);
    expect(local).toEqual({
      id: eventID,
      name: 'Raid & Max',
      url: link,
      start: '2026-12-05T14:00:00.000',
      end: event.end,
    });
    expect(worldwide.start).toBe('2026-12-05T14:00:00.000Z');
    expect(undated.end).toBeNull();
  });

  it.each([
    [[], 'feed size'],
    [[event, event], 'Duplicate event'],
    [[{ ...event, link: 'https://example.com/events/game-event_1/' }], 'event URL'],
    [[{ ...event, start: '2026-02-30T14:00:00' }], 'calendar date'],
    [[{ ...event, end: '2026-12-05T13:00:00' }], 'time range'],
    [[{ ...event, end: event.end + 'Z' }], 'time range'],
  ])('rejects invalid feeds before replacement', (input, message) => {
    expect(() => normalizeEvents(input)).toThrow(message);
  });
});

describe('raid feed', () => {
  it('keeps only fields rendered on the event board', () => {
    expect(normalizeRaids([{ name: 'Pikachu', tier: '1-Star Raids', canBeShiny: true, image: 'ignored' }])).toEqual([
      { name: 'Pikachu', tier: '1-Star Raids', shiny: true },
    ]);
    expect(() => normalizeRaids([{ name: 'Pikachu', tier: '1-Star Raids' }])).toThrow('shiny availability');
  });
});
