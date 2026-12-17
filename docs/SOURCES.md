# Sources

[Versión en español](SOURCES.es.md)

All consulted on 2026-12-16; the SUCIVE plate list again and the Canelones resolution on 2026-12-17. "Primary" means a norm or a document published by the
competent body. Anything else is marked "secondary" and is never the basis of a rule
on its own.

## Cedula de identidad

| Rule | Source | Status |
|---|---|---|
| Sequential digits plus one check digit; detail left to regulation | [Decreto-Ley 14.762, art. 3](https://www.impo.com.uy/bases/decretos-ley/14762-1978) | Primary |
| Natural numbers starting at one, check digit by "modulo diez", written after the number | [Decreto 501/978, art. 2](https://www.impo.com.uy/bases/decretos/501-1978) | Primary |
| Check digit is separated by a hyphen | DNIC, [Manual de documento de identidad y pasaporte electronico](https://www.nacionalidad.uy/downloads/DNIC-MANUAL-DE-DOCUMENTO-DE-IDENTIDAD-Y-PASAPORTE-ELECTRNICO-160119.pdf), section 3.1. Copy hosted at nacionalidad.uy; who operates that domain was not verified | Primary document |
| Weights 2, 9, 8, 7, 6, 3, 4; digit = (10 - sum mod 10) mod 10 | Third-party implementations ([example](https://github.com/picandocodigo/ci_uy)) | **Secondary. No norm consulted states the weights** |

Consistency check: the three distinct cedula numbers printed with a check digit after
"Cedula de Identidad" in the DNIC manual match the weights above. They belong to real
people and are deliberately not copied into this repository. Three samples are weak
evidence.

### Six-digit numbers

Numbering starts at one (Decreto 501/978), so numbers shorter than seven digits exist.
No primary source says how to weight them. Two formulations circulate:

* prepend a zero and use the seven-digit weights;
* use weights 1, 2, 3, 4, 7, 6.

The second list is the complement to 10 of 9, 8, 7, 6, 3, 4. With
digit = sum mod 10 it produces the same digit as the first for every input, because
(10 - w)d and -wd are congruent modulo 10. It is not equivalent only if combined with
digit = (10 - sum mod 10) mod 10.

Implemented: six-digit numbers are accepted and reported with
`rule: "legacy-unverified"`. Numbers of five digits or fewer are rejected.

### Foreigners

Decreto 501/978 (arts. 7, 10, 13, 15) gives foreigners a cedula, permanent or
provisional. No consulted text defines a different numbering for them.

## RUT

| Rule | Source | Status |
|---|---|---|
| 12 digits: prefix (2), series (6, sequential), suffix (3, constant), check digit | DGI, Division Informatica report in [expediente 2024-5-1-0002222](https://www.gub.uy/ministerio-economia-finanzas/sites/ministerio-economia-finanzas/files/2024-04/Expediente-2024-5-1-0002222%20Francisco%20Xavier.pdf), folio 13 | Primary |
| Prefix is the operating unit of in-person registration | Same | Primary |
| Registrations from the week of 21 October 2024 start with 22 | [DGI, 14/10/2024](https://www.gub.uy/direccion-general-impositiva/comunicacion/noticias/nueva-numeracion-del-rut) | Primary |
| Check-digit algorithm is **reserved** for 15 years | DGI Resolucion 836/2024 (16/04/2024), same expediente | Primary |

### Check digit: empirical, not official

Because it is not official, the rule never rejects a number. Validity is structure only,
and the outcome is reported as `checkDigitMatches`.

The rule implemented is modulo 11 with weights 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 over
the first eleven digits, digit = (11 - sum mod 11) mod 11; a result of 10 means the
body has no valid check digit. It was a hypothesis from secondary sources.

It was tested against the numbers in the
[URSEA registry of regulated companies](https://www.gub.uy/unidad-reguladora-servicios-energia-agua/sites/unidad-reguladora-servicios-energia-agua/files/2025-10/Empresas%20registradas%20en%20Ursea.pdf):

* 2909 distinct 12-digit numbers, 2909 matches;
* every remainder that yields a digit is represented; the remainder that would yield
  10 never appears;
* 29 numbers printed with 11 digits, all matching once a leading zero is added.

This is evidence, not a specification. DGI reserved the algorithm so that numbers that
look valid cannot be manufactured; a match here is not evidence of registration. For
the same reason this package validates RUT numbers but does not generate them.
The public-body numbers used in tests are from that registry, the
[RUPE description](https://www.comprasestatales.gub.uy/Documentos/RUPE-Descripcion_general_v2.4.pdf)
and [ANCAP tender documents](https://www.comprasestatales.gub.uy/Pliegos/pliego_i425576.PDF).

### Not enforced

* Suffix value. All 2909 numbers end in 001 before the check digit, but DGI only calls
  it constant without stating the value.
* Prefix range.

### 11-digit input

Accepted and padded with a zero. The basis is the registry above, which prints the same
numbers with and without the zero. No DGI specification of this was found.

### NIE

Excluded. No primary source defining its length or check digit was found.

## License plates

| Rule | Source | Status |
|---|---|---|
| Mercosur plates have seven characters; each state chooses the order | MERCOSUR/GAHPM/ACTA 05/014, in [SUCIVE, Resolucion chapa Mercosur](https://www.sucive.gub.uy/?-1.-resolucionChapaMercosur) (scanned) | Primary |
| Uruguay uses these rules | [SUCIVE texto ordenado 2027, art. 48](https://www.gub.uy/congreso-intendentes/comunicacion/publicaciones/texto-ordenado-del-sucive-2027) | Primary |
| Department letter, two category letters, four digits (example: CTX + 4 digits) | [SUCIVE, Tipos de chapas acordados](https://www.sucive.gub.uy/?-1.-tiposChapasAcordados) | Primary |
| Uruguayan motorcycle plates are three letters and three digits | [Congreso de Intendentes, 29/11/2024](https://www.gub.uy/congreso-intendentes/comunicacion/noticias/multas-transito-vehiculos-matricula-extranjera) | Primary (news item) |
| Classic vehicles: department sigla + CLASICO + number | SUCIVE texto ordenado 2027, art. 50; [Decreto 101/022](https://www.impo.com.uy/bases/decretos/101-2022) | Primary. **Not implemented**: the sigla is not defined |

### Department letters and category codes

Every row below is printed in [SUCIVE, Tipos de chapas acordados](https://www.sucive.gub.uy/?-1.-tiposChapasAcordados),
a one-page PDF. Its note reads that, for the different categories of the Mercosur plate,
the first letter is that of the issuing departmental government, followed by two letters
for the use of the vehicle, with CTX for a taxi in Rocha as the example.

| Letter | Department | Letter | Department |
|---|---|---|---|
| A | Canelones | K | Soriano |
| B | Maldonado | L | Colonia |
| C | Rocha | M | San Jose |
| D | Treinta y Tres | N | Flores |
| E | Cerro Largo | O | Florida |
| F | Rivera | P | Lavalleja |
| G | Artigas | Q | Durazno |
| H | Salto | R | Tacuarembo |
| I | Paysandu | S | Montevideo |
| J | Rio Negro | | |

| Code | Use (as printed) | Code | Use (as printed) |
|---|---|---|---|
| DI | Discapacitados | AL | Alquiler |
| ME | Medicos | TP | Transporte pesado |
| CC | Cuerpo consular | RE | Remise |
| CD | Cuerpo diplomatico | ES | Escolar |
| OI | Organismos internacionales | TX | Taxi |
| OF | Oficial | AM | Ambulancias |
| ED | Edil | TU | Turismo |
| ID | Intendencia departamental | TC | Transporte colectivo |
| JD | Junta departamental | TI | Transporte interurbano |
| PL | Poder legislativo | AT | Admision temporaria |
| PE | Poder ejecutivo | PR | Prueba (incluye demostracion usado) |
| PJ | Poder judicial | DP | Deportivo |
| MD | Ministerio de defensa | | |
| MI | Ministerio del interior | | |

Private plates: the note does not cover them, so no department is exposed unless the
plate also carries a listed category. The only official statement found for private
plates is for one department, [Intendencia de Canelones, resolucion 15/02251](https://www.imcanelones.gub.uy/sites/default/files/noticias/migradas/R_2251.pdf)
(letter A).

Not verified: the year Mercosur plates became mandatory, the first series issued,
whether private series skip the letter pairs used as category codes, and formats of
pre-Mercosur plates other than three letters and three or four digits. Department and
category are exposed only for four-digit plates.

## Telephone numbers

| Rule | Source | Status |
|---|---|---|
| Geographic and mobile numbers: 8 digits. 2 Montevideo area, 4 interior, 9 mobile and value added | URSEC, [Plan Nacional de Numeracion](https://www.gub.uy/unidad-reguladora-servicios-comunicaciones/sites/unidad-reguladora-servicios-comunicaciones/files/2018-11/Plan%20t%C3%A9cnico%20fundamental%20-%20Numeraci%C3%B3n.pdf), sections 3.1 and 3.2 | Primary |
| 90 is value added | Same, table 3.4 | Primary |
| Non-geographic numbers: 7 digits; 800, 805 alternate billing, 900 to 908 value added, 909 internet access; 801 to 804 and 806 to 810 reserved | Same, section 3.3 | Primary. Table layout in the text extraction is ambiguous between descriptions |
| National access prefix 0; international access 00 | Same, section 4 | Primary |
| In force 29/08/2010, +598 followed by 8 digits | [ITU communication for +598](https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000E00001PDFS.pdf) | Primary |
| Block 92 (92000000 to 92299999) assigned to Antel in 2013 | Same | Primary |
| Three-digit service codes | [Resolucion 765/015](https://www.impo.com.uy/bases/resoluciones/765-2015), numeral 2 | Primary |
| Mobile number portability | [Decreto 26/021](https://www.impo.com.uy/bases/decretos-reglamento/26-2021), under Ley 19.889 | Primary. In operation since 12/01/2022 according to [press](https://rochatotal.com/2022/01/12/desde-hoy-rige-la-portabilidad-numerica-de-telefonia-movil-en-uruguay/) (secondary) |

Not located: the original text of URSEC resolution 429/004 and the amendments 73/005
and 136/017. (impo.com.uy resolutions 429/004 and 136/017 are unrelated acts of other
bodies.) The plan document read may not reflect later changes.

Not verified: which mobile blocks other than 90 and 92 are in service. Any 91 to 99
number is accepted as mobile. The plan restricts 0 and 1 as the first digit of fixed
subscriber numbers; this is not enforced. Operator-specific short numbers (four digits
starting 14 to 19, mobile short codes) are not supported.
