# Hábitos que se dejan (propuesta)

**Pedido el 28 de diciembre de 2026.** Es un cambio a [Hábitos](19-habitos.md), no un módulo nuevo. Hoy Hábitos solo sabe **sembrar**
lo bueno. **No está programado.** Lo que sigue es propuesta de Claude, que todavía no se ha visto.

## La idea de la cubeta

Alguien lo explicó así: para tener buenos hábitos hay que **tapar los huecos** de la cubeta, que son los malos hábitos. Si no se tapan,
da igual cuántos buenos se echen: siempre se riega. Hoy Hábitos solo echa agua y no mira los huecos.

Dejar el café es un hábito que se deja. Dejar algo también es un hábito.

## Qué cambiaría

1. **Dos clases de hábito.** Uno **para sembrar** (leer, caminar, tomar agua) y uno **para dejar** (café después de las dos, celular antes de dormir,
   comida rápida). Se escoge al crearlo.
2. **Un hueco es una recaída.** En un hábito para dejar, marcar es anotar «hoy caí». Cada caída queda con su fecha, sin reproche.
3. **Ver los huecos y el agua juntos.** En Hábitos, cada día muestra cuántos buenos cumplí y cuántos huecos hubo. Así se ve de verdad
   si la cubeta se está llenando.
4. **Sin castigo.** Una caída no borra la racha de lo bueno. Como con las flores: se anota y se sigue.
5. **Se puede cerrar un hueco.** Después de un tiempo sin caer, el hábito para dejar se puede marcar como «dejado», y queda en la repisa.

## Qué no hace

- No cuenta las caídas como fallas morales: es un registro.
- No cambia nada de Alimentación ni de Salud. Si el café es un hábito para dejar, solo queda en Hábitos.

## Por decidir (Claude recomienda)

| N.º | Decisión | Recomendación |
|---|---|---|
| 58 | ¿Dos clases, «sembrar» y «dejar»? | Sí, al crear el hábito |
| 59 | ¿Una caída se anota con el mismo gesto de marcar? | Sí, pero con otro color, para que no se confundan |
| 60 | ¿El hábito «dejado» pasa a la repisa? | Sí, con los meses que lo cumplí |
| 61 | ¿Se muestra el balance de cada día? | Sí, como dos números pequeños, sin colores de regaño |

## Qué reviso yo

1. ¿Esas dos clases se entienden, o es más simple tener solo una lista con un interruptor?
2. ¿Ver las caídas me ayuda, o me da ganas de dejarlo?

## Siguiente paso

Cuando lo quiera, se hace el boceto de la pantalla de Hábitos con un hábito para dejar. Nada se programa hasta que digas
«dale, prográmalo», y nada va a `main` hasta que digas «pásalo a main».

## Cómo encaja con lo que ya existe (28 de diciembre, revisado en el código)

Hoy cada hábito guarda `hechos`: cuántas veces lo cumplí cada día. «Cumplido» quiere decir `hechos >= meta`. Eso sirve para sembrar,
pero un hábito para dejar necesita lo contrario. La propuesta, sin tocar el código todavía:

- **Un campo nuevo por hábito:** `tipo`, con `'sembrar'` (lo de siempre, y así quedan los que ya existen) o `'dejar'`.
- **En un hábito para dejar, `hechos` cuenta caídas.** Marcar un día suma una caída; otro toque la quita. «Cumplido» pasa a ser
  «ese día no caí», y así la matera, el mes y la racha siguen funcionando, solo que al revés.
- **La racha se llama «días sin caer».** Una caída no la daña a la larga, igual que ahora: se cuenta desde la última caída.
- **El celular.** Hoy está en las sugerencias como «Menos celular de noche» y se puede sembrar como hábito normal. Pasaría a ser
  de los que se dejan; sus marcas viejas se quedan como están, porque ya dicen lo que se cumplió.
- **Cerrar el hueco.** Ya existe `hasta` para quitar un hábito de la matera. Para un hábito dejado, la idea es la misma: queda en la
  repisa con los meses que no caí.
- **El balance del día** (los buenos cumplidos y los huecos) sale de sumar los dos tipos. No es nuevo: es una línea más en Hábitos.

**Riesgo que anoto:** cambiar el significado de `hechos` según el tipo puede confundir los datos viejos. Por eso el campo `tipo` es
obligatorio para los nuevos, y los hábitos que ya existen quedan como `'sembrar'`.

## Decisiones que faltan (con lo que propongo)

| N.º | Decisión | Recomendación |
|---|---|---|
| 62 | ¿Un hábito para dejar tiene días o metas, como los de sembrar? | No. Todos los días es «no caer», sin plan de días |
| 63 | ¿Una caída tiene hora o solo fecha? | Solo fecha, para no volverlo un registro de culpa |
| 64 | ¿El celular se pasa solo, o lo escribo yo? | Lo escribo yo; la sugerencia solo es un punto de partida |
