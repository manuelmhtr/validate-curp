const validateCurp = require('../index');
const getCheckDigit = require('../getCheckDigit');
const validStates = require('../validStates');
const forbiddenWords = require('../forbiddenWords.json');

// Appends the right check digit to the first 17 characters of a CURP.
const withCheckDigit = (base) => base + getCheckDigit(`${base}0`);

const invalid = (...errors) => ({ curp: null, isValid: false, errors });

describe('.validateCurp', () => {
  describe('when CURP is valid', () => {
    it('returns true for a valid person CURP', () => {
      const curp = 'MOTR930411HJCRMN03';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp,
        isValid: true,
      });
    });

    it('works with lowercase and symbols', () => {
      const curp = '  motr-930411/HjCR*mn03  ';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: 'MOTR930411HJCRMN03',
        isValid: true,
      });
    });
  });

  describe('option allowForbiddenWords', () => {
    it('returns valid for a CURP with a forbidden word when enabled', () => {
      const curp = 'FETO930411HJCRMN01';
      const response = validateCurp(curp, { allowForbiddenWords: true });
      expect(response).toEqual({
        curp,
        isValid: true,
      });
    });

    it('still reports other errors when enabled', () => {
      const curp = 'FETO931311HJCRMN06';
      const response = validateCurp(curp, { allowForbiddenWords: true });
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_DATE', 'INVALID_CHECK_DIGIT'],
      });
    });

    it('reports FORBIDDEN_WORD by default and when disabled', () => {
      const curp = 'FETO930411HJCRMN01';
      const expected = {
        curp: null,
        isValid: false,
        errors: ['FORBIDDEN_WORD'],
      };
      expect(validateCurp(curp)).toEqual(expected);
      expect(validateCurp(curp, {})).toEqual(expected);
      expect(validateCurp(curp, { allowForbiddenWords: false })).toEqual(expected);
    });
  });

  describe('support for special cases', () => {
    it('return valid for "foreign" state (NE)', () => {
      const curp = 'MOTR930411HNERMN03';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp,
        isValid: true,
      });
    });

    it('return valid for "foreign" CURPs with 17 characters', () => {
      const curp = 'GOXE760210HNENXR09';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp,
        isValid: true,
      });
    });
  });

  describe('birth date validation', () => {
    const invalidDateResponse = {
      curp: null,
      isValid: false,
      errors: ['INVALID_DATE'],
    };

    it.each([
      ['February 30th', 'MOTR930230HJCRMN04'],
      ['February 31st', 'MOTR930231HJCRMN05'],
      ['April 31st', 'MOTR930431HJCRMN03'],
      ['February 29th of a non-leap year (2001)', 'MOTR010229HJCRMNA5'],
      ['February 29th of 1900 (digit in position 17 means 19xx)', 'MOTR000229HJCRMN08'],
      ['a date in the future (letter in position 17 means 20xx)', 'MOTR991231HJCRMNA5'],
    ])('returns INVALID_DATE for %s', (_, curp) => {
      expect(validateCurp(curp)).toEqual(invalidDateResponse);
    });

    it.each([
      ['February 29th of 2000 (letter in position 17)', 'MOTR000229HJCRMNA8'],
      ['a 2000s birth date', 'MOTR050715HJCRMNA4'],
    ])('returns valid for %s', (_, curp) => {
      expect(validateCurp(curp)).toEqual({ curp, isValid: true });
    });
  });

  describe('input normalization', () => {
    it('removes whitespace and ASCII punctuation', () => {
      const response = validateCurp('MOTR.930411 HJCR_MN03\n');
      expect(response).toEqual({ curp: 'MOTR930411HJCRMN03', isValid: true });
    });

    it.each([
      ['accented letters', 'MOTR930411HJCRMN0É3'],
      ['emoji', 'MOTR930411HJCRMN03🙂'],
    ])('does not silently drop %s', (_, curp) => {
      expect(validateCurp(curp)).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_FORMAT'],
      });
    });

    it.each([
      ['an array', ['MOTR930411HJCRMN03']],
      ['an array of parts', ['MOTR930411', 'HJCRMN03']],
      ['undefined', undefined],
      ['a number', 930411],
      ['an object', { toString: () => 'MOTR930411HJCRMN03' }],
    ])('returns INVALID_FORMAT when input is %s', (_, input) => {
      expect(validateCurp(input)).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_FORMAT'],
      });
    });
  });

  describe('when CURP is not valid', () => {
    it('does not report FORBIDDEN_WORD when the format is invalid', () => {
      expect(validateCurp('CACA')).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_FORMAT'],
      });
    });

    it('should return false when CURP has Ñ', () => {
      const curp = 'MOTR930411HJCRMÑ03';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_FORMAT'],
      });
    });

    it('should return not valid and specify errors when input is not a string', () => {
      const curp = null;
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_FORMAT'],
      });
    });

    it('should return not valid and specify errors when format is incorrect', () => {
      const curp = 'INVALID_CURP';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_FORMAT'],
      });
    });

    it('should return not valid and specify errors when format is correct but date is not', () => {
      const curp = 'MOTR931311HJCRMN02';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_DATE'],
      });
    });

    it('should return not valid and specify errors when format is correct but state is not', () => {
      const curp = 'MOTR930411HXXRMN06';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_STATE'],
      });
    });

    it('should return not valid and specify errors when check digit is not correct', () => {
      const curp = 'MOTR930411HJCRMN06';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_CHECK_DIGIT'],
      });
    });

    it('should return not valid and specify errors when contains a forbidden word', () => {
      const curp = 'FETO930411HJCRMN01';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['FORBIDDEN_WORD'],
      });
    });

    it('should return multiple errors when is required', () => {
      const curp = 'FETO931311HJCRMN06';
      const response = validateCurp(curp);
      expect(response).toEqual({
        curp: null,
        isValid: false,
        errors: ['INVALID_DATE', 'INVALID_CHECK_DIGIT', 'FORBIDDEN_WORD'],
      });
    });
  });

  describe('format rules', () => {
    it.each([
      ['an empty string', ''],
      ['only separators', ' - . / '],
      ['17 characters', 'MOTR930411HJCRMN0'],
      ['19 characters', 'MOTR930411HJCRMN033'],
      ['a consonant as the 2nd character', 'MBTR930411HJCRMN01'],
      ['a digit in the initials', 'M0TR930411HJCRMN08'],
      ['a sex other than H or M', 'MOTR930411XJCRMN07'],
      ['a vowel where an inner consonant is expected', 'MOTR930411HJCAMN03'],
      ['a letter as the last character', 'MOTR930411HJCRMN0A'],
      ['non-ASCII look-alike letters', 'ＭOTR930411HJCRMN03'],
    ])('returns INVALID_FORMAT for %s', (_, curp) => {
      expect(validateCurp(curp)).toEqual(invalid('INVALID_FORMAT'));
    });

    it.each([
      ['sex M', 'MOTR930411MJCRMN03'],
      ['X as the 2nd character (no inner vowel)', 'MXTR930411HJCRMN00'],
      ['X in the inner consonants (no consonant available)', 'MOTR930411HJCXXX02'],
    ])('returns valid for %s', (_, curp) => {
      expect(validateCurp(curp)).toEqual({ curp, isValid: true });
    });

    it('removes tabs and line breaks', () => {
      expect(validateCurp('MOTR\t930411\nHJCR MN03')).toEqual({
        curp: 'MOTR930411HJCRMN03',
        isValid: true,
      });
    });
  });

  describe('birth date boundaries', () => {
    it.each([
      ['month 00', 'MOTR930011HJCRMN07'],
      ['day 00', 'MOTR930400HJCRMN02'],
      ['day 32', 'MOTR930132HJCRMN07'],
      ['February 29th of a non-leap year in the 1900s (1997)', 'MOTR970229HJCRMN01'],
    ])('returns INVALID_DATE for %s', (_, curp) => {
      expect(validateCurp(curp)).toEqual(invalid('INVALID_DATE'));
    });

    it.each([
      ['January 1st, 1900', 'MOTR000101HJCRMN01'],
      ['December 31st, 1999', 'MOTR991231HJCRMN05'],
      ['February 29th of a leap year in the 1900s (1996)', 'MOTR960229HJCRMN04'],
    ])('returns valid for %s', (_, curp) => {
      expect(validateCurp(curp)).toEqual({ curp, isValid: true });
    });

    describe('compared with the current date', () => {
      beforeEach(() => {
        jest.useFakeTimers({ now: new Date('2026-06-15T12:00:00Z') });
      });

      afterEach(() => {
        jest.useRealTimers();
      });

      it('accepts someone born today', () => {
        const curp = 'MOTR260615HJCRMNA4';
        expect(validateCurp(curp)).toEqual({ curp, isValid: true });
      });

      it('rejects a birth date of tomorrow', () => {
        expect(validateCurp('MOTR260616HJCRMNA5')).toEqual(invalid('INVALID_DATE'));
      });
    });
  });

  describe('states', () => {
    it.each(validStates)('accepts state "%s"', (state) => {
      const curp = withCheckDigit(`MOTR930411H${state}RMN0`);
      expect(validateCurp(curp)).toEqual({ curp, isValid: true });
    });
  });

  describe('forbidden words', () => {
    it.each(forbiddenWords)('rejects "%s"', (word) => {
      const curp = withCheckDigit(`${word}930411HJCRMN0`);
      expect(validateCurp(curp)).toEqual(invalid('FORBIDDEN_WORD'));
    });
  });

  describe('options', () => {
    it.each([
      ['null', null],
      ['undefined', undefined],
      ['an empty object', {}],
    ])('works when options is %s', (_, options) => {
      expect(validateCurp('FETO930411HJCRMN01', options)).toEqual(invalid('FORBIDDEN_WORD'));
      expect(validateCurp('MOTR930411HJCRMN03', options)).toEqual({
        curp: 'MOTR930411HJCRMN03',
        isValid: true,
      });
    });
  });

  describe('multiple errors', () => {
    it('reports date, state and check digit errors together, in order', () => {
      expect(validateCurp('MOTR931311HXXRMN09')).toEqual(
        invalid('INVALID_DATE', 'INVALID_STATE', 'INVALID_CHECK_DIGIT'),
      );
    });

    it('reports a forbidden word together with other errors', () => {
      expect(validateCurp('FETO930411HXXRMN04')).toEqual(
        invalid('INVALID_STATE', 'FORBIDDEN_WORD'),
      );
    });

    it('returns a new errors array on every call', () => {
      const first = validateCurp('XYZ');
      first.errors.push('CHANGED');
      expect(validateCurp('XYZ')).toEqual(invalid('INVALID_FORMAT'));
    });
  });
});
