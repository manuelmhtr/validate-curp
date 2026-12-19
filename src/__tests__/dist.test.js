// Checks that the browser build (dist/index.js) is up to date with the source.
// If this fails, run `pnpm build`.
const validateCurpFromSource = require('../index');
const validateCurpFromDist = require('../../dist/index');

describe('browser build (dist/index.js)', () => {
  it.each([
    ['motr930411hjcrmn03', undefined],
    ['MOTR930230HJCRMN04', undefined],
    ['MOTR930411HXXRMN06', undefined],
    ['MOTR930411HJCRMN09', undefined],
    ['FETO930411HJCRMN01', undefined],
    ['FETO930411HJCRMN01', { allowForbiddenWords: true }],
    ['MOTR000229HJCRMN08', undefined],
    ['MOTR930411HJCRMN0É3', undefined],
    [null, undefined],
    ['MOTR930411HJCRMN03', null],
  ])('gives the same result as the source for %j', (input, options) => {
    expect(validateCurpFromDist(input, options)).toEqual(validateCurpFromSource(input, options));
  });
});
