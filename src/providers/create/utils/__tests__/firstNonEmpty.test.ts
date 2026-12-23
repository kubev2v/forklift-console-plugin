import { describe, expect, it } from '@jest/globals';

import { firstNonEmpty } from '../firstNonEmpty';

describe('firstNonEmpty', () => {
  it('returns undefined when no value is provided', () => {
    expect(firstNonEmpty()).toBeUndefined();
  });

  it('skips undefined values', () => {
    expect(firstNonEmpty(undefined, 'us-east-1')).toBe('us-east-1');
  });

  it('skips whitespace-only values', () => {
    expect(firstNonEmpty('  ', undefined, 'us-east-1')).toBe('us-east-1');
  });

  it('trims and returns the first non-empty value', () => {
    expect(firstNonEmpty('  us-east-1  ', 'us-east-2')).toBe('us-east-1');
  });

  it('returns undefined when every value is empty', () => {
    expect(firstNonEmpty(undefined, ' ', '')).toBeUndefined();
  });
});
