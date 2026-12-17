# Ejemplos

[English version](EXAMPLES.md)

Uso de `uy-docs` por tarea. Las firmas y los códigos de error están en el
[README](../README.es.md#api), que además incluye ejemplos de integración con un formulario
web, un bot de Discord, Express y la limpieza de un CSV.

Un comentario `// =>` indica el valor de la expresión de esa línea. Todos los números son de
ejemplo o de organismos públicos ya publicados. Que se acepten no dice nada sobre si existen
o a quién pertenecen.

## Instalación

```sh
npm install uy-docs
```

Con ESM:

```js
import { parseCi } from 'uy-docs';

parseCi('1.234.567-2').ok; // => true
```

Con CommonJS:

```js
const { parseCi } = require('uy-docs');

parseCi('1.234.567-2').ok; // => true
```

## Cédula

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

// La validez es solo estructural. La regla del dígito no es oficial.
const typo = parseRut('211763350019');
typo.ok; // => true
typo.value.checkDigitMatches; // => false
```

Cuando `checkDigitMatches` es `false`, debe pedirse que se revise el número; no corresponde
rechazarlo solo por eso. Véase [SOURCES.es.md](SOURCES.es.md).

## Matrículas

```js
import { parseMatricula, formatMatricula, maskMatricula } from 'uy-docs/matricula';

const { value } = parseMatricula('ctx 1234');
value.canonical; // => 'CTX1234'
value.department; // => 'Rocha'
value.category.name; // => 'taxi'

formatMatricula('CTX1234', { space: false }); // => 'CTX1234'
maskMatricula('CTX1234'); // => 'CTX **34'

// El departamento y la categoría solo acompañan a una categoría de la lista.
parseMatricula('SBC 1234').value.department; // => undefined
```

## Teléfonos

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

## Manejo de errores

`parseX` nunca lanza excepciones. Las demás funciones lanzan `TypeError` ante cualquier
valor que no sea una cadena, y devuelven `null` o `false` para una cadena que no se puede
analizar.

```js
import { parseCi, formatCi } from 'uy-docs/ci';

parseCi('').error.code; // => 'EMPTY'
parseCi('12a4567').error.code; // => 'INVALID_CHARACTERS'
parseCi(12345672).error.code; // => 'INVALID_TYPE'
formatCi('1.234.567-3'); // => null
```

Los mensajes de error están en inglés. Para mostrar un texto propio, se asocia cada código:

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

## Detección del tipo

```js
import { detectDocument } from 'uy-docs';

detectDocument('CTX 1234').map((c) => c.type); // => ['matricula']
detectDocument('hello'); // => []
```

El resultado puede contener más de un tipo; en ese caso, la elección corresponde a quien usa
la aplicación.

## Datos de prueba

Solo para pruebas y datos de ejemplo. Una `seed` produce el mismo valor en cada ejecución.
No existe un generador de RUT.

```js
import { generateCi, generateMatricula, generateTelefono, isValidCi, parseTelefono } from 'uy-docs';

generateCi({ seed: 1 }) === generateCi({ seed: 1 }); // => true
isValidCi(generateCi()); // => true
generateMatricula({ shape: 'LLLNNN' }).length; // => 6
parseTelefono(generateTelefono({ kind: 'mobile' })).value.kind; // => 'mobile'
```

## Línea de comandos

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

Los argumentos quedan en el historial del shell. Para documentos reales debe usarse `--stdin`.
