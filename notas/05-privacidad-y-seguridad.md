# Privacidad y seguridad

> Esto es una guía para llegar preparado donde un abogado. No lo reemplaza.

## La idea de fondo
**Lo que no se pide, no se puede perder.** Mientras los datos se queden en el celular de
cada persona, yo no los recibo y la carga de ley es mucho menor 🧮 (confirmarlo con el
abogado). Todo cambia el día que suban a mi servidor (etapa 3). Y mientras solo la use yo,
esta ley no aplica: deja por fuera lo que uno guarda para uso personal ✅.

## Qué datos hay

| Dato | Cómo se trata |
|---|---|
| Peso, estatura, sexo, fecha de nacimiento, comidas, suplementos | Como **datos de salud: sensibles**. Opcionales y con permiso aparte |
| Cómo me siento, qué lo trajo y lo que escribo en [Ánimo](20-animo.md) y [su diario](30-el-diario.md) | Igual: **sensibles**. Los otros módulos ven el cielo y el paraguas ([41](41-dormir-y-mi-cielo.md#ánimo-se-comparte-como-los-demás)), no el diario. Mientras solo la uso yo no pide permiso; antes de que la use otra persona, sí |
| Lo que me mido, mis citas, lo que tomo, lo que he sentido y mis datos para una emergencia, en [Salud](28-salud.md) | Igual: **sensibles**. Los otros módulos solo ven el ejercicio, cuánto dormí y que hay una cita, sin decir con quién. Antes de que la use otra persona, pide permiso aparte |
| Lo que estoy dejando y los días en que caigo, en [Hábitos](32-habitos-que-se-dejan.md) | Igual: puede decir de mi salud. Ningún otro módulo lo ve, e Inicio no dice qué es |
| Gastos, ingresos, metas y deudas | Privados. Con permiso; nunca se venden ni se comparten |
| Lo que leo, veo y oigo, qué me pareció y a quién le presté algo, en [La estantería](24-la-estanteria.md) | Privado: se queda en el celular y en mi copia. Lo que uno lee dice mucho de uno, así que nunca se vende ni se comparte. El botón de WhatsApp solo abre el mensaje escrito: escojo a quién va, y nada sale hasta que yo lo mande |
| Nombres y teléfonos de otras personas, en [La casa](22-la-casa.md) | Privados: se quedan en el celular y en mi copia. No se leen de los contactos del celular: los escribo yo |
| Lo que escribo en [El almanaque](23-el-almanaque.md) | Privado. **Su aviso se puede leer con la pantalla bloqueada:** por eso empieza apagado, y no dice plata ni nada de Ánimo. Sí puede decir el título de algo que toca devolver; eso se quita con el sello de La estantería. De Salud solo dice que toca medirse o que hay una cita |
| Correo | Solo para la cuenta y los recibos |
| Compras | Se guardan para la contabilidad |
| Tarjeta | **Nunca pasa por la app.** Se escribe en la página de Wompi |

La ley dice que los datos «relativos a la salud» son sensibles ✅, pero no se encontró un
concepto de la SIC sobre apps de comida y peso ❓. Por eso se tratan como sensibles desde
el principio.

## Qué pide la ley (Ley 1581 de 2012 y Decreto 1377 de 2013)

- **Permiso claro antes de guardar.** Para datos sensibles, además: decir cuáles son, para
  qué se usan y que la persona **no está obligada** a darlos ✅.
- **No se puede condicionar la app a dar datos sensibles** ✅. Por eso Alimentación debe
  servir sin el peso, escribiendo la meta a mano.
- **Cada persona puede** ver gratis lo suyo, corregirlo, pedir que se borre y retirar el
  permiso ✅. Descargarlo lo agregamos nosotros.
- **Hace falta** una política de datos publicada y un canal para reclamos ✅.
- **Menores de edad:** sus datos solo se pueden usar con permiso de los papás ✅, y hay que
  poder comprobarlo 🔎. Para empezar, **solo mayores de 18**.
- **Registro de bases de datos (RNBD):** hoy no obliga a personas naturales ni a empresas
  pequeñas ✅.
- **Si se filtran datos:** se avisa a la SIC en máximo 15 días hábiles, aunque no esté
  obligado al registro ✅.
- **Datos fuera de Colombia:** solo a países que la SIC acepte, o con permiso expreso de la
  persona ✅. Estados Unidos está en la lista (versión de 2020) ✅. Recomendación: servidor
  allá, y que el abogado revise la lista de hoy.

### Lo que la app ya hace ✅
- El peso, las comidas y el nombre se quedan en el celular.
- Las recetas y el menú de [la Cocina](25-la-cocina.md) también se quedan en el celular. A Mercado solo le pasa lo que falta
  comprar, cuando yo lo toco.
- Lo que un módulo deja ver a otro tampoco sale del celular ([17](17-la-cartelera.md)). Hoy solo lo hace
  [Mercado](18-mercado.md), y la Tienda lo dice: mira lo que más como, cuánto queda para mercado y cómo se llaman mis
  cuentas. Cuando la use otra persona, el permiso también tiene que decir qué módulo mira la comida, el agua o el
  peso, y para qué 🧮.
- Hay botones para descargar los datos, para borrar cada peso y para borrar todo lo de
  Alimentación.
- Si traigo mis datos de Avocado desde los Ajustes de la app, pide el permiso, y el del peso va
  aparte.

**Lo que le falta desde que Alimentación es Avocado tal cual** ([12](12-recuperar-avocado.md)). Hoy
no hace falta, porque solo la uso yo. **Todo esto vuelve antes de que la use otra persona:**
- La pantalla que pide permiso antes de guardar nada.
- Usar el diario sin dar el peso ni la edad: Avocado pide todos los datos para empezar. Desde la 0.17.0,
  [la Cocina](25-la-cocina.md) sí se puede usar sin darlos.
- Solo para mayores de 18: Avocado deja desde los 14.
- El nombre opcional, y un botón para borrar de una vez solo el peso.

Todo eso ya se programó una vez: está en la versión 0.4.0.

Los textos los escribió Claude: **los revisa el abogado antes de la etapa 3**.

### El permiso para los datos de salud

Vi el boceto el 2 de enero de 2027 y dije «Dale, prográmalo». Está en la rama, después de la 0.37.1. El boceto se borró del repositorio.

- **Una sola pantalla para toda la app,** la primera vez que se abre Salud, Alimentación, Ánimo o Hábitos. Alimentación no se tocó por dentro.
- **Dos casillas que marca la persona:** que tiene 18 años o más, y que acepta que se guarden sus datos de salud.
- **«Ahora no»** deja usar Finanzas, Mercado, Almanaque y Estantería. Sin permiso tampoco se marca nada en Inicio, ni se reparte en Mensajería, ni se trae de una copia.
- **A quien ya tenía algo anotado** se le pregunta una vez al abrir la app. Sus datos no se tocan.
- **En Ajustes** se ve cuándo se dio, y se quita. Quitarlo borra esos datos, menos las recetas y el menú.
- **Borrar solo el peso:** en Ajustes, Mis módulos, Alimentación.
- **Si cambia el texto,** se pregunta otra vez: cada respuesta guarda cuál texto se leyó (`src/base/permiso.ts`).
- **Para el abogado ❓:** la ley no deja condicionar la app a dar datos sensibles. Aquí se puede usar sin ellos, pero no esos cuatro módulos.

### Borrador del permiso para la nube (lo revisa el abogado)

> **¿Guardar una copia de tu alimentación en la nube?**
> Tu peso y lo que comes son datos de salud, y la ley los llama sensibles. No estás
> obligado a darlos: la app funciona igual sin ellos. Los usamos solo para mostrarte tu
> progreso y para que no los pierdas si cambias de celular. Puedes borrarlos cuando quieras.
> **[Sí, guardar] [No, solo en mi celular]**

## Cómo se diseña la app desde la etapa 3

- Copia en la nube **apagada de fábrica**, con dos permisos separados: uno general y otro
  para alimentación y peso.
- Botones siempre a la vista en Ajustes:
  - **Descargar mis datos** (copia completa y archivo para Excel).
  - **Borrar mis datos:** del celular, de la nube, o la cuenta entera.
  - **Retirar el permiso.**
- Al borrar, los datos salen de una vez. De las copias de respaldo salen a los 7 días, que
  es lo que Supabase las guarda en su plan de pago ✅. Nuestra copia propia sigue la misma
  regla.
- Sin publicidad ni rastreadores.

## Seguridad

- Las claves viven en el servidor, **nunca en el repositorio**.
- Cada persona solo puede leer lo suyo. Se comprueba con una prueba que intenta leer lo de
  otra y tiene que fallar.
- La compra se verifica en el servidor (ver [03](03-cobros.md)).
- Mis cuentas (GitHub, Cloudflare, Supabase, Wompi, correo y dominio) con **verificación en
  dos pasos**.
- Copia diaria de la nube, y una prueba al mes de que se puede recuperar. Mientras Supabase
  sea gratis, la copia la hacemos nosotros: cifrada, en un sitio privado y nunca en GitHub.
- **Ojo con la ley de salud de Estados Unidos (HIPAA):** Cloudflare y Supabase no dejan
  guardar historias clínicas sin un permiso o contrato aparte ✅. El peso que alguien anota
  por su cuenta no debería contar como eso 🧮, pero hay que confirmarlo con el abogado.

## Alimentación con cuidado

- Da **estimaciones, no diagnósticos**, y no promete tratar enfermedades. Si lo hiciera,
  podría entrar a las reglas del INVIMA para dispositivos médicos 📰.
- No se presenta como nutricionista: para eso se necesita título (Ley 73 de 1979) 🔎.
- La meta que calcula la app no baja de 1.200 kcal para mujeres ni de 1.500 para hombres ✅. A
  mano deja escribir desde 1.000.
- En Ajustes dice que la meta es una estimación y que no reemplaza a un profesional de la salud ✅.
- Antes de pedir los datos del cuerpo dice que no es para guiarse en embarazo ni con trastornos de la
  alimentación, y que es para mayores de 18 años ✅ ([44](44-instrucciones-de-cada-modulo.md)).
- **Con el permiso vuelve un aviso** que tenía la 0.4.0: que una meta de menos de 1.200 es muy baja.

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
- Datos: [Ley 1581](https://www.sic.gov.co/sites/default/files/normatividad/Ley_1581_2012.pdf) · [Decreto 1377, en el compendio de la SIC](https://www.sic.gov.co/sites/default/files/files/Nuestra_Entidad/Publicaciones/Compendio%202%20FINAL%20V%2012%20Dic20.pdf) · [SIC, RNBD](https://www.sic.gov.co/registro-nacional-de-bases-de-datos) · [SIC, incidentes](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad) · [SIC, países aceptados](https://www.sic.gov.co/sites/default/files/normatividad/052020/Ti%CC%81tulo%20V%20Proteccion%20Datos%20Circular%2003%20del%2030%20de%20marzo%202020%29.pdf) · [SIC, menores de edad](https://www.sic.gov.co/sites/default/files/files/Normativa/Resoluciones/20-106617%20VU%20TIK%20TOK.pdf)
- Salud: [Supabase, condiciones](https://supabase.com/terms) · [Cloudflare, contrato](https://www.cloudflare.com/terms/) · [Ley 73 de 1979](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=66182) · [INVIMA y dispositivos](https://www.pureglobal.com/es/news/colombia-invima-wearable-medical-device-classification.md)
- Impuestos: [Estatuto Tributario, art. 437](https://estatuto.co/437) · [DIAN, IVA y nube](https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_13566_2026.htm) · [DIAN, quién factura](https://micrositios.dian.gov.co/sistema-de-facturacion-electronica/numeracion-de-facturacion-preguntas-frecuentes/) · [registro mercantil](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=41102)
- Ley de Rescate Económico: [Infobae](https://www.infobae.com/colombia/2026/12/21/congreso-aprobo-la-ley-de-rescate-economico-que-quedo-aprobado-que-cambio-y-que-medidas-se-eliminaron/) · [Impacto TIC](https://impactotic.co/tecnologia/ley-de-rescate-economico-tecnologia-iva/)
