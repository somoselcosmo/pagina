# El almanaque (0.15.0)

**Está en `main` desde el 25 de diciembre de 2026.** Quedó como el boceto que vi, con los cambios de
[abajo](#qué-cambió-del-boceto). Se agrega desde la Tienda.

## Qué es

El taco de hojas de la casa de la abuela. Cada día es una hoja que **se llena sola** con lo que toca en los otros
módulos, y con lo que yo escriba a lápiz. Al final del día la arranco y se la lleva el viento.

1. **La hoja de hoy.** Lo mío va a lápiz, y con un toque se tacha. Lo de cada módulo lleva su sello: el pago que toca, lo
   de La casa, el día de mercar. Si toco uno, me lleva a ese módulo, y al volver sigo en la misma hoja. También dice la
   luna, si es festivo y cuántas hojas le quedan al año.
2. **Arrancarla.** La jalo hacia abajo: se rasga por los huequitos y sale volando. También hay un botón, y «Deshacer».
   Lo que no taché pasa a la hoja siguiente y dice de qué día viene.
3. **Por detrás.** Paso las hojas hacia atrás con el dedo y veo cómo fue ese día, contado por los otros módulos: cuánto
   gasté, qué hábitos cumplí, qué limpié.
4. **La semana.** Siete hojas colgadas en el tendedero. La cuerda se baja con la que tiene más cosas, y avisa: «El jueves
   viene pesado». Desde ahí paso una cosa a otro día.
5. **El mes.** Se abre tocando el nombre del mes. La esquina doblada es lo mío y los puntos de color son de los módulos.
   Cada fin de semana largo lleva un puente dibujado.
6. **El cartón.** Un dibujo distinto cada mes, como en los almanaques que regala la tienda del barrio.
7. **En Inicio.** Un almanaquito con cara y con la fecha. Dice qué sigue, y si el día viene pesado se tuerce y suda.

## Anotar algo para otro día

Hay tres maneras, y todas llegan a la misma hoja:

1. Toco el lápiz y lo escribo como lo diría. Él saca el día y la hora, y me muestra qué entendió **antes de guardar**.
2. Paso las hojas con el dedo hasta ese día y escribo ahí.
3. Toco el mes, escojo el día y escribo.

| Si escribo | Entiende |
|---|---|
| «Odontólogo el jueves a las 3» | Ese jueves, a las 3 de la tarde |
| «Volver al médico en ocho días» | En una semana |
| «Inglés los martes y jueves a las 6 y cuarto» | Cada martes y cada jueves, a las 6:15 de la tarde |
| «Pagar el arriendo el 5 de cada mes» | Cada mes |
| «Cumpleaños de Laura el 16 de enero» | Cada año |

Si entendió mal, lo corrijo con los botones de abajo, o toco «Dejarlo como lo escribí». Todo pasa en el celular: no usa
internet ni inteligencia artificial.

## Con los otros módulos

Es el que más mira a los demás, pero **no les cambia nada**. Si no tengo ninguno, sirve solo.

| Módulo | Por delante | Por detrás |
|---|---|---|
| Finanzas | Lo que toca pagar y lo que me va a entrar | Cuánto gasté y cuánto me entró |
| Alimentación | Desde la 0.17.0, lo que voy a cocinar y lo que hay que dejar en agua ([25](25-la-cocina.md)) | El agua, las comidas que anoté y lo que cociné |
| Mercado | El día de mercar y cuántas cosas faltan | Dónde merqué |
| Hábitos | Desde la 0.32.0, los días que me toca ejercicio ([39](39-un-solo-plan-de-ejercicio.md)) | Cuántos cumplí, sin decir cuáles |
| La casa | Lo que toca hacer | Lo que hice |
| [La estantería](24-la-estanteria.md), desde la 0.16.0 | Lo que hay que devolver | Lo que terminé |
| [Salud](28-salud.md), desde la 0.23.0 | Que me toca medirme, o que tengo una cita y a qué hora. No dice con quién | El ejercicio que hice |
| Ánimo, desde la 0.34.0 sin tener que prenderlo | Al pie, a veces, algo de mi paraguas o cómo suele irme ese día | Cómo estuvo mi cielo |

- **Escojo quién pone su sello** con el botón de arriba a la derecha. Todos empiezan prendidos.
- **Ánimo empezaba apagado** ([decisión 35](07-decisiones-abiertas.md)). Desde la 0.34.0 empieza prendido, como los demás
  ([41](41-dormir-y-mi-cielo.md#ánimo-se-comparte-como-los-demás)). Solo se ve adentro de El almanaque: no sale en Inicio ni en el aviso.
- Lo que ya pagué o ya hice en otro módulo sale tachado en la hoja de ese día.
- Si en Finanzas tengo tapadas las cifras, aquí también salen tapadas.

## El aviso

**Uno al día, sin hora exacta** ([decisión 36](07-decisiones-abiertas.md)). Empieza apagado.

- **Se prende** con el botón de los sellos, abajo: «Uno al día, con lo que toca». Al prenderlo sale «Probar el aviso».
- **Lo manda la misma app, sin servidor.** El celular la despierta un momento cuando él quiere, y ella mira si hay algo
  que decir: «Hoy: Lavar el tanque». Desde las seis de la tarde ya habla de mañana. De nueve de la noche a siete de la
  mañana no dice nada, y si no hay nada por hacer, tampoco.
- **No dice plata ni nada de Ánimo,** porque se puede leer con la pantalla bloqueada.
- **No insiste:** lo que no taché lo repite al día siguiente, y ya.
- **Necesita** la app instalada en el celular y el permiso de mostrar avisos. Si falta algo, lo dice ahí mismo.
- **Falta saber** ❓ si mi navegador lo permite y cada cuánto despierta a la app. En esa pantalla dice cuándo fue la
  última vez.

## Los festivos

Los calcula la app, sin internet 🧮. Las reglas salen de dos leyes:

- **Ley 51 de 1983** ✅, artículos 1 y 2: cuáles son y cuáles pasan al lunes. Claude la leyó en la
  [página de Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4954).
- **Ley 2578 de 2026** 🔎: el festivo nuevo, el 9 de julio, por la Virgen de Chiquinquirá. El
  [Ministerio del Interior](https://www.mininterior.gov.co/noticias/gobierno-sanciona-ley-que-convierte-el-9-de-julio-en-nuevo-festivo-nacional/)
  dijo que en 2026 pasaba al lunes 13. Claude lo vio en el resumen del buscador, porque desde su computador no se abre
  esa página. Una firma de abogados advierte que la ley
  [no lo metió en la lista de los que se corren](https://www.bu.com.co/es/insights/noticias/nuevo-festivo-nacional-dia-de-la-virgen-de-chiquinquira-en-colombia)
  📰. La app lo pasa al lunes: **hay que volver a mirarlo antes de julio de 2027.**

La luna y la Semana Santa también se calculan en el celular 🧮. Se compararon con fechas conocidas y dan bien.

## Qué cambió del boceto

| Qué | Por qué |
|---|---|
| La hoja vieja sigue encima hasta que la arranque. Si pasaron varios días, una sola jalada se las lleva todas | Para que lo que faltó llegue a la de hoy |
| Los tres puntos de cada renglón cambian o borran lo que escribí | En el boceto no se podía |
| También se repite cada día, cada dos semanas, o los días de la semana que escoja | En el boceto era cada semana, cada mes o cada año |
| De lo que se repite, cambio o borro solo esa vez, o esa y las que siguen | Para no perder lo que ya taché |
| Los doce dibujos de los meses | En el boceto había dos |
| La pantalla de los sellos y del aviso | No estaba dibujada |
| Si cierro sin guardar, sale «Deshacer» | Para no perder lo escrito |
| A los 20 segundos sin tocarlo, los dibujos se quedan quietos | Para no gastar batería |
| La hoja que todavía no se puede arrancar cede un poquito y vuelve | Para que se sienta pegada, y no dañada |

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| «A las 3», sin decir más, es por la tarde. De las siete en adelante, por la mañana | Es lo que casi siempre se quiere decir, y se ve antes de guardar |
| No pasan a la hoja siguiente lo que tenía hora, los cumpleaños ni lo de cada día | Ya no se pueden hacer |
| Un día viene pesado con más de tres cosas sin tachar | Con menos, avisaría casi siempre |
| La hoja de mañana no se arranca hoy | Todavía no ha pasado |
| El día de mercar sale de cada cuánto he comprado, si ya van tres compras | Con menos no se sabe: solo dice cuántas cosas faltan |
| Pendientes y Fechas no van a ser módulos aparte | Un pendiente es algo a lápiz, y un cumpleaños se repite cada año |

## Lo que no hace

- **No suena a una hora exacta.** Para eso se necesita un servidor, y la app no tiene. Lo que no se me pueda pasar va en
  la alarma del celular.
- No lee ni cambia el calendario del celular.

## Para después

- Cosas que duran varios días, como un viaje.
- Mirar cómo fue este mismo día hace un año.
- Pasar algo al calendario del celular con un botón ❓.

## Qué cambió en lo demás

- **La Tienda** tiene un módulo más, y en Ánimo dice que El almanaque lo mira solo si yo lo prendo.
- **Inicio** vacío muestra los siete dibujos: tres arriba y cuatro abajo.
- **[La cartelera](17-la-cartelera.md)** tiene más cosas colgadas. Por fuera, los otros módulos se ven y funcionan igual.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa:** 366 pruebas en celulares simulados y 1.248 de cuentas, guardado y colores. En la vuelta completa
  fallaron dos, por el aleteo del dibujo en la Tienda y por cómo se medía la cometa de Ánimo. Ya corregidas, pasan todas.
- **El aviso,** en un navegador de verdad y con la app cerrada: sale uno solo al día, no sale de madrugada, y al tocarlo
  abre El almanaque. Lo que no se puede probar aquí es cada cuánto lo deja salir mi celular.
- **Las frases:** 44 maneras de decir un día, una hora o cada cuánto.
- **Con el dedo:** el toque que seguía a pasar o a jalar una hoja a veces se perdía. Ya no.
- **Las pantallas,** de 320 a 412 puntos de ancho y con el celular acostado, con la letra grande y con textos
  larguísimos. El teclado no tapa ningún campo ni botón.
- **Sin internet:** abrirlo, anotar y guardar la copia. Y traer lo de otro celular sin repetir nada.
- **De día y de noche,** y con las animaciones apagadas.
- **Que lo demás siga igual:** 50 fotos de Inicio, la Tienda, los Ajustes y los otros seis módulos, contra las de la
  0.14.0. Solo cambian dos: lo que la Tienda dice de Ánimo.

A Alimentación por dentro no se le cambió nada.

**Falta:** usarlo en un celular de verdad.

## Qué reviso yo

1. Al arrancar la hoja, ¿se siente suave o se traba?
2. ¿Entiende lo que escribo, como yo lo digo? Si entiende mal una frase, la anoto.
3. **El aviso:** lo prendo y toco «Probar el aviso». A los dos días miro ahí mismo si el celular despertó a la app.
4. ¿Sobra el sello de algún módulo?
5. ¿La letra a lápiz se lee bien?
