# validate-curp

[![Tests](https://github.com/manuelmhtr/validate-curp/actions/workflows/tests.yml/badge.svg)](https://github.com/manuelmhtr/validate-curp/actions/workflows/tests.yml)
[![npm version](https://img.shields.io/npm/v/validate-curp)](https://www.npmjs.com/package/validate-curp)
[![npm downloads](https://img.shields.io/npm/dm/validate-curp)](https://www.npmjs.com/package/validate-curp)
![TypeScript types included](https://img.shields.io/badge/types-included-blue)
[![License](https://img.shields.io/github/license/manuelmhtr/validate-curp?color=blue)](LICENSE)

Validate Mexican [CURPs](https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Registro_de_Poblaci%C3%B3n) (_Clave Única de Registro de Población_) in Node.js and the browser, and find out exactly why one is invalid.

**[Try it in your browser →](https://manuelmhtr.github.io/validate-curp/)**

```js
const validateCurp = require('validate-curp');

validateCurp('motr930411hjcrmn03');
// => { isValid: true, curp: 'MOTR930411HJCRMN03' }

validateCurp('MOTR930230HJCRMN04');
// => { isValid: false, curp: null, errors: ['INVALID_DATE'] }
```

## Features

- ✅ **More than a regex.** Checks the structure, the birth date, the state, the check digit and the list of forbidden words.
- 🔍 **Tells you what's wrong.** Every invalid CURP comes back with a list of error codes, so you can show users a useful message.
- 🧹 **Forgiving input.** Accepts lowercase letters, spaces and separators such as `-` or `.`, and returns the CURP cleaned up.
- 🪶 **Tiny, with zero dependencies.** About 1.4 KB gzipped.
- 🟦 **TypeScript ready.** Type declarations are included.
- 🌐 **Runs anywhere.** Node.js, bundlers, or a plain `<script>` tag.

## Install

```shell
npm install validate-curp
```

Or with pnpm or Yarn:

```shell
pnpm add validate-curp
yarn add validate-curp
```

### Browser

Load it from a CDN. It adds a global `validateCurp` function:

```html
<script src="https://cdn.jsdelivr.net/gh/manuelmhtr/validate-curp@v1.1.0/dist/index.js"></script>
<script>
  var result = validateCurp('motr930411hjcrmn03');
  console.log(result.isValid); // true
</script>
```

> Pin a version as shown above in production. `@latest` is also available, but it may change under you.

## Usage

### CommonJS

```js
const validateCurp = require('validate-curp');

const result = validateCurp(input);

if (result.isValid) {
  save(result.curp); // Always the clean, uppercase CURP
} else {
  console.log(result.errors); // e.g. ['INVALID_CHECK_DIGIT']
}
```

### ES modules and TypeScript

```ts
import validateCurp from 'validate-curp';

const result = validateCurp(input);

if (result.isValid) {
  result.curp; // string
} else {
  result.errors; // validateCurp.ErrorCode[]
}
```

In TypeScript, the default import needs `esModuleInterop` (on by default in most setups). Without it, use `import validateCurp = require('validate-curp');`.

The result type is split on `isValid`, so TypeScript knows `curp` is a string when the CURP is valid, and that `errors` is present when it isn't.

## API

### `validateCurp(curp, [options])`

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| `curp` | `string` | The CURP to validate. Any value that is not a string is reported as `INVALID_FORMAT`. |
| `options` | `object` | Optional settings (see below). |

#### Options

| Option | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `allowForbiddenWords` | `boolean` | `false` | Skip the `FORBIDDEN_WORD` check. Useful for CURPs issued before that rule existed. All other checks still apply. |

```js
validateCurp('FETO930411HJCRMN01');
// => { isValid: false, curp: null, errors: ['FORBIDDEN_WORD'] }

validateCurp('FETO930411HJCRMN01', { allowForbiddenWords: true });
// => { isValid: true, curp: 'FETO930411HJCRMN01' }
```

#### Returns

| Property | Type | Description |
| -------- | ---- | ----------- |
| `isValid` | `boolean` | Whether the input is a valid CURP. |
| `curp` | `string \| null` | The cleaned-up CURP, or `null` when it is invalid. |
| `errors` | `string[]` | Only present when the CURP is invalid: every reason it failed (see below). |

**Input clean-up:** the input is uppercased, and whitespace and ASCII symbols such as `-`, `.`, `/` or `_` are removed, so `' motr-930411-hjcrmn03 '` is valid. Any other character, such as accented letters, `Ñ` or emoji, is kept and makes the CURP invalid.

### Error codes

| Error | Meaning | Example |
| ----- | ------- | ------- |
| `INVALID_FORMAT` | The input doesn't have the length or structure of a CURP. When the format is wrong, no other check runs. | `XYZ` |
| `INVALID_DATE` | The birth date doesn't exist or is in the future. | `MOTR931311HJCRMN02` (month 13)<br>`MOTR930230HJCRMN04` (February 30th) |
| `INVALID_STATE` | The state code isn't one of the [valid states](src/validStates.js). | `MOTR930411HXXRMN06` (state `XX`) |
| `INVALID_CHECK_DIGIT` | The last character doesn't match the calculated check digit. | `MOTR930411HJCRMN09` (should end in `3`) |
| `FORBIDDEN_WORD` | The first four letters form one of the [words RENAPO doesn't allow](src/forbiddenWords.json) (from the [official guide](http://www.ordenjuridico.gob.mx/Federal/PE/APF/APC/SEGOB/Instructivos/InstructivoNormativo.pdf)). | `FETO930411HJCRMN01` |

A CURP can have several errors at once, for example `['INVALID_DATE', 'INVALID_CHECK_DIGIT']`.

## How a CURP is built

A CURP has 18 characters. This is what the library checks in each part:

```
 M O T R  9 3 0 4 1 1  H  J C  R M N  0  3
 └──┬──┘  └────┬────┘  │  └┬┘  └─┬─┘  │  │
    │          │       │   │     │    │  └─ Check digit, calculated from the first 17 characters
    │          │       │   │     │    └──── Homoclave: a digit if born before 2000, a letter from 2000 on
    │          │       │   │     └───────── First inner consonant of each surname and of the given name
    │          │       │   └─────────────── State of birth (NE = born abroad)
    │          │       └─────────────────── Sex: H (hombre) or M (mujer)
    │          └─────────────────────────── Birth date: YYMMDD
    └────────────────────────────────────── First surname's initial and first inner vowel,
                                            second surname's initial, given name's initial
```

The century of the birth date comes from the homoclave (position 17), so leap years are checked against the right year: `000229` is valid for someone born in 2000 but not in 1900.

## Limitations

This library checks that a CURP **is well formed and internally consistent**. It works offline and doesn't check that the CURP was actually issued to someone: only RENAPO, the government registry, can confirm that.

## Development

```shell
pnpm install
pnpm test    # run the tests
pnpm lint    # run ESLint
pnpm build   # build dist/index.js and the demo's copy in docs/
```

The [online demo](https://manuelmhtr.github.io/validate-curp/) is the static page in [`docs/`](docs/index.html). After `pnpm build`, open it by serving that folder, for example with `npx serve docs`.

## Used by

| <a href="https://www.zenfi.mx/"><img src="https://avatars.githubusercontent.com/u/68744962?s=200&v=4" width="64" alt="Zenfi"></a><br/>Zenfi | <a href="https://www.yotepresto.com/"><img src="https://avatars.githubusercontent.com/u/31322412?s=200&v=4" width="64" alt="Yotepresto"></a><br/>Yotepresto | <a href="https://uphold.com/"><img src="https://avatars.githubusercontent.com/u/7734494?s=200&v=4" width="64" alt="Uphold"></a><br/>Uphold | <a href="https://github.com/FintecimalGit"><img src="https://avatars.githubusercontent.com/u/40803240?s=200&v=4" width="64" alt="Fintecimal"></a><br/>Fintecimal |
| :--: | :--: | :--: | :--: |

Using `validate-curp` in your project? [Open a pull request](https://github.com/manuelmhtr/validate-curp/pulls) to add your team.

## Related

- [validate-rfc](https://github.com/manuelmhtr/validate-rfc): validate Mexican RFCs (tax IDs).
- [Verifier](https://rapidapi.com/manuelmhtr/api/verifier): check whether an RFC is registered with the SAT or is blacklisted.

## License

[MIT](LICENSE)
