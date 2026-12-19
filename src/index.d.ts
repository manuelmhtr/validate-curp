export default function validateCurp<T extends string>(curp: T, options?: { allowForbiddenWords?: boolean }): {
  isValid: boolean,
  curp?: T,
  errors?: ('INVALID_FORMAT' | 'INVALID_DATE' | 'INVALID_STATE' | 'INVALID_CHECK_DIGIT' | 'FORBIDDEN_WORD')[]
};
