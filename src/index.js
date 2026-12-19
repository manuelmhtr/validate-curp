const getCheckDigit = require('./getCheckDigit');
const forbiddenWords = require('./forbiddenWords.json');
const validStates = require('./validStates');

const CURP_REGEXP = /^[A-Z][AEIOUX][A-Z]{2}[0-9]{6}[HM][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/;
const INVALID_FORMAT_ERROR = 'INVALID_FORMAT';
const INVALID_DATE_ERROR = 'INVALID_DATE';
const INVALID_STATE_ERROR = 'INVALID_STATE';
const INVALID_CHECK_DIGIT_ERROR = 'INVALID_CHECK_DIGIT';
const FORBIDDEN_WORD_ERROR = 'FORBIDDEN_WORD';

// Whitespace and ASCII punctuation are treated as separators and removed. Any
// other character (accented letters, Ñ, emoji...) is kept so the format check
// rejects it instead of it being silently dropped.
const SEPARATORS_REGEXP = /[\s!-/:-@[-`{-~]/g;

const parseInput = (input) => {
  if (typeof input !== 'string') return '';
  return input.toUpperCase().replace(SEPARATORS_REGEXP, '');
};

// The 17th character tells the century of the birth date:
// a digit for people born before 2000, a letter for 2000 onwards.
const getBirthYear = (curp) => {
  const shortYear = Number(curp.slice(4, 6));
  const isBornBefore2000 = /\d/.test(curp.charAt(16));
  return (isBornBefore2000 ? 1900 : 2000) + shortYear;
};

const validateDate = (curp) => {
  const year = getBirthYear(curp);
  const month = Number(curp.slice(6, 8));
  const day = Number(curp.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate = date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
  return isRealDate && date.getTime() <= Date.now();
};

const validateCheckDigit = (curp) => {
  const digit = curp.slice(-1);
  const expected = getCheckDigit(curp);
  return expected === digit;
};

const validateState = (curp) => {
  const state = curp.slice(11, 13);
  return validStates.includes(state);
};

const hasForbiddenWords = (curp) => {
  const prefix = curp.slice(0, 4);
  return forbiddenWords.includes(prefix);
};

const validate = (curp, { allowForbiddenWords = false } = {}) => {
  const errors = [];
  const hasValidFormat = CURP_REGEXP.test(curp);
  const hasValidDate = hasValidFormat ? validateDate(curp) : true;
  const hasValidState = hasValidFormat ? validateState(curp) : true;
  const hasValidDigit = hasValidFormat ? validateCheckDigit(curp) : true;
  if (!hasValidFormat) errors.push(INVALID_FORMAT_ERROR);
  if (!hasValidDate) errors.push(INVALID_DATE_ERROR);
  if (!hasValidState) errors.push(INVALID_STATE_ERROR);
  if (!hasValidDigit) errors.push(INVALID_CHECK_DIGIT_ERROR);
  if (hasValidFormat && !allowForbiddenWords && hasForbiddenWords(curp)) {
    errors.push(FORBIDDEN_WORD_ERROR);
  }
  return errors;
};

const getValidResponse = (curp) => ({
  isValid: true,
  curp,
});

const getInvalidResponse = (errors) => ({
  isValid: false,
  curp: null,
  errors,
});

module.exports = (input, options) => {
  const curp = parseInput(input);
  const errors = validate(curp, options || {});
  const isValid = errors.length === 0;

  return isValid ? getValidResponse(curp) : getInvalidResponse(errors);
};
