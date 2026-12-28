# Inicio: lo de hoy y el panal (0.24.0)

**Está en `main` desde el 27 de diciembre de 2026.** Quedó como el boceto que vi, con los cambios de
[abajo](#qué-cambió-del-boceto).

**Por qué se cambió:** con nueve módulos, Inicio era una fila larga de tarjetas y tocaba bajar mucho para llegar a las últimas.
Ahora cabe en una pantalla de celular.

## Qué hace

1. **Lo de hoy,** arriba. Lo que falta hoy, de todos los módulos, con un botón para resolverlo ahí mismo.
   - Se ven dos o tres cosas. Las demás salen con «Ver las otras».
   - Lo que se marca se puede deshacer.
   - Debajo van los hábitos: toco uno y su flor vuela a la matera. Se ven hasta cinco. Si son más, el que marco se queda un momento y
     le da su puesto a uno que falta, sin mover los demás. El «+2» del final cuenta solo los que faltan (0.24.1).
   - Si ya está todo, dice «No falta nada por hoy».
2. **El panal.** Una celda por módulo, con su dibujo, su nombre y un solo dato. Se toca y se abre.
3. **El orden lo pongo yo.** Dejo el dedo quieto en una celda y la arrastro. También está «Cambiar el orden», y ahí basta con tocar
   una y después el puesto. «Atrás» o «Listo» terminan.
4. **Anotar,** la moneda del centro de la barra. Pregunta qué voy a anotar y me lleva derecho. Si solo tengo un módulo, no pregunta.
5. **Desde la 0.28.0 no hay Tienda:** los módulos que faltan salen en el panal, a lápiz ([34](34-presentacion-de-cada-modulo.md)). Antes,
   la Tienda se iba de la barra cuando ya tengo todos los módulos. Queda en Ajustes, en «Mis módulos». Si quito uno, o si sale uno
   nuevo, vuelve.

## Qué dice cada módulo

| Módulo | En su celda | En «Lo de hoy» |
|---|---|---|
| Finanzas | Cuánto tengo | Los pagos de hoy o atrasados («Anotar»), y si me pasé de un límite, ese día y el siguiente |
| Alimentación | Las calorías de hoy | Lo que toca cocinar, lo que está al fuego y lo que se deja listo para mañana |
| Mercado | Cuántas cosas faltan | «Hacer mercado», el día en que suelo ir |
| Hábitos | Cuántos llevo | Las flores para marcar |
| Ánimo | Mi cielo de hoy, o la cortina | Nada: cómo me siento no es una tarea |
| La casa | Cuántas cosas ya tocan | Lo que ya toca. «Listo» lo deja hecho hoy |
| El almanaque | Cuántas cosas hay para hoy | Lo que escribí a lápiz, con su hora |
| La estantería | Cuánto llevo del libro o la serie | Lo que hay que devolver hoy o mañana |
| Salud | Los minutos de la semana | Las citas de hoy y de mañana, sin decir con quién; medirme otra vez; si la meta de comida ya no cuadra |

**El orden de «Lo de hoy»:** lo que está pasando ahora, lo que tiene hora, lo demás y, de último, lo de mañana. De lo demás sale uno
de cada módulo antes que el segundo de ninguno, para que muchas tareas de la casa no tapen un pago.

## Qué cambió del boceto

| Ahora | Por qué |
|---|---|
| La cortina de Ánimo se cierra adentro, en «Tapar mi cielo en Inicio» | La celda es pequeña, y el cordón se tocaba sin querer |
| Si Alimentación no tiene mis datos, pregunta si voy a las recetas o a lo que como | Antes eran dos botones en su tarjeta |
| En un celular angosto, o con la letra grande, las celdas van de a tres y de a dos | Para que los nombres quepan sin cortarse |
| La cuota de una deuda abre su hoja en vez de anotarse sola | No siempre se paga la cuota completa |
| Al ordenar, las celdas tiemblan un momento y se quedan quietas | Para no gastar batería |

**Lo que ya no se ve en Inicio,** y sigue adentro de su módulo: los nombres de lo que falta en Mercado, lo que sigue en El almanaque
otro día, el agua escrita con palabras y lo que me queda de calorías.

## Cómo está hecho

- **La pantalla:** `src/pantallas/inicio/`. Lo que se calcula está en `hoy.ts` (el orden de lo de hoy) y `celdas.ts` (dónde va cada
  celda).
- **Cada módulo dice lo suyo** en su paquete: `Celda`, `paraHoy`, `Marcas` y `puertas`. Está explicado en `src/modulos/ficha.ts`.
  Si uno falla, los demás salen igual.
- **Los sellos** de «Lo de hoy» son los mismos de El almanaque: `src/modulos/Sello.tsx` y `sellos.css`.
- **El orden** se guarda con los ajustes, y va en la copia de seguridad.

## Cómo se probó

- **En celulares simulados:** las 526 pruebas de pantalla pasan. Quince son nuevas, solo de Inicio: resolver y deshacer, marcar un
  hábito, arrastrar las celdas, ordenarlas con toques o con el teclado, bajar la pantalla sin agarrar una, anotar, y que la Tienda
  salga de la barra y vuelva.
- **Todas las pantallas** en varios tamaños, de día y de noche, con la letra grande y con datos exagerados. Así salió que en un celular
  angosto se partían las palabras largas en «Lo de hoy»: corregido.
- **Las cuentas:** 1.839 de 1.840. La que falta solo falla en Windows, por cómo escribe las carpetas, y no es de este cambio.
- **Tres pruebas fallaron la primera vez.** Dos dependían de qué tan ocupado estuviera el computador, el reloj de la Cocina y el pulso
  de Salud, y se corrigieron. La otra, borrar en El almanaque, no se volvió a repetir. En la app no hubo que cambiar nada por ellas.

**Falta mirarlo en un celular de verdad,** sobre todo arrastrar las celdas.

## Qué reviso yo

1. Al arrastrar una celda, ¿se siente bien? ¿La agarro sin querer cuando voy bajando la pantalla?
2. ¿Lo que sale en «Lo de hoy» es lo que de verdad necesito ver? ¿Sobra algo?
3. ¿El dato de cada celda es el que más miro?
4. ¿Me hace falta algo que antes se veía en las tarjetas?
