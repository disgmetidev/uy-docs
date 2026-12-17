# uy-docs

[Versión en español](README.es.md)

Parses, validates, normalizes, formats, masks and generates test data for Uruguayan
cedula numbers, RUT, license plates and telephone numbers. There is no RUT generator. It checks structure and, for
the cedula, the check digit: it never says that a document exists, is current or belongs to anyone.

## Install

```sh
npm install uy-docs
```

Node 18 or later, browsers and workers. No dependencies. ESM and CommonJS, with types.

## Examples

```js
import { parseCi, normalizeTelefono, maskCi } from 'uy-docs';

parseCi('1.234.567-2').value.canonical; // '12345672'
parseCi('1.234.567-3').error.code;      // 'INVALID_CHECK_DIGIT'
normalizeTelefono('099 123 456');       // '+59899123456'
maskCi('12345672');                     // '1.234.***-*'
```

```js
const { parseRut } = require('uy-docs/rut');
```

Subpaths: `uy-docs/ci`, `uy-docs/rut`, `uy-docs/matricula`, `uy-docs/telefono`.

More, by task and with their results: [docs/EXAMPLES.md](docs/EXAMPLES.md).

## API

`X` is `Ci`, `Rut`, `Matricula` or `Telefono`. Every function is pure except the
generators, which use randomness.

| Signature | Returns |
|---|---|
| `parseX(input)` | `{ ok: true, value }` or `{ ok: false, error: { code, message } }`. Does not throw |
| `isValidX(input)` | `boolean` |
| `normalizeX(input)` | canonical string, or `null` if `parseX` fails |
| `formatX(input, options?)` | readable string, or `null` |
| `maskX(input, options?)` | masked string, or `null` |
| `formatAsYouTypeX(partial)` | partially formatted string; does not validate |
| `generateX(options?)` | a structurally valid string, for test data. Not provided for RUT |

Returned objects are frozen. All functions except `parseX` and the generators throw
`TypeError` when the input is not a string. Numbers are refused because they lose
leading zeros.

Complexity: input longer than 64 characters is rejected from its length alone, so every
function runs in bounded time. `formatAsYouTypeX` reads at most the first 64 characters.

Accepted characters: ASCII digits, ASCII letters where the type has them, and the
separators listed below, in any position. Everything else is rejected, including tabs,
line breaks, non-breaking spaces, full-width and Arabic-Indic digits and bidirectional
control characters. Trim or convert such input before calling.

### Error codes

| Code | Meaning |
|---|---|
| `INVALID_TYPE` | not a string |
| `TOO_LONG` | more than 64 characters |
| `EMPTY` | no digits or letters |
| `INVALID_CHARACTERS` | a character outside the accepted set |
| `INVALID_LENGTH` | wrong number of digits or characters |
| `INVALID_CHECK_DIGIT` | cedula only |
| `UNSUPPORTED_FORMAT` | matricula and telefono: the shape or prefix is not supported |

Messages are constant strings and never contain the input.

### Cedula

Separators: space, `.`, `-`.

```ts
parseCi(input: string): ParseResult<Ci>
// { type: 'ci', canonical: '12345672', base: '1234567', checkDigit: 2,
//   rule: 'seven-digit' | 'legacy-unverified', formatted: '1.234.567-2' }
checkDigitCi(base: string): number | null   // base of 6 or 7 digits
maskCi(input: string, { visible = 4 }?): string | null
generateCi({ rng?, seed? }?): string
```

Errors: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`,
`INVALID_CHECK_DIGIT`.

Six-digit bases are reported as `legacy-unverified`. `visible` counts leading digits and
is capped at the base length minus three, because the check digit follows from the base.

`formatAsYouTypeCi` treats seven typed digits as a seven-digit base still missing its
check digit, unless the text has the form `123.456-7`.

### RUT

Separators: space, `.`, `-`. Eleven digits are read as twelve with a leading zero.

```ts
parseRut(input: string): ParseResult<Rut>
// { type: 'rut', canonical: '211763350018', prefix: '21', series: '176335',
//   suffix: '001', checkDigit: 8, checkDigitMatches: true,
//   checkDigitStatus: 'unconfirmed', formatted: '21 176335 001 8' }
isValidRut(input: string): boolean   // twelve digits; the check digit is NOT considered
maskRut(input: string, { visible = 4 }?): string | null   // capped at 5
```

Errors: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`.

