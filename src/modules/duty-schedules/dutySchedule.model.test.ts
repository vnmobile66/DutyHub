import { describe, expect, it } from 'vitest';
import { getDutyStatus } from './dutySchedule.model.js';

describe('getDutyStatus', () => {
  it.each([[0, 0, 'ENOUGH'], [3, 0, 'EMPTY'], [3, 2, 'SHORTAGE'], [3, 3, 'ENOUGH'], [3, 4, 'EXCESS']] as const)('returns %s for required=%s actual=%s', (required, actual, expected) => {
    expect(getDutyStatus(required, actual)).toBe(expected);
  });
});
