# Fuentes

[English version](SOURCES.md)

Todas consultadas el 16/12/2026; la lista de matrículas del SUCIVE y la resolución de
Canelones, nuevamente el 17/12/2026. "Primaria" significa una norma o un documento publicado
por el organismo competente. Todo lo demás se marca como "secundaria" y nunca es por sí solo
el fundamento de una regla.

## Cédula de identidad

| Regla | Fuente | Estado |
|---|---|---|
| Dígitos secuenciales más un dígito verificador; el detalle queda a la reglamentación | [Decreto-Ley 14.762, art. 3](https://www.impo.com.uy/bases/decretos-ley/14762-1978) | Primaria |
| Números naturales a partir del uno, verificador por "módulo diez", escrito después del número | [Decreto 501/978, art. 2](https://www.impo.com.uy/bases/decretos/501-1978) | Primaria |
| El verificador se separa con un guion | DNIC, [Manual de documento de identidad y pasaporte electrónico](https://www.nacionalidad.uy/downloads/DNIC-MANUAL-DE-DOCUMENTO-DE-IDENTIDAD-Y-PASAPORTE-ELECTRNICO-160119.pdf), sección 3.1. Copia alojada en nacionalidad.uy; no se verificó quién administra ese dominio | Documento primario |
| Coeficientes 2, 9, 8, 7, 6, 3, 4; dígito = (10 - suma mod 10) mod 10 | Implementaciones de terceros ([ejemplo](https://github.com/picandocodigo/ci_uy)) | **Secundaria. Ninguna norma consultada establece los coeficientes** |

Comprobación de consistencia: los tres números de cédula distintos que figuran con dígito
verificador después de "Cédula de Identidad" en el manual de la DNIC coinciden con los
coeficientes anteriores. Pertenecen a personas reales y deliberadamente no se copian en este
repositorio. Tres muestras constituyen evidencia débil.

### Números de seis dígitos

La numeración comienza en uno (Decreto 501/978), por lo que existen números de menos de siete
dígitos. Ninguna fuente primaria indica cómo ponderarlos. Circulan dos formulaciones:

* anteponer un cero y usar los coeficientes de siete dígitos;
* usar los coeficientes 1, 2, 3, 4, 7, 6.

La segunda lista es el complemento a 10 de 9, 8, 7, 6, 3, 4. Con dígito = suma mod 10 produce
el mismo resultado que la primera para cualquier entrada, porque (10 - w)d y -wd son
congruentes módulo 10. Solo deja de ser equivalente si se combina con
dígito = (10 - suma mod 10) mod 10.

Implementación: los números de seis dígitos se aceptan y se informan con
`rule: "legacy-unverified"`. Los de cinco dígitos o menos se rechazan.

### Personas extranjeras

El Decreto 501/978 (arts. 7, 10, 13, 15) les otorga una cédula, permanente o provisoria.
Ningún texto consultado define para ellas una numeración diferente.

## RUT

| Regla | Fuente | Estado |
|---|---|---|
| 12 dígitos: prefijo (2), serie (6, secuencial), sufijo (3, constante), verificador | DGI, informe de la División Informática en el [expediente 2024-5-1-0002222](https://www.gub.uy/ministerio-economia-finanzas/sites/ministerio-economia-finanzas/files/2024-04/Expediente-2024-5-1-0002222%20Francisco%20Xavier.pdf), folio 13 | Primaria |
| El prefijo es la unidad operativa de la inscripción presencial | Ídem | Primaria |
| Las inscripciones desde la semana del 21 de octubre de 2024 comienzan con 22 | [DGI, 14/10/2024](https://www.gub.uy/direccion-general-impositiva/comunicacion/noticias/nueva-numeracion-del-rut) | Primaria |
| El algoritmo del verificador está **reservado** por 15 años | Resolución DGI 836/2024 (16/04/2024), mismo expediente | Primaria |

### Dígito verificador: empírico, no oficial

Como no es oficial, la regla nunca rechaza un número. La validez es solo estructural y el
resultado se informa en `checkDigitMatches`.

La regla implementada es módulo 11 con los coeficientes 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 sobre
los primeros once dígitos, dígito = (11 - suma mod 11) mod 11; un resultado de 10 significa
que ese cuerpo no tiene verificador válido. Era una hipótesis tomada de fuentes secundarias.

Se contrastó con los números del
[registro de empresas reguladas de la URSEA](https://www.gub.uy/unidad-reguladora-servicios-energia-agua/sites/unidad-reguladora-servicios-energia-agua/files/2025-10/Empresas%20registradas%20en%20Ursea.pdf):

* 2909 números distintos de 12 dígitos, 2909 coincidencias;
* están representados todos los restos que producen un dígito; el resto que produciría 10
  nunca aparece;
* 29 números impresos con 11 dígitos, todos coincidentes al anteponer un cero.

Esto es evidencia, no una especificación. La DGI reservó el algoritmo para que no puedan
fabricarse números con apariencia válida; una coincidencia no es prueba de inscripción. Por
la misma razón este paquete valida números de RUT pero no los genera. Los números de
organismos públicos usados en las pruebas provienen de ese registro, de la
[descripción del RUPE](https://www.comprasestatales.gub.uy/Documentos/RUPE-Descripcion_general_v2.4.pdf)
y de [pliegos de ANCAP](https://www.comprasestatales.gub.uy/Pliegos/pliego_i425576.PDF).

### No exigido

* El valor del sufijo. Los 2909 números terminan en 001 antes del verificador, pero la DGI
  solo lo llama constante, sin indicar el valor.
* El rango del prefijo.

### Entrada de 11 dígitos

Se acepta y se completa con un cero. El fundamento es el registro anterior, que imprime los
mismos números con y sin el cero. No se encontró una especificación de la DGI.

### NIE

Excluido. No se encontró una fuente primaria que defina su longitud o su verificador.

## Matrículas

| Regla | Fuente | Estado |
|---|---|---|
| Las matrículas Mercosur tienen siete caracteres; cada Estado elige el orden | MERCOSUR/GAHPM/ACTA 05/014, en [SUCIVE, Resolución chapa Mercosur](https://www.sucive.gub.uy/?-1.-resolucionChapaMercosur) (escaneada) | Primaria |
| Uruguay aplica estas reglas | [Texto ordenado del SUCIVE 2027, art. 48](https://www.gub.uy/congreso-intendentes/comunicacion/publicaciones/texto-ordenado-del-sucive-2027) | Primaria |
| Letra del departamento, dos letras de categoría, cuatro dígitos (ejemplo: CTX + 4 dígitos) | [SUCIVE, Tipos de chapas acordados](https://www.sucive.gub.uy/?-1.-tiposChapasAcordados) | Primaria |
| Las matrículas uruguayas de moto son tres letras y tres dígitos | [Congreso de Intendentes, 29/11/2024](https://www.gub.uy/congreso-intendentes/comunicacion/noticias/multas-transito-vehiculos-matricula-extranjera) | Primaria (noticia) |
| Vehículos clásicos: sigla del departamento + CLASICO + número | Texto ordenado del SUCIVE 2027, art. 50; [Decreto 101/022](https://www.impo.com.uy/bases/decretos/101-2022) | Primaria. **No implementado**: la sigla no está definida |

### Letras de departamento y códigos de categoría

Todas las filas siguientes figuran en [SUCIVE, Tipos de chapas acordados](https://www.sucive.gub.uy/?-1.-tiposChapasAcordados),
un PDF de una página. Su nota señala que, para las distintas categorías de la placa
Mercosur, la primera letra es la del Gobierno Departamental que la emite, seguida de dos
letras que indican la afectación del vehículo, con CTX para un taxi de Rocha como ejemplo.

| Letra | Departamento | Letra | Departamento |
|---|---|---|---|
| A | Canelones | K | Soriano |
| B | Maldonado | L | Colonia |
| C | Rocha | M | San José |
| D | Treinta y Tres | N | Flores |
| E | Cerro Largo | O | Florida |
| F | Rivera | P | Lavalleja |
| G | Artigas | Q | Durazno |
| H | Salto | R | Tacuarembó |
| I | Paysandú | S | Montevideo |
| J | Río Negro | | |

| Código | Uso (como figura) | Código | Uso (como figura) |
|---|---|---|---|
| DI | Discapacitados | AL | Alquiler |
| ME | Médicos | TP | Transporte pesado |
| CC | Cuerpo consular | RE | Remise |
| CD | Cuerpo diplomático | ES | Escolar |
| OI | Organismos internacionales | TX | Taxi |
| OF | Oficial | AM | Ambulancias |
| ED | Edil | TU | Turismo |
| ID | Intendencia departamental | TC | Transporte colectivo |
| JD | Junta departamental | TI | Transporte interurbano |
| PL | Poder legislativo | AT | Admisión temporaria |
| PE | Poder ejecutivo | PR | Prueba (incluye demostración usado) |
| PJ | Poder judicial | DP | Deportivo |
| MD | Ministerio de defensa | | |
| MI | Ministerio del interior | | |

Matrículas particulares: la nota no las comprende, por lo que no se informa departamento salvo
que la matrícula lleve además una categoría de la lista. La única declaración oficial hallada
sobre particulares corresponde a un departamento,
[Intendencia de Canelones, resolución 15/02251](https://www.imcanelones.gub.uy/sites/default/files/noticias/migradas/R_2251.pdf)
(letra A).

No se verificó: el año en que las placas Mercosur pasaron a ser obligatorias, la primera serie
emitida, si las series particulares omiten los pares de letras usados como códigos de
categoría, ni los formatos anteriores a Mercosur distintos de tres letras y tres o cuatro
dígitos. El departamento y la categoría solo se informan en matrículas de cuatro dígitos.

## Números de teléfono

| Regla | Fuente | Estado |
|---|---|---|
| Números geográficos y móviles: 8 dígitos. 2 área de Montevideo, 4 interior, 9 móviles y valor agregado | URSEC, [Plan Nacional de Numeración](https://www.gub.uy/unidad-reguladora-servicios-comunicaciones/sites/unidad-reguladora-servicios-comunicaciones/files/2018-11/Plan%20t%C3%A9cnico%20fundamental%20-%20Numeraci%C3%B3n.pdf), secciones 3.1 y 3.2 | Primaria |
| 90 es valor agregado | Ídem, tabla 3.4 | Primaria |
| Números no geográficos: 7 dígitos; 800 y 805 cobro revertido o compartido, 900 a 908 valor agregado, 909 acceso a internet; 801 a 804 y 806 a 810 reservados | Ídem, sección 3.3 | Primaria. La disposición de la tabla en el texto extraído es ambigua entre descripciones |
| Prefijo de acceso nacional 0; acceso internacional 00 | Ídem, sección 4 | Primaria |
| Vigente desde el 29/08/2010, +598 seguido de 8 dígitos | [Comunicación de la UIT para +598](https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000E00001PDFS.pdf) | Primaria |
| Bloque 92 (92000000 a 92299999) asignado a Antel en 2013 | Ídem | Primaria |
| Códigos de servicio de tres dígitos | [Resolución 765/015](https://www.impo.com.uy/bases/resoluciones/765-2015), numeral 2 | Primaria |
| Portabilidad numérica móvil | [Decreto 26/021](https://www.impo.com.uy/bases/decretos-reglamento/26-2021), al amparo de la Ley 19.889 | Primaria. En funcionamiento desde el 12/01/2022 según [la prensa](https://rochatotal.com/2022/01/12/desde-hoy-rige-la-portabilidad-numerica-de-telefonia-movil-en-uruguay/) (secundaria) |

No se localizaron el texto original de la resolución 429/004 de la URSEC ni las
modificaciones 73/005 y 136/017. (Las resoluciones 429/004 y 136/017 de impo.com.uy son actos
de otros organismos sin relación.) El documento del plan consultado puede no reflejar cambios
posteriores.

No se verificó qué bloques móviles distintos del 90 y del 92 están en servicio. Se acepta como
móvil cualquier número del 91 al 99. El plan restringe el 0 y el 1 como primer dígito de los
números fijos de abonado; esto no se exige. No se soportan los números cortos propios de cada
operadora (cuatro dígitos que comienzan con 14 a 19, códigos cortos móviles).
