const { toPaise, fromPaise } = require('../utils/money');

describe('toPaise', () => {
  test.each([
    [0, 0], [1, 100], [0.1, 10], [1.15, 115], [19.99, 1999], ['200.50', 20050], [-0.07, -7], ['-0', 0],
    [70368744177.66, 7036874417766],
  ])('%p → %p', (input, paise) => {
    expect(toPaise(input)).toBe(paise);
  });

  test.each([[1.234], ['abc'], [''], ['1e3'], [NaN], [Infinity], [null], [true], [[5]], [{}], [1e21], ['90071992547410.00']])(
    'rejects %p', (input) => {
      expect(() => toPaise(input)).toThrow();
    }
  );

  test('every amount from 0.00 to 1000.00 survives a round trip', () => {
    for (let paise = 0; paise <= 100000; paise++) {
      if (toPaise(fromPaise(paise)) !== paise) throw new Error(`lost ${paise}`);
    }
  });
});
