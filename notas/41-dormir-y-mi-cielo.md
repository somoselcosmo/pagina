# Dormir y mi cielo (0.34.0)

Una pantalla que junta cuánto dormí con cómo estuvo mi ánimo ese día. Vi el boceto y el 31 de diciembre de 2026 dije «dale, prográmalo y
luego lo pasas todo a main». Está en `src/modulos/animo/` (`DormirYCielo.tsx` y `dormir.ts`). El boceto se borró y sigue en el historial.

## Cómo es

- **Arriba, el cielo de Ánimo** con la cometa. Su hilo baja hasta las horas que dormí.
- **En la mitad, un moño por día,** en la hora que dormí y del color de mi cielo. Corro el dedo por las horas, el hilo me sigue y arriba
  sale el cielo que más se repitió esos días. Al abrir, el hilo se pasea solo de las noches cortas a las largas.
- **Abajo, la respuesta** en una frase, y dos tiras tejidas: los días en que llegué a mi meta y los que no.

**Se entra** desde Ruana, en Ánimo, y desde Dormir, en Salud. «Atrás» vuelve a donde estaba.

## De dónde sale

| Dato | Módulo |
|---|---|
| Cuánto dormí cada noche, y mi meta | Salud, en Dormir ([40](40-el-sueno.md)) |
| Cómo estuvo el cielo | Ánimo ([20](20-animo.md)) |

Llega por [la cartelera](17-la-cartelera.md) y se queda en el celular.

## Las reglas

- **La noche va con el día en que me desperté.** Si ese día marqué varias veces, vale el promedio.
- **Las últimas ocho semanas.** Un día sin noche, o sin cielo, no cuenta.
- **Siete días de cada lado,** por lo menos. Con menos dice «Todavía no se sabe» y cuántos van.
- **Solo dice que se nota si es raro que salga por azar:** la misma cuenta de la corazonada ([38](38-la-cosecha.md)), en
  `src/base/azar.ts`. Si no, dice «Por ahora no se nota diferencia».
- **No dice cuál trae a cuál:** un día duro también quita el sueño.
- **No regaña ni adivina.** Después de una noche corta la app no avisa que el día va a ser malo.
- **Un día claro** es uno despejado o de sol con viento.
- **Si no tengo Salud,** la entrada no sale. Si no hay un día con las dos cosas, dice qué falta y lleva a anotarlo.

## Ánimo se comparte como los demás

Dije que lo de Ánimo no puede ser información oculta, y que la app debe compartir entre todos sus módulos. Desde la 0.34.0:

- **Almanaque y la cosecha** ven el cielo sin pedir permiso. El interruptor queda, prendido: en Almanaque, en «Quién pone su sello», y en Mi
  panal, «Mirar también mi cielo». Si ya lo había apagado, sigue apagado.
- **Lo que escribo en el diario y en un rato malo** sigue sin salir de Ánimo.
- **En Inicio y en el aviso del día** tampoco sale nada de Ánimo: se pueden ver con otra persona al lado.
- «Cómo funciona» de Ánimo, de Salud y de Almanaque dice qué comparte cada uno.

## Cómo se probó

En celulares simulados de 320, 360 y 412 puntos de ancho y acostado, en claro y en oscuro, con letra grande, con el dedo, con teclado y con el
movimiento apagado. No se ha probado en un celular de verdad.

## Qué reviso yo

1. **En Ánimo, Ruana, abajo del todo:** toco «Dormir y mi cielo» y corro el dedo por las horas. ¿El hilo me sigue sin trabarse?
2. **En Salud, Dormir:** está la misma entrada.
3. **En Almanaque,** por detrás de una hoja vieja, ahora sale cómo estuvo mi cielo.
4. **La frase de abajo:** ¿se entiende? Si dice «Todavía no se sabe», faltan días con las dos cosas anotadas.
