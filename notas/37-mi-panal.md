# Mi panal

**Programado el 28 de diciembre de 2026, en la versión 0.30.0.** Es el lugar de los logros. Vi el boceto y dije «Dale, prográmalo».

La idea y lo que falta por pensar están en [módulos finales](modulos-finales.md#los-logros-mi-panal).

## Qué se ve

- **En Inicio,** debajo de los módulos, un renglón: «Mi panal, 8 de 17 celdas llenas». Sale cuando ya hay al menos un módulo.
- **Al abrirlo,** un panal de 17 celdas. La que no se ha empezado está a lápiz; la miel va subiendo, y una llena tiene su dibujo a color.
- **Abajo,** la que está más cerca de llenarse. Al tocar otra, dice qué hay que hacer y cuánto lleva.
- **Cuando se llena una,** sale un aviso en Inicio, y al entrar a Mi panal se ve subir la miel.

## Las celdas

| Celda | Cómo se llena |
|---|---|
| Una por módulo, 8 | Usarlo siete días. No tienen que ser seguidos |
| La lista completa | Comprar todo lo de una lista de Mercado, sin que falte nada |
| Meta cumplida | Completar una meta de ahorro en Finanzas |
| Diez platos | Cocinar diez platos del menú. Pueden repetirse |
| Un mes de hábitos | Cumplir al menos un hábito 30 días, no seguidos |
| Hasta la última página | Terminar un libro |
| Todo a salvo | Guardar la primera copia |
| Secreta: ¿Tú también por aquí? | Abrir la app entre las 2 y las 4 de la mañana |
| Secreta: Especialista de la casa | Cocinar siete veces el mismo plato |
| La Colmena completa, en el centro | Tener llenas las de todos los módulos |

Eran 19. Desde la 0.37.0 no salen las dos de Casa, que [está apagada](22-la-casa.md): la de usarla siete días y «Casa al día».

## Las reglas

- **Una celda llena no se vacía nunca,** aunque deje de usar la app, quite el módulo o borre sus datos.
- **Sin rachas.** Nada se pierde por saltarse un día.
- **No premia** bajar de peso, comer menos, estar de buen ánimo ni gastar.
- **Lo que ya estaba anotado cuenta:** quien ya usaba la app no empieza de cero. La primera vez sale un solo aviso.
- **Es privado.** Se guarda en el celular y va en la copia. Al traer una copia se junta: no se pierde una celda.
- **De Ánimo solo mira qué días se anotó algo.** No mira cómo estaba el cielo ni lo escrito.

## Lo que decidió Claude, y puedo cambiar

- Un día de uso es un día en que se abrió el módulo o se anotó algo en él.
- Siete veces el mismo plato para la secreta: en el boceto decía «muchas».
- Lo que se deshace enseguida no cuenta: se espera siete segundos antes de llenar una celda.
- La lista cuenta como completa si se registró una compra y no queda nada en la lista. Si lo que falta se quita a mano, también.
- Los libros de los que solo se sabe el año no cuentan: no se terminaron con la app.

## Por dentro

- `src/panal/celdas.ts`: cuáles son, dónde van y cuánto piden. `cuentas.ts`: cuánto lleva cada una. `vigilar.ts`: se pone al día mientras la app está abierta.
- Cada módulo dice en su ficha, en `panal`, qué días se usó y cuánto lleva de lo suyo. Las cuentas no se meten en los datos de otro.
- **Un módulo nuevo** necesita su `panal` en la ficha y su sitio en `celdas.ts`. Sin eso la app no se arma.

## Cómo se probó

`pruebas/panal.test.ts` (las cuentas, el guardado y la copia) y `pruebas/navegador/panal.mjs` (en un celular simulado). También se mira en
todos los tamaños de pantalla y en oscuro, con las demás.

Desde la 0.31.0, Mi panal tiene también la repisa de los frascos ([38](38-la-cosecha.md)), y guarda siempre lo que se cocinó: antes dejaba de hacerlo
cuando las dos celdas de platos estaban llenas.

Falta usarlo en un celular de verdad.
