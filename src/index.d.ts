declare namespace validateCurp {
  type ErrorCode =
    | 'INVALID_FORMAT'
    | 'INVALID_DATE'
    | 'INVALID_STATE'
    | 'INVALID_CHECK_DIGIT'
    | 'FORBIDDEN_WORD';

  interface Options {
    allowForbiddenWords?: boolean;
  }

  interface ValidResult {
    isValid: true;
    curp: string;
    errors?: undefined;
  }

  interface InvalidResult {
    isValid: false;
    curp: null;
    errors: ErrorCode[];
  }

  type Result = ValidResult | InvalidResult;
}

declare function validateCurp(curp: string, options?: validateCurp.Options): validateCurp.Result;

export = validateCurp;
