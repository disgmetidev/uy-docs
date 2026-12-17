// Generated from src/ by scripts/build-cjs.js. Do not edit.
// Validation covers structure and check digit only. No function says that a
// document, plate or number exists, is current, or belongs to anyone.

export type ErrorCode =
  | 'INVALID_TYPE'
  | 'TOO_LONG'
  | 'EMPTY'
  | 'INVALID_CHARACTERS'
  | 'INVALID_LENGTH'
  | 'INVALID_CHECK_DIGIT'
  | 'UNSUPPORTED_FORMAT';

export type ParseResult<T> =
  | { readonly ok: true; readonly value: Readonly<T>; readonly error?: undefined }
  | { readonly ok: false; readonly value?: undefined; readonly error: { readonly code: ErrorCode; readonly message: string } };

export interface MaskOptions {
  /** Digits left readable. Values above the per-type limit are clamped. */
  visible?: number;
}

export interface GenerateOptions {
  /** Returns a number in [0, 1). Takes precedence over seed. */
  rng?: () => number;
  /** Integer for reproducible output. */
  seed?: number;
}

export interface Ci {
  type: 'ci';
  canonical: string;
  base: string;
  checkDigit: number;
  rule: 'seven-digit' | 'legacy-unverified';
  formatted: string;
}

export interface Rut {
  type: 'rut';
  canonical: string;
  prefix: string;
  series: string;
  suffix: string;
  /** The last digit as written. */
  checkDigit: number;
  /** Whether it is the digit the unconfirmed rule gives. Never affects validity. */
  checkDigitMatches: boolean;
  /** DGI reserved the algorithm; the rule here was only matched on published numbers. */
  checkDigitStatus: 'unconfirmed';
  formatted: string;
}

export interface Matricula {
  type: 'matricula';
  canonical: string;
  letters: string;
  digits: string;
  shape: 'LLLNNNN' | 'LLLNNN';
  department?: string;
  category?: { readonly code: string; readonly name: string };
  formatted: string;
}

export type TelefonoKind = 'mobile' | 'landline-montevideo' | 'landline-interior' | 'service';

export interface Telefono {
  type: 'telefono';
  kind: TelefonoKind;
  /** E.164 for mobile and landline numbers, national digits for services. */
  canonical: string;
  nationalNumber: string;
  e164: string | null;
  formatted: string;
  international: string | null;
}

export interface Candidate {
  readonly type: 'ci' | 'rut' | 'matricula' | 'telefono';
  readonly canonical: string;
  readonly formatted: string;
  readonly checkDigit: 'matched' | 'matched-unconfirmed' | 'mismatched-unconfirmed' | 'none';
}

export declare function parseCi(input: string): ParseResult<Ci>;
export declare function isValidCi(input: string): boolean;
export declare function normalizeCi(input: string): string | null;
export declare function formatCi(input: string): string | null;
export declare function maskCi(input: string, options?: MaskOptions): string | null;
export declare function formatAsYouTypeCi(partial: string): string;
export declare function checkDigitCi(base: string): number | null;
/** Test data only. */
export declare function generateCi(options?: GenerateOptions): string;

export declare function parseRut(input: string): ParseResult<Rut>;
export declare function isValidRut(input: string): boolean;
export declare function normalizeRut(input: string): string | null;
export declare function formatRut(input: string): string | null;
export declare function maskRut(input: string, options?: MaskOptions): string | null;
export declare function formatAsYouTypeRut(partial: string): string;

export declare function parseMatricula(input: string): ParseResult<Matricula>;
export declare function isValidMatricula(input: string): boolean;
export declare function normalizeMatricula(input: string): string | null;
export declare function formatMatricula(input: string, options?: { space?: boolean }): string | null;
export declare function maskMatricula(input: string, options?: MaskOptions): string | null;
export declare function formatAsYouTypeMatricula(partial: string): string;
/** Test data only. */
export declare function generateMatricula(options?: GenerateOptions & { shape?: Matricula['shape'] }): string;

export declare function parseTelefono(input: string): ParseResult<Telefono>;
export declare function isValidTelefono(input: string): boolean;
export declare function normalizeTelefono(input: string): string | null;
export declare function formatTelefono(input: string, options?: { style?: 'national' | 'international' }): string | null;
export declare function maskTelefono(input: string, options?: MaskOptions & { style?: 'national' | 'international' }): string | null;
export declare function formatAsYouTypeTelefono(partial: string): string;
/** Test data only. */
export declare function generateTelefono(options?: GenerateOptions & { kind?: Exclude<TelefonoKind, 'service'> }): string;

export declare function detectDocument(input: string): readonly Candidate[];
