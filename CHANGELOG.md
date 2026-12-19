# Changelog
All notable changes to this project will be documented in this file.

## [1.1.0] - 2026-12-18
### Added
- Option to allow forbidden words (`allowForbiddenWords`), by [Angel Guerra Acosta](https://github.com/Aacosta-d)
- TypeScript declarations (`types` in `package.json`).
- `lint` script, run in CI.

### Fixed
- Impossible dates (e.g. February 30th, April 31st) were accepted as valid.
- The birth year century is now taken from the 17th character (digit: 19xx, letter: 20xx), so leap years are checked correctly and future birth dates are rejected.
- Accented letters, emoji and other non-ASCII characters were silently removed, making some invalid inputs valid. Only whitespace and ASCII symbols are removed now.
- Non-string inputs (arrays, objects, numbers) are reported as `INVALID_FORMAT` instead of being converted to strings.
- `FORBIDDEN_WORD` is no longer reported when the format is invalid.
- The browser build in `dist/` now includes the `allowForbiddenWords` option.
- CI runs on a Node.js version supported by Yarn 4.

### Changed
- The npm package now only includes `dist/` and the type declarations.

## [1.0.0] - 2022-07-24
### Added
- First version of the project.
