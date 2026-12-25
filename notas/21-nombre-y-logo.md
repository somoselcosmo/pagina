# El nombre Colmena y el logo (0.13.1)

**Decidido el 25 de diciembre de 2026:** la app se llama **Colmena** y el logo es **la C**.
Está en la rama. Falta que yo diga «pásalo a main».

## El nombre
Es corto, fácil de recordar y explica la app: cada módulo es una celda.

**El riesgo:** en Colombia ya existe **Colmena Seguros**, con app en la App Store y en Google Play ✅.
Es del sector financiero, y nuestra app tiene Finanzas. También hay otras apps con ese nombre
(Colmena Digital, Colmena Escolar, colmena360) ✅, y colmena.com y colmena.app tienen dueño ✅.

- Mientras solo la uso yo, no cambia nada.
- **Antes de vender** hay que buscar «Colmena» en la SIC ❓ y preguntarle al abogado. Los pasos
  están en [la nota 07](07-decisiones-abiertas.md#nombres-propuestos).
- El nombre se cambia en un solo archivo, `src/nombre.ts`.

## El logo
Cinco celdas forman la C, y el espacio abierto es para el módulo que sigue. Usa tonos parecidos a los del
logo oscuro que mandé, sobre el azul oscuro de la app.

También estaban mis dos ideas, una casa dentro de una celda en verde y en oscuro, y una casa más simple que
dibujó Claude. En pequeño, las mías perdían los detalles, y las tres parecían de una app de vivienda.

Se dibuja con `npm run logo` (`logo/armar.mjs`), que saca todos los tamaños del ícono. Hay uno sin
fondo, para ponerlo junto al nombre: `logo/la-c-sin-fondo.svg`.

## Qué cambió en la app
- El nombre en la pestaña, debajo del ícono y al final de Ajustes, que ya no dice «El nombre es provisional».
- El ícono, en todos sus tamaños. Los colores y las pantallas quedan igual.

## Qué reviso yo en mi celular
El nombre y el ícono de una app ya instalada los guarda el celular, y pueden demorarse en cambiar o no
cambiar solos. Si siguen los viejos, primero hago una copia en Ajustes y después la instalo otra vez.
**Sin copia no la borro:** en iPhone, al borrarla se va lo anotado.
