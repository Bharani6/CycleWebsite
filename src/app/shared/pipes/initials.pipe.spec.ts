import { InitialsPipe } from './initials.pipe';

describe('InitialsPipe', () => {
  const pipe = new InitialsPipe();

  it('returns initials for first and last name', () => {
    expect(pipe.transform('Elena Rostova')).toBe('ER');
  });

  it('returns first two letters for single names', () => {
    expect(pipe.transform('Marcus')).toBe('MA');
  });

  it('handles empty or null values safely', () => {
    expect(pipe.transform('')).toBe('?');
    expect(pipe.transform(null)).toBe('?');
  });
});
