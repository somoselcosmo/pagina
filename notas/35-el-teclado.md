# El teclado, sin saltos (0.27.1)

**Pedido el 28 de diciembre de 2026:** la pantalla se movía de golpe al salir el teclado, en casi toda la app.

## Qué pasaba

| Qué | Dónde |
|---|---|
| Al abrir o cerrar el teclado, todo cambiaba de lugar en un solo cuadro, unos 290 puntos | En toda la app |
| Al cerrarlo, la barra de abajo volvía antes de que el teclado se fuera: dos saltos | En toda la app; se notaba más en el Diario |
| Mientras escribía, la hoja subía y bajaba con cada cosa que salía o se iba | Mercado y Anotar |

El primer arreglo le puso un alto fijo a la hoja de Anotar. El borde dejó de saltar, pero el campo donde se escribe se fue para arriba y
empezó a saltar él. Se quitó.

## Cómo quedó

- **La pantalla se desliza** hasta su nuevo alto, en un cuarto de segundo, y el campo va con ella. También en Alimentación, sin tocar su código.
- **La barra de abajo vuelve cuando el teclado ya se fue.** Si a los 0,6 segundos la pantalla sigue chica, es que hay dos apps a la vez, y
  vuelve igual.
- **Mientras escribo, la hoja no se encoge**, y si crece, crece deslizándose. El campo se queda junto al teclado.
- **Si el celular pide menos movimiento,** se acomoda de una, como antes.

Está en un solo sitio, `src/base/pantalla.ts`: una hoja o una pantalla nueva ya sale así.

## Cómo se probó

`pruebas/navegador/fluidez.mjs` mira cuadro por cuadro siete pantallas donde se escribe, al abrir, al escribir y al cerrar. Si algo vuelve a
saltar, la prueba falla. `teclado.mjs` sigue revisando que nada quede tapado, en Android y en iPhone.

Todo en celulares simulados, y ahí el teclado no tiene su propia animación. **Falta un celular de verdad:** solo ahí se sabe si la app y el
teclado se mueven parejo.

## Qué reviso yo

1. Al tocar un campo, ¿la pantalla y el teclado suben juntos, o uno llega tarde?
2. ¿Va muy lento, o muy rápido?
3. En Anotar y en Mercado, ¿el campo se queda quieto mientras escribo?
