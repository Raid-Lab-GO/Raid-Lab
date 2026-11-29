import { describe, expect, it } from 'vitest';
import { eventStatus } from './updateEventBoard';

describe('event window', () => {
  const start = '2026-12-05T14:00:00.000';
  const end = '2026-12-05T17:00:00.000';

  it('compares a floating event against local 14:30 and a worldwide event against 17:30 UTC', () => {
    const localWallClock = Date.parse('2026-12-05T14:30:00Z');
    const instant = Date.parse('2026-12-05T17:30:00Z');
    expect(eventStatus(start, end, localWallClock)).toBe('current');
    expect(eventStatus(start + 'Z', end + 'Z', instant)).toBe('ended');
  });

  it('uses an inclusive start and exclusive end without guessing an unknown end', () => {
    expect(eventStatus(start, end, Date.parse(start + 'Z') - 1)).toBe('upcoming');
    expect(eventStatus(start, end, Date.parse(start + 'Z'))).toBe('current');
    expect(eventStatus(start, end, Date.parse(end + 'Z'))).toBe('ended');
    expect(eventStatus(start, '', Date.parse(start + 'Z'))).toBe('unconfirmed');
  });
});
