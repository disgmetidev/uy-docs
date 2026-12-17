# uy-docs

[English version](README.md)

Analiza, valida, normaliza, formatea, enmascara y genera datos de prueba para cédulas,
RUT, matrículas y números de teléfono de Uruguay. No existe un generador de RUT. Comprueba
la estructura y, en la cédula, el dígito verificador: en ningún caso afirma que un
documento exista, esté vigente o pertenezca a alguien.

## Instalación

```sh
npm install uy-docs
```

Node 18 o posterior, navegadores y workers. Sin dependencias. ESM y CommonJS, con tipos.

## Ejemplos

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

Subrutas: `uy-docs/ci`, `uy-docs/rut`, `uy-docs/matricula`, `uy-docs/telefono`.

Más ejemplos, ordenados por tarea y con sus resultados: [docs/EXAMPLES.es.md](docs/EXAMPLES.es.md).

## API

`X` es `Ci`, `Rut`, `Matricula` o `Telefono`. Todas las funciones son puras, salvo los
generadores, que usan aleatoriedad.

| Firma | Devuelve |
|---|---|
| `parseX(input)` | `{ ok: true, value }` o `{ ok: false, error: { code, message } }`. No lanza excepciones |
| `isValidX(input)` | `boolean` |
| `normalizeX(input)` | cadena canónica, o `null` si `parseX` falla |
| `formatX(input, options?)` | cadena legible, o `null` |
| `maskX(input, options?)` | cadena enmascarada, o `null` |
| `formatAsYouTypeX(partial)` | cadena con formato parcial; no valida |
| `generateX(options?)` | una cadena estructuralmente válida, para datos de prueba. No disponible para RUT |

Los objetos devueltos están congelados. Todas las funciones, salvo `parseX` y los
generadores, lanzan `TypeError` cuando la entrada no es una cadena. No se aceptan números
porque pierden los ceros a la izquierda.

Complejidad: una entrada de más de 64 caracteres se rechaza solo por su longitud, por lo
que todas las funciones se ejecutan en tiempo acotado. `formatAsYouTypeX` lee como máximo
los primeros 64 caracteres.

Caracteres aceptados: dígitos ASCII, letras ASCII cuando el tipo las admite y los
separadores indicados más abajo, en cualquier posición. Todo lo demás se rechaza, incluidos
tabulaciones, saltos de línea, espacios de no separación, dígitos de ancho completo o
arábigo-índicos y caracteres de control bidireccional. Esa entrada debe recortarse o
convertirse antes de llamar a la función.

### Códigos de error

| Código | Significado |
|---|---|
| `INVALID_TYPE` | no es una cadena |
| `TOO_LONG` | más de 64 caracteres |
| `EMPTY` | sin dígitos ni letras |
| `INVALID_CHARACTERS` | un carácter fuera del conjunto aceptado |
| `INVALID_LENGTH` | cantidad incorrecta de dígitos o caracteres |
| `INVALID_CHECK_DIGIT` | solo cédula |
| `UNSUPPORTED_FORMAT` | matrícula y teléfono: la forma o el prefijo no están soportados |

Los mensajes son cadenas constantes, en inglés, y nunca contienen la entrada.

### Cédula

Separadores: espacio, `.`, `-`.

```ts
parseCi(input: string): ParseResult<Ci>
// { type: 'ci', canonical: '12345672', base: '1234567', checkDigit: 2,
//   rule: 'seven-digit' | 'legacy-unverified', formatted: '1.234.567-2' }
checkDigitCi(base: string): number | null   // base de 6 o 7 dígitos
maskCi(input: string, { visible = 4 }?): string | null
generateCi({ rng?, seed? }?): string
```

Errores: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`,
`INVALID_CHECK_DIGIT`.

Las bases de seis dígitos se informan como `legacy-unverified`. `visible` cuenta los
primeros dígitos y tiene como máximo la longitud de la base menos tres, porque el dígito
verificador se deduce de la base.

`formatAsYouTypeCi` interpreta siete dígitos escritos como una base de siete dígitos a la
que todavía le falta el verificador, salvo que el texto tenga la forma `123.456-7`.

### RUT

Separadores: espacio, `.`, `-`. Once dígitos se leen como doce con un cero a la izquierda.

```ts
parseRut(input: string): ParseResult<Rut>
// { type: 'rut', canonical: '211763350018', prefix: '21', series: '176335',
//   suffix: '001', checkDigit: 8, checkDigitMatches: true,
//   checkDigitStatus: 'unconfirmed', formatted: '21 176335 001 8' }
isValidRut(input: string): boolean   // doce dígitos; el verificador NO se considera
maskRut(input: string, { visible = 4 }?): string | null   // máximo 5
```

Errores: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`.

