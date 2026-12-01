import getIndex from './get-index';

interface Test {
  arrayLength: number;
  index: number;
  wrapping: boolean;
  result: number;
}

const tests: Test[] = [
  // Normal behavior (no wrapping)
  { arrayLength: 5, index: 0, wrapping: false, result: 0 },
  { arrayLength: 5, index: 1, wrapping: false, result: 1 },
  { arrayLength: 5, index: 4, wrapping: false, result: 4 },
  // Clamp
  { arrayLength: 5, index: 10, wrapping: false, result: 4 },

  // Wrapping
  { arrayLength: 5, index: 6, wrapping: true, result: 1 },
  { arrayLength: 5, index: 10, wrapping: true, result: 0 },
  { arrayLength: 5, index: -1, wrapping: true, result: 4 },
];

describe('getIndex', () => {
  it('is a function', () => {
    expect(typeof getIndex).toBe('function');
  });

  it('works', () => {
    tests.forEach(({ arrayLength, index, wrapping, result }) => {
      expect(getIndex(arrayLength, index, wrapping)).toEqual(result);
    });
  });
});
