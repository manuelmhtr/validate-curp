const getCheckDigit = require('../getCheckDigit');

describe('.getCheckDigit', () => {
  const testCases = {
    SABC560626MDFLRN01: '1',
    MOTR930411HJCRMN03: '3',
    MOTR930411HJCRMG73: '0',
    // Letter in position 17 (born in 2000 or later)
    MOTR050715HJCRMNA4: '4',
    XEXX010101HNEXXXA4: '4',
    // Name parts filled with X, used when a name has no letter for that position
    AXAX990101MDFXXX04: '4',
  };

  Object.keys(testCases).forEach((curp) => {
    const digit = testCases[curp];

    it(`returns "${digit}" as check digit for CURP "${curp}"`, () => {
      expect(getCheckDigit(curp)).toEqual(digit);
    });
  });
});