**`isValidRut` checks structure only**: twelve digits, or eleven with the leading zero
dropped. It accepts any such string, typing mistakes included. Prefix and suffix values
are not enforced, because no official source gives them. The same holds for `parseRut`,
`normalizeRut`, `formatRut` and `maskRut`.

**The check digit rule is not official.** DGI classified the algorithm as reserved. The
rule used matched all 2909 numbers of a published registry, so `checkDigitMatches` is a
reason to ask the user to look again, not to refuse the number. See
[docs/SOURCES.md](docs/SOURCES.md). There is no `generateRut` and no function that returns
the check digit: DGI reserved the algorithm so that valid-looking numbers cannot be
manufactured. This is not a barrier, since the rule can be read in the source. The
grouping in `formatted` is a convention of this package.

### Matricula

Separators: space, `-`. Letters are upper-cased.

```ts
parseMatricula(input: string): ParseResult<Matricula>
// { type: 'matricula', canonical: 'CTX1234', letters: 'CTX', digits: '1234',
//   shape: 'LLLNNNN', department: 'Rocha',
//   category: { code: 'TX', name: 'taxi' }, formatted: 'CTX 1234' }
formatMatricula(input: string, { space = true }?): string | null
maskMatricula(input: string, { visible = 2 }?): string | null  // trailing digits
generateMatricula({ rng?, seed?, shape = 'LLLNNNN' }?): string // or 'LLLNNN'
```

Errors: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`,
`UNSUPPORTED_FORMAT`.

`department` and `category` appear together, and only on four-digit plates whose first
letter and following pair are both in the SUCIVE list, which states them for category
plates. `category` is what the letters mean in that list, not a registry answer.
At least two digits stay masked; the letters are shown.

### Telefono

Separators: space, `.`, `-`, `(`, `)`, and a leading `+`.

```ts
parseTelefono(input: string): ParseResult<Telefono>
// { type: 'telefono', kind: 'mobile', canonical: '+59899123456',
//   nationalNumber: '99123456', e164: '+59899123456',
//   formatted: '099 123 456', international: '+598 99 123 456' }
formatTelefono(input: string, { style = 'national' }?): string | null // or 'international'
maskTelefono(input: string, { visible = 3, style = 'international' }?): string | null
generateTelefono({ rng?, seed?, kind = 'mobile' }?): string
```

Errors: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`,
`UNSUPPORTED_FORMAT`.

`kind` is `mobile`, `landline-montevideo`, `landline-interior` or `service`. Services
(three-digit codes, 0800, 0805, 0900 to 0909, 90 numbers) have `e164` and
`international` set to `null`, and their canonical form is the national digits.
There is no operator field: mobile numbers are portable.

Accepted spellings of the same mobile number: `+598 99 123 456`, `0059899123456`,
`099123456`, `99123456`. `59899123456` without `+` or `00` is rejected.

### detectDocument

```ts
detectDocument(input: string): readonly { type, canonical, formatted, checkDigit }[]
```

Returns every type that parses the input, possibly none. `checkDigit` is `matched`,
`matched-unconfirmed`, `mismatched-unconfirmed` or `none`. Known ambiguities:

* eight digits starting with 2, 4 or 9 can be a telephone number and, when the last
  digit matches, a cedula;
* a match by check digit happens by chance for about one in ten random digit strings;
* every string of 11 or 12 digits is a RUT candidate.

### Generators

`rng` returns a number in [0, 1); `seed` is an integer. The default source is
`crypto.getRandomValues`, falling back to `Math.random` where it is missing (Node 18
scripts). A generated value can coincide with a real document, plate or telephone
number. Use it for tests and sample data only.

## What validation means

A value is accepted when its characters and length have a supported shape and, for the
cedula, its last digit equals the one computed from the others. A mistyped cedula digit
is detected that way; for a RUT it only clears `checkDigitMatches`. An invented number that passes is indistinguishable from an issued
one. Existence, validity and ownership can only be established with the issuing body.

## Where to use it

### Web form, formatting while typing

```js
import { formatAsYouTypeCi, parseCi } from 'uy-docs/ci';

const field = document.querySelector('#ci');
field.addEventListener('input', (event) => {
  // Deleting over a separator would otherwise put it back.
  if (event.inputType.startsWith('delete')) return;
  field.value = formatAsYouTypeCi(field.value);
});
field.addEventListener('change', () => {
  const result = parseCi(field.value);
  field.setCustomValidity(result.ok ? '' : result.error.message);
  field.reportValidity();
});
```

