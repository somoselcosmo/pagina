# Mercado (0.11.0)

**Está en `main` desde el 25 de diciembre de 2026.** Se agrega desde la Tienda. Es el primer módulo que nace en esta
app: no viene de ninguna de las viejas.

Quedó como el boceto que vi el 24 de diciembre ([decisión 25](07-decisiones-abiertas.md)).

## Qué es

La lista de lo que falta en la casa, y cuánto voy a gastar antes de salir. Es una bolsa con carita que se va llenando
mientras compro.

1. **Agregar.** Escribo como hablo: «2 libras de arroz, leche y huevos». Cada cosa queda en su pasillo, y con su
   precio si ya la había comprado. También sirve pegar una lista de WhatsApp.
2. **Ver cuánto voy a gastar.** Suma los precios que conoce y dice cuántas cosas no tienen.
3. **Comprar.** Toco cada cosa cuando la echo a la bolsa, y veo cuánto llevo.
4. **Terminar.** Digo cuánto pagué, con qué y dónde. Lo que no conseguí se queda en la lista.
5. **La próxima vez** me dice qué se debe estar acabando, por lo que me demoro en volver a comprarlo.

Las compras quedan guardadas. Una vieja se puede poner completa otra vez en la lista. La lista se puede mandar por
WhatsApp, y quien tenga esta app la pega y le queda igual.

Si dejo oprimido el ícono de la app, sale **Agregar al mercado**.

## Qué usa de los otros módulos

| Módulo | Qué mira | Qué cambia |
|---|---|---|
| Finanzas | Cuánto queda en el límite de «Mercado». Y qué cuentas tengo, para decir con cuál pagué | **Anota el gasto** al terminar, si dejo prendido «Anotarlo en Finanzas». Se puede deshacer |
| Alimentación | Lo que más comí en las últimas tres semanas, para proponerlo | Nada. Desde la 0.17.0, [la Cocina](25-la-cocina.md) le pasa a esta lista lo que falta para el menú, si yo lo toco |

Si no tengo alguno de los dos, esa parte no sale y lo demás sirve igual. Del celular no sale nada, salvo la
lista si yo la mando.

**Para ver cuánto me queda para mercado,** en Finanzas le pongo un límite a la categoría «Mercado».

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| Los precios son los míos, no de internet | Funciona sin señal, y son los de donde yo compro. **Lo malo:** la primera vez no hay ninguno. Se van llenando a medida que los escribo |
| Al terminar, el gasto queda en Finanzas sin escribirlo otra vez | Es para lo que servía juntar los módulos. Siempre es con mi toque |
| La compra y su gasto se guardan de una vez | O quedan los dos, o ninguno. «Deshacer» quita los dos, y nada más |
| Borrar después una compra no borra su gasto | El gasto es de Finanzas. La app lo dice: «El gasto sigue en Finanzas» |
| Lo que costó la compra no se cuelga en la [cartelera](17-la-cartelera.md) | Finanzas ya cuelga ese gasto: se contaría dos veces. Desde la 0.15.0 sí cuelga cuántas cosas faltan y qué día compré, para [El almanaque](23-el-almanaque.md) |
| Una sola lista | Con varias hay que escoger en cuál anotar cada vez |

**No lo tiene, y se puede agregar si hace falta:** varias listas, ver cómo cambian los precios, poner los pasillos en
el orden de mi supermercado, y que la pantalla no se apague mientras compro.

## Qué cambió en lo demás

- **Finanzas se ve igual.** Por dentro, lo que Mercado también usa pasó a la base: el teclado de números, los campos y
  las cuentas.
- **Dos fallas pequeñas, arregladas:** con las animaciones del celular apagadas, el teclado podía dejar un campo medio
  tapado; y un dibujo podía perder el color mientras salía de la pantalla.
- **Con letra muy grande en un celular pequeño,** Finanzas partía la palabra «Entretenimiento». Ya cabe.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa:** 231 pruebas en celulares simulados, dos veces: como una página normal y como en GitHub Pages. Y
  655 de cuentas y guardado, 128 de ellas de Mercado. Pasan todas.
- **Las pantallas de Mercado,** de 320 a 412 puntos de ancho y con el celular acostado, de día y de noche, con la letra
  grande, y con nombres y precios exagerados. El teclado no tapa ningún campo ni botón.
- **Todo el recorrido:** el primer día sin nada, agregar, comprar, terminar, deshacer, repetir y borrar una compra. Con
  los otros dos módulos y sin ellos. Y sin internet, como puede pasar en la tienda.
- **Que se vea como el boceto:** 19 pantallas, de día y de noche, comparadas punto por punto. Solo cambian tres
  cosas: un ícono, el resumen de «En la bolsa», que ya no sale cortado, y el campo donde escribo, que crece para que
  lo vea completo.
- **Que Finanzas siga igual:** más de 800 fotos, antes y después. En ellas no cambió nada.
- **Pasar de la 0.10.0 a esta, y devolverse:** los datos quedan idénticos. Si hubiera que volver a la anterior, la lista
  de Mercado tampoco se pierde.

**Falta:** usarlo en un celular de verdad, haciendo mercado de verdad.

## Qué reviso yo

1. ¿Me gustan la bolsa y el color?
2. ¿Así es como yo hago mercado? ¿Sobra o falta algún paso?
3. ¿Dejo «Anotarlo en Finanzas» prendido desde el comienzo, o prefiero prenderlo yo cada vez?
4. En la tienda, con una mano: ¿se alcanza todo?, ¿se lee con la luz de allá?
5. Si escribo algo y queda en un pasillo que no es, ¿qué era? Se puede cambiar tocándolo, y con eso Claude arregla la
   lista.
