# La cartelera: cómo se cuentan cosas los módulos (0.10.0)

**Está en `main` desde el 24 de diciembre de 2026.** Es una herramienta de adentro: no se ve. La estrena
[Mercado](18-mercado.md), y con él llegaron los **encargos** (abajo).

## Qué es

Pedí una herramienta invisible para que los módulos convivan: que compartan datos y sepan que algo cambió en
otro. Funciona como la cartelera de un colegio:

- Cada módulo **cuelga** lo que les sirve a los demás.
- Los otros lo **miran**, y se **enteran** cuando cambia.
- **Nadie raya lo ajeno:** un módulo no puede cambiar lo que es de otro.

**Un ejemplo.** Mi límite para mercado es $200.000:

1. Anoto en Finanzas que gasté $45.000 en la plaza.
2. Finanzas cuelga: «para mercado quedan $155.000».
3. Mercado lo ve y me lo dice al hacer la lista. No lo escribo dos veces.

Y de Alimentación mira qué como más, para proponerme qué comprar.

## Qué deja ver cada módulo

| Módulo | Lo que cuelga |
|---|---|
| Finanzas | Los gastos e ingresos. Cómo va este mes el límite de cada categoría. El próximo pago fijo o de deuda, y los que ya hice. Cómo se llaman mis cuentas, sin decir cuánta plata hay |
| Alimentación | Lo que comí, el agua y el peso de cada día. Desde la 0.17.0, también el menú de [la Cocina](25-la-cocina.md): qué se cocina cada día, para cuántos, y qué ya se cocinó. No lo que lleva cada receta. Desde la 0.23.0, los suplementos y la meta según los días de ejercicio: los mira [Salud](28-salud.md). Desde la 0.33.0, si quiero subir, mantener o bajar de peso: lo mira [Tu cuerpo](40-el-sueno.md) |
| Mercado | Cuántas cosas faltan, sin decir cuáles, qué día suelo mercar y cuándo merqué. Desde la 0.19.0, también qué compré: lo mira [la Cocina](25-la-cocina.md). No lo que costó: ese gasto ya lo cuelga Finanzas, y se contaría dos veces |
| Hábitos | Cuántos cumplí cada día, sin decir cuáles. Desde la 0.21.0, también cuántos vasos de agua me propuse: con eso [Alimentación muestra el agua](19-habitos.md#el-agua-es-un-hábito-0210). Desde la 0.32.0, cuántos días de ejercicio me propuse y qué días me toca ([39](39-un-solo-plan-de-ejercicio.md)). Desde la 0.35.0, cómo se llaman los de dormir: los mira Salud ([42](42-dormir-es-un-habito.md)) |
| La casa | Lo que toca hacer y lo que ya hice |
| La estantería | Lo que hay que devolver y lo que terminé. No los nombres de la gente, ni qué me pareció |
| Salud | El ejercicio que hice, desde la 0.33.0 cuánto dormí cada noche, desde la 0.34.0 cuánto quiero dormir, desde la 0.35.0 a qué hora me dormí, y cuántos días me moví cada semana, cuándo toca medirme y que hay una cita, con su hora. No dice lo que me medí, con quién es la cita ni qué tomo |
| Ánimo | Cómo estuvo el cielo y lo que guardé en el paraguas. No el diario, ni lo que escribí en un rato malo. Hasta la 0.33.5, quien lo quisiera ver me pedía permiso; desde la 0.34.0 [se comparte como lo demás](41-dormir-y-mi-cielo.md#ánimo-se-comparte-como-los-demás), y en El almanaque y en la cosecha del mes lo puedo apagar |

Lo de Mercado, Hábitos, La casa y Ánimo llegó en la 0.15.0, y lo de La estantería en la 0.16.0, con [El almanaque](23-el-almanaque.md), que era el único que lo miraba. Desde la 0.19.0, la Cocina también mira lo de Mercado.

Lo demás no sale: cuánto hay en cada cuenta, las metas, las deudas, los teléfonos, qué me trajo cada clima. Si un módulo
nuevo necesita algo más, se agrega entonces.

## Por qué así

| Opción | Lo bueno | Lo malo |
|---|---|---|
| **A. Mandarse mensajes:** «anotaron un gasto» | Fácil de imaginar | Si el otro módulo está cerrado, el mensaje se pierde y queda con un dato viejo |
| **B. Una cartelera con lo que hay ahora** ✔ | El que estaba cerrado abre, mira y ya está al día | Para saber qué cambió exactamente, hay que comparar con lo de antes |
| **C. Que cada uno abra los datos del otro** | No hay que hacer nada | Un error en un módulo nuevo podría dañar los datos de Finanzas |

## Las reglas

1. **Solo se mira.** Y si un módulo usa el código de otro, la app no se arma. Esa revisión ya existía, pero
   dejaba pasar un caso; ahora no.
2. **Nada sale del celular,** y no se guarda nada aparte. La copia de seguridad es la misma.
3. **Si quito un módulo de Inicio, lo suyo se descuelga.** Mis datos se quedan. Si lo agrego otra vez, vuelve.
4. **Cada módulo sirve solo,** aunque los otros no estén.
5. **Si uno falla, los demás siguen.**
6. **El que mire lo de otro, lo dice en la Tienda,** donde cuenta qué guarda. Sobre todo si mira la comida o
   el peso, que son datos de salud ([05](05-privacidad-y-seguridad.md)).

## Los encargos: que un módulo anote en otro (0.11.0)

La cartelera solo deja mirar. Para que al terminar la compra el gasto quede también en Finanzas, Mercado le hace un
**encargo:** «anota este gasto». Es más delicado, porque cambia mis datos. Por eso:

1. **Solo con un toque mío.** Hay una excepción, que pedí yo: al decir en Alimentación cuánto ejercicio voy a hacer, el hábito
   se siembra solo, y se puede deshacer ([39](39-un-solo-plan-de-ejercicio.md)).
2. **Lo anota el que lo recibe.** Mercado no entra a los datos de Finanzas: ella lo escribe a su manera, y queda igual
   que si lo hubiera anotado yo.
3. **Todo o nada.** La compra y el gasto se guardan juntos. Si algo falla, no queda ninguno.
4. **«Deshacer» quita solo eso,** aunque yo haya anotado otras cosas mientras tanto.
5. **Si Finanzas no está agregada,** esa opción no sale.

Hoy hay nueve encargos:

| Encargo | Quién lo pide | Quién lo recibe |
|---|---|---|
| Anotar un gasto | Mercado, [La casa](22-la-casa.md) y [Salud](28-salud.md) | Finanzas |
| Poner algo por comprar, desde la 0.17.0 | [La Cocina](25-la-cocina.md), en Alimentación, y [Salud](28-salud.md) | Mercado: lo suma a lo que ya estaba en la lista |
| Poner cuántos vasos de agua van en un día, desde la 0.21.0 | [Hábitos](19-habitos.md) | Alimentación |
| Poner cuántos días de ejercicio me propongo, desde la 0.32.0 | [Alimentación](39-un-solo-plan-de-ejercicio.md) | Hábitos |
| Marcar que un día hice ejercicio, desde la 0.23.0 | [Hábitos](19-habitos.md) | [Salud](28-salud.md) |
| Cambiar la meta de comida según los días que me muevo, desde la 0.23.0 | [Salud](28-salud.md) | Alimentación |
| Anotar una noche, y cambiar cuánto quiero dormir, desde la 0.35.0 | [Hábitos](42-dormir-es-un-habito.md) | Salud |
| Sembrar o unir el hábito de dormir, desde la 0.35.0 | [Salud](42-dormir-es-un-habito.md) | Hábitos |

## Cómo se usa al programar

| Archivo | Qué tiene |
|---|---|
| `src/modulos/asuntos.ts` | La lista de lo que se puede compartir, y qué trae cada cosa |
| `src/modulos/<módulo>/comparte.ts` | Lo que cuelga ese módulo. Va en su ficha |
| `src/modulos/cartelera.ts` | Cómo se mira |
| `src/modulos/<módulo>/recibe.ts` | Los encargos que recibe ese módulo, y cómo los anota y los quita. Va en su ficha |
| `src/modulos/encargos.ts` | Cómo se encarga algo |
| `src/modulos/gastos.ts` | Lo que sirve para encargar un gasto desde cualquier módulo: con qué se pagó, y guardar los dos o ninguno. El interruptor está en `src/piezas/EnFinanzas.tsx`, y la hoja de cuánto costó, en `src/modulos/HojaCosto.tsx` |

- En una pantalla: `useCartelera('limites')`. Se pone al día sola.
- Mirar una vez: `verCartelera('limites')`.
- Enterarse: `vigilarCartelera('limites', (ahora, antes) => …)`.
- Si responde `null`, ningún módulo agregado lleva eso. Si responde una lista vacía, sí hay uno, pero sin nada
  anotado.
- Cada cosa trae de qué módulo es, un `id` que no cambia y su fecha. Con eso, un módulo que estaba cerrado sabe
  qué es nuevo. El aviso solo dice «mira otra vez».
- Para saber si alguien recibe un encargo: `useHayQuien('gasto')`. Para hacerlo: `encargar(…)`, que guarda lo de los
  dos y devuelve cómo deshacerlo.

## Cómo se probó

**Los encargos,** con Mercado: está en [su nota](18-mercado.md). **La cartelera,** en la 0.10.0:

- **Con un módulo de mentiras,** en una copia aparte. No está en la app. Vio lo que quedaba en
  Finanzas y lo que más se come en Alimentación. Se puso al día después de anotar un gasto, estando cerrado y
  también abierto en otra ventana. Al quitar Finanzas dejó de verlo, y al agregarla volvió. Funcionó sin
  internet y como en GitHub Pages.
- **19 pruebas nuevas:** que avise una sola vez, y solo si eso cambió; al traer una copia, al cambiar de mes, y
  cuando un módulo falla. Con ellas, las 458 de cuentas y guardado pasan.
- **Con diez años de datos inventados** (20.000 movimientos y 36.500 comidas), en un celular simulado cuatro
  veces más lento: ponerse al día toma menos de una décima de segundo.
- **Que nada cambió a la vista:** 24 fotos de la app, de día y de noche, antes y después. Iguales punto por
  punto.
- **La app completa:** las 190 pruebas en celulares simulados pasaron como en GitHub Pages.
- **Pasar de la 0.8.0 a esta, y devolverse:** los datos quedan idénticos y abre sin internet.
- El código de la base pesa 4 kB más: pasa de 318 a 322. Avocado no se tocó.
- **Falta:** verla trabajar en un celular de verdad.

## Qué reviso yo

En [Mercado](18-mercado.md): si le pongo un límite a la categoría «Mercado» en Finanzas, ¿la lista dice cuánto me
queda? Y al terminar una compra, ¿el gasto quedó en Finanzas una sola vez?