**`isValidRut` comprueba solo la estructura**: doce dígitos, u once sin el cero inicial.
Acepta cualquier cadena con esa forma, incluidos los errores de tipeo. Los valores del
prefijo y del sufijo no se exigen, porque ninguna fuente oficial los establece. Lo mismo
vale para `parseRut`, `normalizeRut`, `formatRut` y `maskRut`.

**La regla del dígito verificador no es oficial.** La DGI declaró reservado el algoritmo. La
regla utilizada coincidió con los 2909 números de un registro publicado, por lo que
`checkDigitMatches` es motivo para pedir que se revise el número, no para rechazarlo. Véase
[docs/SOURCES.es.md](docs/SOURCES.es.md). No existen `generateRut` ni una función que
devuelva el dígito: la DGI reservó el algoritmo para que no puedan fabricarse números con
apariencia válida. Esto no constituye una barrera, ya que la regla puede leerse en el
código. La agrupación de `formatted` es una convención de este paquete.

### Matrícula

Separadores: espacio, `-`. Las letras se convierten a mayúsculas.

```ts
parseMatricula(input: string): ParseResult<Matricula>
// { type: 'matricula', canonical: 'CTX1234', letters: 'CTX', digits: '1234',
//   shape: 'LLLNNNN', department: 'Rocha',
//   category: { code: 'TX', name: 'taxi' }, formatted: 'CTX 1234' }
formatMatricula(input: string, { space = true }?): string | null
maskMatricula(input: string, { visible = 2 }?): string | null  // últimos dígitos
generateMatricula({ rng?, seed?, shape = 'LLLNNNN' }?): string // o 'LLLNNN'
```

Errores: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`,
`UNSUPPORTED_FORMAT`.

`department` y `category` aparecen juntos, y solo en matrículas de cuatro dígitos cuya
primera letra y el par siguiente figuran en la lista del SUCIVE, que los establece para las
matrículas de categoría. `category` indica el significado de las letras en esa lista, no una
respuesta de un registro. Al menos dos dígitos quedan enmascarados; las letras se muestran.

### Teléfono

Separadores: espacio, `.`, `-`, `(`, `)` y un `+` inicial.

```ts
parseTelefono(input: string): ParseResult<Telefono>
// { type: 'telefono', kind: 'mobile', canonical: '+59899123456',
//   nationalNumber: '99123456', e164: '+59899123456',
//   formatted: '099 123 456', international: '+598 99 123 456' }
formatTelefono(input: string, { style = 'national' }?): string | null // o 'international'
maskTelefono(input: string, { visible = 3, style = 'international' }?): string | null
generateTelefono({ rng?, seed?, kind = 'mobile' }?): string
```

Errores: `INVALID_TYPE`, `TOO_LONG`, `EMPTY`, `INVALID_CHARACTERS`, `INVALID_LENGTH`,
`UNSUPPORTED_FORMAT`.

`kind` es `mobile`, `landline-montevideo`, `landline-interior` o `service`. Los servicios
(códigos de tres dígitos, 0800, 0805, 0900 a 0909, números 90) tienen `e164` e
`international` en `null`, y su forma canónica son los dígitos nacionales. No hay un campo
de operadora: los números móviles son portables.

Formas aceptadas de un mismo número móvil: `+598 99 123 456`, `0059899123456`,
`099123456`, `99123456`. `59899123456` sin `+` ni `00` se rechaza.

### detectDocument

```ts
detectDocument(input: string): readonly { type, canonical, formatted, checkDigit }[]
```

Devuelve todos los tipos que admiten la entrada, o ninguno. `checkDigit` es `matched`,
`matched-unconfirmed`, `mismatched-unconfirmed` o `none`. Ambigüedades conocidas:

* ocho dígitos que comienzan con 2, 4 o 9 pueden ser un teléfono y, si el último dígito
  coincide, una cédula;
* la coincidencia del verificador ocurre por azar en aproximadamente una de cada diez
  cadenas de dígitos;
* toda cadena de 11 o 12 dígitos es candidata a RUT.

### Generadores

`rng` devuelve un número en [0, 1); `seed` es un entero. La fuente por defecto es
`crypto.getRandomValues`, con `Math.random` como alternativa cuando no está disponible
(scripts en Node 18). Un valor generado puede coincidir con un documento, una matrícula o un
teléfono reales. Su uso se limita a pruebas y datos de ejemplo.

## Qué significa validar

Un valor se acepta cuando sus caracteres y su longitud tienen una forma soportada y, en la
cédula, cuando el último dígito coincide con el calculado a partir de los demás. Así se
detecta un dígito mal tipeado en una cédula; en un RUT solo cambia `checkDigitMatches`. Un
número inventado que cumple las reglas es indistinguible de uno emitido. La existencia, la
vigencia y la titularidad solo pueden verificarse ante el organismo emisor.

## Dónde usarlo

### Formulario web con formato al escribir

```js
import { formatAsYouTypeCi, parseCi } from 'uy-docs/ci';

