# Changelog
All notable changes to this project will be documented in this file.

## [1.2.0] - 2026-12-19
### Added
- An [online demo](https://manuelmhtr.github.io/validate-curp/) in `docs/` to validate CURPs and try the options in the browser. `pnpm build` also writes the copy of the library it uses (`docs/validate-curp.js`). The npm package is unchanged.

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
- Passing `null` as `options` threw a `TypeError`.
- The browser build in `dist/` now includes the `allowForbiddenWords` option.
- CI was broken: it ran on Node.js 16 with a package manager setup that no longer worked.

### Changed
- The npm package now only includes `dist/` and the type declarations.
- Development now uses pnpm instead of Yarn.
- Updated development dependencies: Rollup 5 (with `@rollup/plugin-terser` replacing the deprecated `rollup-plugin-terser`), Jest 30, Babel 7.29 and ESLint 10. Linting now uses ESLint's recommended rules instead of the Airbnb config, which does not support recent ESLint versions.

## [1.0.0] - 2022-07-24
### Added
- First version of the project.
