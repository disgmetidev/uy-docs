# Examples

[Versión en español](EXAMPLES.es.md)

Usage of `uy-docs` by task. The signatures and error codes are in the
[README](../README.md#api), which also has integration examples for a web form, a
Discord bot, Express and CSV cleaning.

A `// =>` comment is the value of the expression on that line. All numbers here are
samples or published public-body numbers. Accepting one says nothing about whether it
exists or whom it belongs to.

## Install

```sh
npm install uy-docs
```

With ESM:

```js
import { parseCi } from 'uy-docs';

parseCi('1.234.567-2').ok; // => true
```

With CommonJS:

```js
const { parseCi } = require('uy-docs');

parseCi('1.234.567-2').ok; // => true
```

## Cedula

```js
import { parseCi, isValidCi, normalizeCi, formatCi, maskCi, formatAsYouTypeCi, checkDigitCi } from 'uy-docs/ci';

isValidCi('1.234.567-2'); // => true
isValidCi('1.234.567-3'); // => false
normalizeCi('1.234.567-2'); // => '12345672'
formatCi('12345672'); // => '1.234.567-2'
maskCi('12345672'); // => '1.234.***-*'
maskCi('12345672', { visible: 0 }); // => '*.***.***-*'
formatAsYouTypeCi('12345'); // => '1.234.5'
checkDigitCi('1234567'); // => 2

const result = parseCi('12345672');
result.value.base; // => '1234567'
result.value.checkDigit; // => 2
result.value.rule; // => 'seven-digit'
```

## RUT

```js
import { parseRut, normalizeRut, formatRut, maskRut } from 'uy-docs/rut';

normalizeRut('21-176335-001-8'); // => '211763350018'
formatRut('211763350018'); // => '21 176335 001 8'
maskRut('211763350018'); // => '21 17**** *** *'

const { value } = parseRut('211763350018');
value.series; // => '176335'
value.checkDigitMatches; // => true
value.checkDigitStatus; // => 'unconfirmed'

// Validity is structure only. The check digit rule is not official.
const typo = parseRut('211763350019');
typo.ok; // => true
typo.value.checkDigitMatches; // => false
```

When `checkDigitMatches` is `false`, ask the user to look at the number again; do not
refuse it on that alone. See [SOURCES.md](SOURCES.md).

## License plates

```js
import { parseMatricula, formatMatricula, maskMatricula } from 'uy-docs/matricula';

const { value } = parseMatricula('ctx 1234');
value.canonical; // => 'CTX1234'
value.department; // => 'Rocha'
value.category.name; // => 'taxi'

formatMatricula('CTX1234', { space: false }); // => 'CTX1234'
maskMatricula('CTX1234'); // => 'CTX **34'

// Department and category come only with a listed category.
parseMatricula('SBC 1234').value.department; // => undefined
```

## Telephone numbers

```js
import { parseTelefono, normalizeTelefono, formatTelefono } from 'uy-docs/telefono';

normalizeTelefono('099 123 456'); // => '+59899123456'
normalizeTelefono('+598 99 123 456'); // => '+59899123456'
formatTelefono('+59899123456'); // => '099 123 456'
formatTelefono('099123456', { style: 'international' }); // => '+598 99 123 456'
parseTelefono('099123456').value.kind; // => 'mobile'
parseTelefono('2901 2345').value.kind; // => 'landline-montevideo'
parseTelefono('0800 1234').value.e164; // => null
```

## Handling errors

`parseX` never throws. The other functions throw `TypeError` for anything but a string,
and return `null` or `false` for a string that does not parse.

```js
import { parseCi, formatCi } from 'uy-docs/ci';

parseCi('').error.code; // => 'EMPTY'
parseCi('12a4567').error.code; // => 'INVALID_CHARACTERS'
parseCi(12345672).error.code; // => 'INVALID_TYPE'
formatCi('1.234.567-3'); // => null
```

Error messages are in English. To show your own text, map the codes:

```js
import { parseCi } from 'uy-docs/ci';

const MESSAGES = {
  INVALID_CHECK_DIGIT: 'Revise el número: el dígito verificador no coincide.',
  INVALID_LENGTH: 'Faltan o sobran dígitos.',
};

function messageFor(input) {
  const result = parseCi(input);
  return result.ok ? '' : MESSAGES[result.error.code] ?? 'El número no es válido.';
}

messageFor('1.234.567-3'); // => 'Revise el número: el dígito verificador no coincide.'
messageFor('1.234.567-2'); // => ''
```

## Guessing the type

```js
import { detectDocument } from 'uy-docs';

detectDocument('CTX 1234').map((c) => c.type); // => ['matricula']
detectDocument('hello'); // => []
```

The result can hold more than one type, so let the user choose when it does.

## Test data

For tests and sample data only. A `seed` gives the same value on every run. There is no
RUT generator.

```js
import { generateCi, generateMatricula, generateTelefono, isValidCi, parseTelefono } from 'uy-docs';

generateCi({ seed: 1 }) === generateCi({ seed: 1 }); // => true
isValidCi(generateCi()); // => true
generateMatricula({ shape: 'LLLNNN' }).length; // => 6
parseTelefono(generateTelefono({ kind: 'mobile' })).value.kind; // => 'mobile'
```

## Command line

```console
$ npx uy-docs ci 1.234.567-2
1.234.567-2
$ npx uy-docs ci 12345672 --mask
1.234.***-*
$ npx uy-docs ci 1.234.567-3
invalid: INVALID_CHECK_DIGIT Check digit does not match.
$ npx uy-docs ci --check-digit 1234567
2
$ npx uy-docs tel 099 123 456
099 123 456
```

Arguments are kept in shell history. Use `--stdin` for real documents.
