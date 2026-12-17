# Registro de cambios

[English version](CHANGELOG.md)

## 0.1.1

* Documentación en español.
* Sitio de demostración en `web/`, en español e inglés.
* Sin cambios en el código de la librería.

## 0.1.0

Primera versión.

* Cédula: análisis, validación, formato, enmascarado, formato al escribir, dígito
  verificador y datos de prueba.
* RUT: lo mismo, sin datos de prueba ni función de dígito verificador. La validez es solo
  estructural; `checkDigitMatches` informa una regla no confirmada (véase docs/SOURCES.es.md).
* Ejemplos de uso en docs/EXAMPLES.es.md, ejecutados por las pruebas.
* Matrícula: comprobación de formato, con departamento y categoría según la lista del SUCIVE.
* Teléfono: formas E.164 y nacional según el plan de numeración de la URSEC.
* `detectDocument`, interfaz de línea de comandos y versiones ESM y CommonJS.
