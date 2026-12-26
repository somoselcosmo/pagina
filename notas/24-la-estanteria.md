# La estantería (0.16.0)

**Está en `main` desde el 26 de diciembre de 2026.** Quedó como el boceto que vi, con los cambios de
[abajo](#qué-cambió-del-boceto). Se agrega desde la Tienda.

## Qué es

Lo que leo, veo y oigo, en su repisa. No solo libros: también películas, series, discos, juegos y otras cosas que me
gustaron, como un museo.

1. **La repisa de arriba** es en lo que voy. Cada cosa se ve de frente, con una cinta que baja hasta donde voy.
2. **La cinta.** Toco el libro y la bajo con el dedo. También hay botones, y puedo escribir la página. Me dice cuánto
   falta y, a mi paso, cuándo lo acabo.
3. **Terminar.** Digo qué tal estuvo y, si quiero, qué me dejó: una frase. El libro cae en su repisa, en su año.
4. **Las otras repisas** son lo que ya acabé, por año. Un libro gordo tiene el lomo gordo, y una serie son varias cajas:
   una por temporada. Lo que más me encantó queda de frente.
5. **La pila** es lo que sigue, uno encima del otro en un butaco. Si no me decido, digo cuánto tiempo tengo y toco
   «Escoge por mí».
6. **Prestar.** Queda el hueco con el nombre de quien lo tiene. Se lo recuerdo por WhatsApp con un toque.
7. **Lo ajeno.** Si me prestaron algo, me avisa cuándo se devuelve y cuántas páginas al día tocan para alcanzar.
8. **La caja de abajo** guarda lo que dejé a la mitad, con su cinta. Aquí nadie regaña por no acabar.
9. **En Inicio.** Un librito con cara. Su contorno es hasta dónde va la cinta.

Las tapas **las dibuja la app** con el título, un color y un dibujo. Si no me gusta la que salió, toco «Otra tapa». No
son las portadas de verdad: esas tienen dueño, y habría que pedirlas por internet.

## Con los otros módulos

- **[El almanaque](23-el-almanaque.md)** muestra «Devolver «La vorágine»» el día que toca y, por detrás de la hoja, lo que
  terminé. Si no quiero, le quito el sello allá.
- **No dice los nombres de la gente:** a quién le presté algo solo se ve aquí.
- De los otros no mira nada, y sin ellos sirve igual.

## Qué cambió del boceto

| Qué | Por qué |
|---|---|
| Los lomos son más anchos | En el boceto los delgados no se alcanzaban a tocar bien con el dedo |
| Los títulos largos se parten en renglones y se achican, para que quepan | En el boceto se cortaban |
| Se puede buscar, y ver solo los libros o solo las series | Para cuando haya muchos |
| La página se puede escribir | En un libro de 700 páginas, con el dedo no se atina a la exacta |
| Un lápiz para corregir o quitar cualquier cosa | En el boceto no se podía |
| De lo que acabé hace tiempo basta con decir el año, o «No me acuerdo» | Para poder poner los libros de siempre |
| Si cierro sin guardar, sale «Deshacer» | Para no perder lo escrito |
| Vacía, está dibujada a lápiz | Como los otros módulos |

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| Lo único obligatorio es cómo se llama | Lo demás se puede poner después |
| Si no digo cuántas páginas tiene, pone 200, y dice que es más o menos | Sin un largo, la cinta no sabe hasta dónde bajar |
| «A tu paso» sale de lo que he avanzado desde que empecé. No sale si apenas voy empezando | Con poco no se sabe |
| En la pila cuenta 30 páginas por hora 🧮 | Es un ritmo tranquilo. Sirve para saber si algo cabe en un rato, no para medirme |
| Leer algo otra vez no borra la primera: dice cuántas veces van | Es parte de su historia |
| No hay estrellas ni metas de libros por año | Es para acordarme, no para cumplir |

## Lo que no hace

- No busca los datos del libro en internet: los escribo yo.
- No trae portadas de verdad ni fotos.
- No abre los libros ni pone la música: solo se acuerda de ellos.

## Para después

- Que marcar «Leer» en [Hábitos](19-habitos.md) me pregunte en qué página voy.
- Subir una foto para la tapa de «Otra cosa», como un viaje.
- Frases que me gustaron, con su página.

## Qué cambió en lo demás

- **La Tienda** tiene un módulo más, e **Inicio** vacío muestra los ocho dibujos, de a cuatro por renglón. Ahí se
  quedan: los módulos que vengan después no agregan más.
- **Al salir de un módulo, Inicio sigue donde estaba.** Antes volvía arriba, y tocaba buscar otra vez el módulo. Lo noté yo,
  probándola. Lo mismo al volver a los Ajustes después de «Traer datos».
- **Las dos letras de El almanaque** ahora vienen en la base, porque La estantería también las usa. La primera descarga de
  la app pesa unos 44 KB más, y la de El almanaque lo mismo de menos.
- **El almanaque** tiene un sello nuevo. Por fuera, los otros módulos se ven y funcionan igual.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa en celulares simulados:** 399 pruebas. Pasan todas menos una, de Ánimo, que también falla en la 0.15.0:
  a esa prueba se le enreda el reloj simulado. Claude lo miró en vivo, y el cielo sí se queda quieto a los 20 segundos.
- **Las cuentas, el guardado y los colores:** 1.392 pruebas; 52 son solo de La estantería. En este computador falla una, que
  ya fallaba antes, porque Windows escribe distinto las carpetas.
- **Las pantallas:** todas las de La estantería, en celulares de 320, 360 y 412 puntos y con el celular acostado; con
  letra grande, con títulos larguísimos y vacía. Nada se corta, se sale ni queda muy chiquito para el dedo.
- **Usarla:** bajar la cinta con el dedo, terminar, prestar y que vuelva, dejar y retomar, escoger de la pila, poner,
  corregir, quitar y deshacer. Y que en El almanaque salga lo que hay que devolver.
- **El teclado** no tapa ningún campo ni botón. **Sin internet** abre completa. Y al traer lo de otro celular no se pierde
  ni se repite nada.
- **De noche** se miró en fotos, y los colores pasan las cuentas de contraste.
- **Con las animaciones apagadas** nada se mueve, y con ellas prendidas nada se queda moviéndose.
- **Volver a Inicio:** saliendo de Alimentación, de La casa y de La estantería, sigue donde estaba.

Playwright quedó instalado en mi computador, así que `npm run test:celular` ya se puede correr ahí.

No corrieron las pruebas que comparan Alimentación con Avocado, y Finanzas con Mis Finanzas: necesitan esos
repositorios, y en este computador no están. A ninguna de las dos se le cambió nada por dentro.

**Falta:** usarla en un celular de verdad, y en iPhone.

## Qué reviso yo

1. ¿La cinta se deja agarrar bien con el dedo, o se me va?
2. ¿Me gustan las tapas? ¿Falta algún dibujo?
3. ¿Los títulos de los lomos se leen, o quedan muy pequeños?
4. «A tu paso, lo acabas…»: ¿acierta después de unos días?
5. ¿«Escoge por mí» sirve, o es solo un juego?
