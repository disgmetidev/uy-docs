# Changelog

[Versión en español](CHANGELOG.es.md)

## 0.1.1

* Documentation in Spanish.
* Demo website in `web/`, in Spanish and English.
* No changes to the library code.

## 0.1.0

First release.

* Cedula: parse, validate, format, mask, format as you type, check digit, test data.
* RUT: the same without test data or a check-digit function. Validity is structure only;
  `checkDigitMatches` reports an unconfirmed check digit rule (see docs/SOURCES.md).
* Usage examples in docs/EXAMPLES.md, run by the test suite.
* Matricula: format check, with department and category from the SUCIVE list.
* Telefono: E.164 and national forms under URSEC's numbering plan.
* `detectDocument`, command-line interface, ESM and CommonJS builds.
