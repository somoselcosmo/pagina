# Dormir y mi cielo

Una pantalla que junta cuánto dormí con cómo estuvo mi ánimo ese día. **Es un boceto:** no está en la app. Está en
[bocetos/dormir-y-cielo](../bocetos/dormir-y-cielo/), con datos inventados, y se arma con `node bocetos/dormir-y-cielo/armar.mjs`.

## Cómo es

- **Arriba, el cielo de Ánimo** con la cometa. Su hilo baja hasta las horas que dormí.
- **En la mitad, un moño por día,** en la hora que dormí y del color de mi cielo. Corro el dedo por las horas, el hilo me sigue y arriba
  sale el cielo que más se repitió esos días. Al abrir, el hilo se pasea solo de las noches cortas a las largas.
- **Abajo, la respuesta** en una frase, y dos tiras tejidas: los días en que llegué a mi meta y los que no.

## De dónde sale

| Dato | Módulo |
|---|---|
| Cuánto dormí cada noche, y mi meta | Salud, en Dormir ([40](40-el-sueno.md)) |
| Cómo estuvo el cielo | Ánimo ([20](20-animo.md)) |

Llega por [la cartelera](17-la-cartelera.md) y se queda en el celular. Se entra desde Ruana, en Ánimo, y desde Dormir.

## Las reglas

- **La noche va con el día en que me desperté.** Si ese día marqué varias veces, vale el promedio.
- **Las últimas ocho semanas.** Un día sin noche, o sin cielo, no cuenta.
- **Siete días de cada lado,** por lo menos. Con menos dice «Todavía no se sabe» y cuántos faltan.
- **Solo dice que se nota si es raro que salga por azar:** la misma cuenta de la corazonada ([38](38-la-cosecha.md)). Si no, dice «Por ahora
  no se nota diferencia».
- **No dice cuál trae a cuál:** un día duro también quita el sueño.
- **No regaña ni adivina.** Después de una noche corta la app no avisa que el día va a ser malo.
- **Un día claro** es uno despejado o de sol con viento.

## Ánimo se comparte como los demás

Dije que lo de Ánimo no puede ser información oculta, y que la app debe compartir entre todos sus módulos. Por eso aquí no hay permiso ni
interruptor. Lo que Claude propone hacer al programarlo:

- **Almanaque y la cosecha** dejan de pedir permiso para ver el cielo. El interruptor queda, prendido, para quien lo quiera apagar.
- **Lo que escribo en el diario y en un rato malo** sigue sin salir de Ánimo.
- **Antes de que la use otra persona,** la presentación de Ánimo le dice qué comparte.

## Qué falta para programarlo

1. Que diga «dale, prográmalo» ([decisión 67](07-decisiones-abiertas.md)).
2. En la cartelera: que Salud cuelgue cuánto se durmió cada noche.
3. Pasar la cuenta del azar a `src/base/`, para que la usen la cosecha y esta pantalla.
4. Qué se ve si no tengo Salud, o si nunca he anotado una noche: una frase y el botón para empezar.

## Cómo se probó el boceto

En celulares simulados de 320, 360 y 390 puntos de ancho, en claro y en oscuro, con el dedo, con teclado y con el movimiento apagado. No se
ha probado en un celular de verdad.
