// Turns what the person typed into what the page shows. No DOM here.
import {
  parseCi, maskCi, formatAsYouTypeCi,
  parseRut, maskRut, formatAsYouTypeRut,
  parseMatricula, maskMatricula, formatAsYouTypeMatricula,
  parseTelefono, maskTelefono, formatAsYouTypeTelefono,
} from 'uy-docs';

const WORDS = {
  es: {
    labels: { empty: 'Sin datos', ok: 'Válido', warn: 'Revisar', error: 'No válido' },
    formatted: 'Formateada', stored: 'Para guardar', shown: 'Para mostrar', series: 'Serie',
    digit: 'Dígito verificador', match: 'Coincide', noMatch: 'No coincide',
    department: 'Departamento', category: 'Categoría', kind: 'Tipo',
    kinds: { mobile: 'Celular', 'landline-montevideo': 'Fijo de Montevideo', 'landline-interior': 'Fijo del interior', service: 'Servicio' },
    errors: {
      TOO_LONG: 'Es demasiado largo.',
      EMPTY: 'No hay números ni letras.',
      INVALID_CHARACTERS: 'Hay caracteres que no corresponden.',
      INVALID_LENGTH: 'Faltan o sobran caracteres.',
      INVALID_CHECK_DIGIT: 'El dígito verificador no coincide.',
      UNSUPPORTED_FORMAT: 'Ese formato no está soportado.',
    },
    warn: 'La estructura es válida, pero el dígito no coincide. La regla no es oficial: verifique el número.',
    digitOk: 'Estructura y dígito correctos. Eso no prueba que exista.',
    formatOk: 'Formato correcto. Eso no prueba que exista.',
  },
  en: {
    labels: { empty: 'Empty', ok: 'Valid', warn: 'Check', error: 'Invalid' },
    formatted: 'Formatted', stored: 'To store', shown: 'To display', series: 'Series',
    digit: 'Check digit', match: 'Matches', noMatch: 'Mismatch',
    department: 'Department', category: 'Category', kind: 'Kind',
    kinds: { mobile: 'Mobile', 'landline-montevideo': 'Montevideo landline', 'landline-interior': 'Interior landline', service: 'Service' },
    errors: {
      TOO_LONG: 'Input is too long.',
      EMPTY: 'No digits or letters.',
      INVALID_CHARACTERS: 'Unexpected characters.',
      INVALID_LENGTH: 'Wrong length.',
      INVALID_CHECK_DIGIT: 'The check digit does not match.',
      UNSUPPORTED_FORMAT: 'Unsupported format.',
    },
    warn: 'Structure is valid, but the check digit does not match. The rule is not official: verify the number.',
    digitOk: 'Structure and check digit are correct. This does not prove it exists.',
    formatOk: 'Well-formed. This does not prove it exists.',
  },
};

export const TYPES = [
  {
    id: 'ci', name: { es: 'Cédula', en: 'Cedula (national ID)' }, sample: '1.234.567-2', mode: 'numeric',
    hint: { es: 'Con o sin puntos y guion', en: 'Dots and hyphen are optional' },
    parse: parseCi, mask: maskCi, format: formatAsYouTypeCi,
    rows: (v, w) => [[w.digit, String(v.checkDigit)]],
  },
  {
    id: 'rut', name: { es: 'RUT', en: 'RUT (tax ID)' }, sample: '211763350018', mode: 'numeric',
    hint: { es: 'Doce dígitos', en: 'Twelve digits' },
    parse: parseRut, mask: maskRut, format: formatAsYouTypeRut,
    rows: (v, w) => [[w.series, v.series], [w.digit, v.checkDigitMatches ? w.match : w.noMatch]],
  },
  {
    id: 'matricula', name: { es: 'Matrícula', en: 'License plate' }, sample: 'CTX 1234', mode: 'text',
    hint: { es: 'Tres letras y tres o cuatro números', en: 'Three letters and three or four digits' },
    parse: parseMatricula, mask: maskMatricula, format: formatAsYouTypeMatricula,
    // Department and category names are official Spanish terms in both languages.
    rows: (v, w) => (v.category ? [[w.department, v.department], [w.category, v.category.name]] : []),
  },
  {
    id: 'telefono', name: { es: 'Teléfono', en: 'Phone number' }, sample: '099 123 456', mode: 'tel',
    hint: { es: 'Celular, fijo o servicio', en: 'Mobile, landline or service' },
    parse: parseTelefono, mask: maskTelefono, format: formatAsYouTypeTelefono,
    rows: (v, w) => [[w.kind, w.kinds[v.kind]]],
  },
];

const byId = (id) => TYPES.find((t) => t.id === id);

export function typed(id, value, deleting) {
  // Reformatting after a deletion would put the separator back.
  return deleting ? value : byId(id).format(value);
}

export function describe(id, raw, lang = 'es') {
  const type = byId(id);
  const words = WORDS[lang];
  const state = (name, message, rows = []) => ({ state: name, label: words.labels[name], message, rows });
  const input = raw.trim();
  if (!input) return state('empty', '');
  const { ok, value, error } = type.parse(input);
  if (!ok) return state('error', words.errors[error.code]);
  const rows = [
    [words.formatted, value.formatted],
    [words.stored, value.canonical],
    [words.shown, type.mask(input)],
    ...type.rows(value, words),
  ];
  if (value.checkDigitMatches === false) return state('warn', words.warn, rows);
  return state('ok', id === 'ci' || id === 'rut' ? words.digitOk : words.formatOk, rows);
}
