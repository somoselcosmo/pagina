# Privacidad y seguridad

> Esto es una guía para llegar preparado donde un abogado. No lo reemplaza.

## La idea de fondo
**Lo que no se pide, no se puede perder.** Mientras los datos se queden en el celular de
cada persona, yo no los recibo y la carga de ley es mucho menor 🧮 (confirmarlo con el
abogado). Todo cambia el día que suban a mi servidor (etapa 3).

## Qué datos hay

| Dato | Cómo se trata |
|---|---|
| Peso, estatura, sexo, fecha de nacimiento, comidas, suplementos | Como **datos de salud: sensibles**. Opcionales y con permiso aparte |
| Gastos, ingresos, metas y deudas | Privados. Con permiso; nunca se venden ni se comparten |
| Correo | Solo para la cuenta y los recibos |
| Compras | Se guardan para la contabilidad |
| Tarjeta | **Nunca pasa por la app.** Se escribe en la página de Wompi |

No encontré un concepto de la SIC sobre apps de comida y peso ❓. Por eso se tratan como
sensibles desde el principio.

## Qué pide la ley (Ley 1581 de 2012 y Decreto 1377 de 2013) 🔎

- **Permiso claro antes de guardar.** Para datos sensibles, además: decir cuáles son, para
  qué se usan y que la persona **no está obligada** a darlos.
- **No se puede condicionar la app a dar datos sensibles.** Por eso Alimentación debe
  servir sin el peso, escribiendo la meta a mano.
- **Cada persona puede** ver, corregir, descargar y borrar lo suyo, y retirar el permiso,
  gratis y fácil.
- **Hace falta** una política de datos publicada y un canal para reclamos.
- **Menores de edad:** exigen comprobar el permiso de los papás. Para empezar, **solo
  mayores de 18**.
- **Registro de bases de datos (RNBD):** hoy no obliga a personas naturales ni a empresas
  pequeñas.
- **Si se filtran datos:** se avisa a la SIC en máximo 15 días hábiles, aunque no esté
  obligado al registro.
- **Datos fuera de Colombia:** Estados Unidos está en la lista de países aceptados por la
  SIC. Brasil no aparecía en las versiones que vi ❓. Recomendación: servidor en Estados
  Unidos, y confirmarlo con el abogado.

### Borrador del permiso (lo revisa el abogado)

> **¿Guardar una copia de tu alimentación en la nube?**
> Tu peso y lo que comes son datos de salud, y la ley los llama sensibles. No estás
> obligado a darlos: la app funciona igual sin ellos. Los usamos solo para mostrarte tu
> progreso y para que no los pierdas si cambias de celular. Puedes borrarlos cuando quieras.
> **[Sí, guardar] [No, solo en mi celular]**

## Cómo se diseña la app

- Copia en la nube **apagada de fábrica**, con dos permisos separados: uno general y otro
  para alimentación y peso.
- Botones siempre a la vista en Ajustes:
  - **Descargar mis datos** (copia completa y archivo para Excel).
  - **Borrar mis datos:** del celular, de la nube, o la cuenta entera.
  - **Retirar el permiso.**
- Al borrar, los datos salen de una vez. De las copias de respaldo salen a los 7 días, que
  es lo que Supabase las guarda en su plan de pago 🔎.
- Sin publicidad ni rastreadores.

## Seguridad

- Las claves viven en el servidor, **nunca en el repositorio**.
- Cada persona solo puede leer lo suyo. Se comprueba con una prueba que intenta leer lo de
  otra y tiene que fallar.
- La compra se verifica en el servidor (ver [03](03-cobros.md)).
- Mis cuentas (GitHub, Cloudflare, Supabase, Wompi, correo y dominio) con **verificación en
  dos pasos**.
- Copia diaria de la nube, y una prueba al mes de que se puede recuperar.

## Alimentación con cuidado

- Da **estimaciones, no diagnósticos**, y no promete tratar enfermedades. Si lo hiciera,
  podría entrar a las reglas del INVIMA para dispositivos médicos 📰.
- No se presenta como nutricionista: para eso se necesita título (Ley 73 de 1979) 🔎.
- No baja de un mínimo de calorías; Avocado ya lo hace ✅.
- Avisa que no es para embarazo ni para trastornos de la alimentación, y manda donde un
  profesional.

## Cuándo necesito un abogado o un contador

| Momento | Quién | Para qué |
|---|---|---|
| Etapas 0 a 2: solo la uso yo | Nadie | — |
| **Antes de la etapa 3:** otra persona guarda datos en mi servidor | **Abogado** | Política de datos, permiso para datos de salud y datos fuera de Colombia |
| **Antes del primer cobro** (etapa 4) | **Contador** | RUT, registro mercantil, IVA, si debo facturar y cómo declarar |
| **Antes del primer cobro** (etapa 4) | **Abogado** | Condiciones de venta, retracto, y si vendo como persona natural o con empresa |
| Antes de pagar publicidad (etapa 5) | Abogado de marcas, opcional | Revisar y registrar el nombre |
| Cerca de $183 millones de ventas al año | **Contador** | Desde ahí tocaría cobrar IVA, aunque hay más condiciones: son 3.500 UVT de 2026 🧮. Con mensualidades de $15.000, unos 1.000 clientes |
| Queja de la SIC o fuga de datos | Abogado, ese mismo día | Responder a tiempo |

**Para preguntarle al contador:**
- Si la app paga IVA, o si queda excluida por ser «computación en la nube» 🔎.
- La **Ley de Rescate Económico**, aprobada en el Congreso el 21 de diciembre de 2026 y
  todavía sin firma del presidente. Trae IVA del 5 % desde 2028 para nube y algunas
  licencias, y cambios en renta y en el Régimen Simple 📰.
- El registro mercantil, que se hace dentro del mes siguiente a empezar a vender 🔎.

## Fuentes
- Datos: [Ley 1581](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981) · [Decreto 1377](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=53646) · [SIC, RNBD](https://www.sic.gov.co/registro-nacional-de-bases-de-datos) · [SIC, incidentes](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad) · [SIC, países aceptados](https://www.sic.gov.co/noticias-boletin-juridico-agosto-2017/circular-no-05-del-10-de-agosto-de-2017-publicada-en-el-diario-oficial-no-50321-del-10-de-agosto-de-2017) · [SIC, menores de edad](https://www.sic.gov.co/sites/default/files/files/Normativa/Resoluciones/20-106617%20VU%20TIK%20TOK.pdf)
- Salud: [Ley 73 de 1979](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=66182) · [INVIMA y dispositivos](https://www.pureglobal.com/es/news/colombia-invima-wearable-medical-device-classification.md)
- Impuestos: [Estatuto Tributario, art. 437](https://estatuto.co/437) · [DIAN, IVA y nube](https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_13566_2026.htm) · [DIAN, quién factura](https://micrositios.dian.gov.co/sistema-de-facturacion-electronica/numeracion-de-facturacion-preguntas-frecuentes/) · [registro mercantil](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=41102)
- Ley de Rescate Económico: [Infobae](https://www.infobae.com/colombia/2026/12/21/congreso-aprobo-la-ley-de-rescate-economico-que-quedo-aprobado-que-cambio-y-que-medidas-se-eliminaron/) · [Impacto TIC](https://impactotic.co/tecnologia/ley-de-rescate-economico-tecnologia-iva/)