const field = document.querySelector('#ci');
field.addEventListener('input', (event) => {
  // Si no, al borrar un separador este volvería a aparecer.
  if (event.inputType.startsWith('delete')) return;
  field.value = formatAsYouTypeCi(field.value);
});
field.addEventListener('change', () => {
  const result = parseCi(field.value);
  field.setCustomValidity(result.ok ? '' : result.error.message);
  field.reportValidity();
});
```

Asignar `value` mueve el cursor al final; si se edita en medio del texto, la posición debe
conservarse aparte. La validación debe repetirse en el servidor.

### Comando de un bot de Discord (discord.js)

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

Discord recibe lo que se escribe antes que el bot. No deben solicitarse documentos reales en
un chat sin un motivo que lo justifique.

### Endpoint de una API: normalizar antes de guardar (Express)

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

`saveCustomer` la implementa cada aplicación. `parseX` acepta cualquier valor, de modo que un
campo ausente o un número JSON producen `INVALID_TYPE` en lugar de una excepción.

### Limpieza de una planilla exportada a CSV

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCi } from 'uy-docs/ci';

// Un documento por línea, por ejemplo "1.234.567-2" o "12345672".
const lines = readFileSync('customers.txt', 'utf8').split(/\r?\n/).filter(Boolean);
const rows = lines.map((line, index) => {
  const result = parseCi(line.trim());
  return result.ok ? `${index + 1},${result.value.canonical},` : `${index + 1},,${result.error.code}`;
});
writeFileSync('cleaned.csv', ['row,ci,error', ...rows].join('\n'));
```

Las columnas de identificadores deben exportarse como texto: una celda numérica ya perdió
los ceros iniciales. Si los registros se indexan por número de documento, conviene usar un
`Map` y no propiedades de un objeto.

### Línea de comandos

```sh
npx uy-docs ci 1.234.567-2
npx uy-docs ci --check-digit 1234567
npx uy-docs rut 211763350018 --json
npx uy-docs matricula ABC 1234
npx uy-docs tel 099 123 456 --mask
echo 1.234.567-2 | npx uy-docs ci --stdin
```

El código de salida es 0 para una entrada válida, 1 para una inválida y 2 para un error de
uso. Los errores se escriben en stderr, o en stdout como JSON con `--json`. `--stdin` lee un
solo valor. Los argumentos quedan en el historial del shell y son visibles en la lista de
procesos; para documentos reales debe usarse `--stdin`.

## Privacidad

La librería no registra, almacena, envía ni conserva en caché la entrada, y no mantiene
estado global mutable. Para volver a mostrar un documento a una persona, debe usarse
`maskX`. El enmascarado es solo de presentación: un valor enmascarado todavía acota a quién
se refiere, por lo que no debe considerarse anonimizado. Los generadores son solo para
pruebas.

## Limitaciones

* No se comprueba existencia, vigencia ni titularidad.
* Cédula: la norma fija un dígito verificador módulo 10, pero los coeficientes utilizados
  provienen de fuentes secundarias. El tratamiento de seis dígitos no tiene fuente primaria.
* RUT: la DGI reservó el algoritmo, por lo que la validez es solo estructural.
  `checkDigitMatches` es empírico y podría ser incorrecto. No se exigen el sufijo ni el
  rango del prefijo.
* No se soporta el NIE.
* Matrícula: no se soportan las de vehículos clásicos. Las anteriores a Mercosur y las de
  motos solo se comprueban como tres letras y tres o cuatro dígitos. Las series y los códigos
  de categoría pueden cambiar. Las particulares no informan departamento: ninguna fuente
  oficial establece la letra para todas.
* Teléfono: el plan de numeración puede cambiar, el texto consultado puede estar
  desactualizado y se acepta cualquier bloque móvil del 91 al 99. No se soportan los números
  cortos de las operadoras.
* Solo entrada ASCII.
* Las declaraciones de TypeScript están escritas a mano. En la versión 0.1.1 se comprobaron
  con TypeScript 7.0.2 contra resultados del paquete empaquetado.

## Fuentes

[docs/SOURCES.es.md](docs/SOURCES.es.md) enumera cada regla, su origen y lo que no pudo
verificarse.

## Sitio web

La carpeta [web](web) contiene el sitio de demostración del paquete. Se publica con GitHub
Pages mediante `.github/workflows/pages.yml`. En el repositorio debe elegirse una sola vez
Settings > Pages > Source: GitHub Actions.

```sh
cd web
npm install
npm run dev
```

## Licencia

MIT