Assigning `value` moves the caret to the end; keep the position yourself if users edit
in the middle. Validate again on the server.

### Discord bot command (discord.js)

```js
import { Events, MessageFlags, SlashCommandBuilder } from 'discord.js';
import { maskCi, parseCi } from 'uy-docs/ci';

export const data = new SlashCommandBuilder()
  .setName('ci')
  .setDescription('Check the structure of a cedula number')
  .addStringOption((option) => option.setName('number').setDescription('Number').setRequired(true));

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'ci') return;
  const input = interaction.options.getString('number', true);
  const result = parseCi(input);
  await interaction.reply({
    content: result.ok ? `Check digit matches: ${maskCi(input)}` : result.error.message,
    flags: MessageFlags.Ephemeral,
  });
});
```

Discord receives whatever the user types, before your bot does. Do not ask users for
real documents in a chat unless you have a reason to.

### API endpoint: normalize before storing (Express)

```js
import express from 'express';
import { parseCi } from 'uy-docs/ci';
import { parseTelefono } from 'uy-docs/telefono';

const app = express();
app.use(express.json());

app.post('/customers', async (req, res) => {
  const ci = parseCi(req.body?.ci);
  const phone = parseTelefono(req.body?.phone);
  if (!ci.ok || !phone.ok) {
    return res.status(422).json({ ci: ci.error?.code, phone: phone.error?.code });
  }
  await saveCustomer({ ci: ci.value.canonical, phone: phone.value.canonical });
  res.sendStatus(201);
});
```

`saveCustomer` is yours. `parseX` accepts any value, so a missing field or a JSON number
yields `INVALID_TYPE` instead of an exception.

### Cleaning a spreadsheet exported to CSV

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCi } from 'uy-docs/ci';

// One document per line, for example "1.234.567-2" or "12345672".
const lines = readFileSync('customers.txt', 'utf8').split(/\r?\n/).filter(Boolean);
const rows = lines.map((line, index) => {
  const result = parseCi(line.trim());
  return result.ok ? `${index + 1},${result.value.canonical},` : `${index + 1},,${result.error.code}`;
});
writeFileSync('cleaned.csv', ['row,ci,error', ...rows].join('\n'));
```

Export identifier columns as text: a numeric cell has already lost its leading zeros.
If you index records by document number, use a `Map`, not properties of a plain object.

### Command line

```sh
npx uy-docs ci 1.234.567-2
npx uy-docs ci --check-digit 1234567
npx uy-docs rut 211763350018 --json
npx uy-docs matricula ABC 1234
npx uy-docs tel 099 123 456 --mask
echo 1.234.567-2 | npx uy-docs ci --stdin
```

Exit status is 0 for valid input, 1 for invalid input, 2 for a usage error. Errors go to
stderr, or to stdout as JSON with `--json`. `--stdin` reads one value. Command-line
arguments are kept in shell history and visible in the process list; use `--stdin` for
real documents.

## Privacy

The library does not log, store, send or cache input, and keeps no mutable global state.
Use `maskX` when showing a document back to a person. Masking is for display: a masked
value still narrows down who it refers to, so do not treat it as anonymized. Generators
are for tests only.

## Limitations

* No existence, validity or ownership check of any kind.
* Cedula: the law fixes a modulo 10 check digit, but the weights used here come from
  secondary sources. Six-digit handling has no primary source.
* RUT: DGI reserved the algorithm, so validity is structure only. `checkDigitMatches` is
  empirical and could be wrong. The suffix and the prefix range are not enforced.
* NIE is not supported.
* Matricula: classic-vehicle plates are not supported. Pre-Mercosur and motorcycle
  plates are only checked as three letters and three or four digits. Series and category
  codes can change. Private plates get no department: no official source states the
  letter for all of them.
* Telephone: the numbering plan can change, the published text consulted may be behind,
  and any mobile block from 91 to 99 is accepted. Operator short numbers are not
  supported.
* Only ASCII input.
* TypeScript declarations are written by hand. For version 0.1.1 they were checked with
  TypeScript 7.0.2 against results of the packed package.

## Sources

[docs/SOURCES.md](docs/SOURCES.md) lists each rule, where it comes from and what could
not be verified.

## Website

The [web](web) folder holds the demo site of the package. It is deployed to GitHub Pages by
`.github/workflows/pages.yml`. Set Settings > Pages > Source: GitHub Actions once in the
repository.

```sh
cd web
npm install
npm run dev
```

## License

MIT
