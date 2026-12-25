# 21 · El nombre Colmena y el logo

Propuesta del 25 de diciembre de 2026. **No está en la app:** falta que yo escoja el logo.

## El nombre
**A favor:** es corto, fácil de recordar y explica la app: cada módulo es una celda.

**El riesgo:** en Colombia ya existe **Colmena Seguros**, con app en la App Store y en Google Play ✅.
Es del sector financiero, y nuestra app tiene Finanzas. También hay otras apps con ese nombre
(Colmena Digital, Colmena Escolar, colmena360) ✅, y colmena.com y colmena.app tienen dueño ✅.

- Mientras solo la uso yo, no cambia nada.
- **Antes de vender** hay que buscar «Colmena» en la SIC ❓ y preguntarle al abogado. Los pasos
  están en [la nota 07](07-decisiones-abiertas.md#nombres-propuestos).
- El nombre se cambia en un solo archivo, `src/nombre.ts`. Cambiarlo después es fácil.

## El logo
| Opción | Lo bueno | Lo que falla |
|---|---|---|
| La mía, verde | Colores cálidos; se entiende casa y colmena | Tiene muchas piezas finas, que se pierden en el tamaño del celular |
| La mía, oscura | Fuerte y de un solo trazo | La casa queda muy pequeña y se ven flechas hacia arriba |
| La mía, más simple (`la-casa.svg`) | La celda misma es la casa: techo, pared y puerta | Parece una app de vivienda |
| **La C** (`la-c.svg`) ⭐ | Cinco celdas forman la C, y el espacio abierto es para el módulo que sigue | No se ve una casa |

Los dibujos están en `bocetos/logo/` y se vuelven a hacer con `node bocetos/logo/dibujar.mjs`.

## Cuando escoja
Cambiar el nombre, el ícono en todos sus tamaños y la muestra. Los colores de la app quedan igual: el azul
oscuro y el amarillo de la app ya combinan con el logo.
