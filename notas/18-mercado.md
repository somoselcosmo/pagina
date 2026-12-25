# Mercado: cómo quedaría

**Todavía no está en la app: Claude lo está programando.** El 24 de diciembre dije que el próximo módulo es la lista
de mercado, y que primero lo quería ver. Claude hizo un boceto en una copia aparte, con datos inventados, y me mandó
imágenes, un video y un archivo que se puede tocar. Lo vi y dije «pásalo a main», sin pedir cambios
([decisión 25](07-decisiones-abiertas.md)).

## Qué es

La lista de lo que falta en la casa, y cuánto voy a gastar antes de salir. Es una bolsa con carita que se va llenando
mientras compro.

1. **Agregar.** Escribo como hablo: «2 libras de arroz, leche y huevos». Cada cosa queda en su pasillo, y con su
   precio si ya la había comprado. También sirve pegar una lista de WhatsApp.
2. **Ver cuánto voy a gastar.** Suma los precios que conoce y dice cuántas cosas no tienen.
3. **Comprar.** Toco cada cosa cuando la echo a la bolsa, y veo cuánto llevo.
4. **Terminar.** Digo cuánto pagué, con qué y dónde. Lo que no conseguí se queda en la lista.
5. **La próxima vez** me dice qué se debe estar acabando, por lo que me demoro en volver a comprarlo.

Las compras quedan guardadas. Una vieja se puede poner completa otra vez en la lista, y la lista se puede mandar por
WhatsApp.

## Qué usa de los otros módulos

| Módulo | Qué mira | Qué cambia |
|---|---|---|
| Finanzas | Cuánto queda en el límite de «Mercado». Y qué cuentas tengo, para decir con cuál pagué | **Anota el gasto** al terminar, si dejo prendido «Anotarlo en Finanzas». Se puede deshacer |
| Alimentación | Lo que más comí en las últimas tres semanas, para proponerlo | Nada |

Si no tengo alguno de los dos, esa parte no sale y lo demás sirve igual. Del celular no sale nada, salvo la
lista si yo la mando.

## Lo que propone Claude

| Propuesta | Por qué |
|---|---|
| Los precios son los míos, no de internet | Funciona sin señal, y son los de donde yo compro. **Lo malo:** la primera vez no hay ninguno. Se van llenando a medida que los escribo |
| Al terminar, el gasto queda en Finanzas sin escribirlo otra vez | Es para lo que servía juntar los módulos. Siempre es con mi toque |
| Borrar una compra no borra su gasto | El gasto es de Finanzas. La app lo dice: «El gasto sigue en Finanzas» |
| Las compras no se cuelgan en la [cartelera](17-la-cartelera.md) | Finanzas ya cuelga ese gasto: se contaría dos veces |
| Una sola lista | Con varias hay que escoger en cuál anotar cada vez |

**No lo tiene, y se puede agregar si hace falta:** varias listas, ver cómo cambian los precios, poner los pasillos en
el orden de mi supermercado, y que la pantalla no se apague mientras compro.

## Qué miro yo

1. ¿Me gustan la bolsa y el color?
2. ¿Así es como yo hago mercado? ¿Sobra o falta algún paso?
3. ¿Dejo «Anotarlo en Finanzas» prendido desde el comienzo, o prefiero prenderlo yo cada vez?

## Cómo se revisó el boceto

Solo en celulares simulados, y con datos inventados:

- El recorrido completo, cuadro por cuadro: agregar, comprar, terminar, deshacer y volver a Inicio. Los números
  coinciden: una compra de $51.500 bajó en eso mismo lo que tengo en Finanzas.
- Pantallas de 320 a 412 puntos de ancho, de día y de noche, y con la letra grande.
- El teclado, en cinco campos y cuatro tamaños: nunca tapa el campo ni el botón.
- El primer día, sin precios ni compras; y Mercado solo, sin los otros dos módulos.
- Colores: el texto se lee sobre todos los fondos, según la cuenta de contraste que ya usa la app.

**Falta:** verlo en un celular de verdad, y todas las pruebas de la app, que se hacen al programarlo.

## Dos fallas que encontró en la app de hoy

Son pequeñas. Se arreglan junto con Mercado:

1. **Con las animaciones del celular apagadas,** al abrir el teclado un campo puede quedar medio tapado por el botón
   de abajo.
2. **Un dibujo que sale de la pantalla puede perder su color** mientras se va.

## Para programarlo

El boceto está guardado en [`bocetos/mercado/`](../bocetos/mercado/LEEME.md), sin conectar a la app. Sirve casi todo
lo que se ve. Lo que hay que hacer bien antes de que entre:

- **Que Finanzas reciba el gasto.** En el boceto, Mercado entra directo a los datos de Finanzas, y eso en la app no
  se permite ([17](17-la-cartelera.md)). Finanzas va a ofrecer una sola entrada para anotar un gasto, y Mercado se lo
  pide. O quedan guardados los dos, o ninguno.
- **Que «Deshacer» quite solo lo de esa compra,** aunque yo haya anotado otra cosa mientras tanto.
- **Que la compra sepa si borré su gasto en Finanzas,** para no decir «Anotado» cuando ya no está.
- **Que la lista que mando desde la app se pueda pegar en la de otra persona.** Hoy toma los títulos de los pasillos
  como si fueran cosas por comprar.
- **Pasar a `src/piezas/` lo que Mercado usa de Finanzas:** el teclado de números, los campos y los colores.
  Finanzas tiene que quedar igual, punto por punto.
- **Pruebas:** que entienda lo que se escribe, las cuentas, la copia de seguridad, que abra sin internet, y pasar de
  la 0.8.0 a la nueva y devolverse.
