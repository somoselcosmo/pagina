# La cartelera: cómo se cuentan cosas los módulos (0.10.0)

**Está en `main` desde el 24 de diciembre de 2026. No se ve nada nuevo:** es una herramienta de adentro, para
los módulos que vienen. Hoy ninguno la usa todavía.

## Qué es

Pedí una herramienta invisible para que los módulos convivan: que compartan datos y sepan que algo cambió en
otro. Funciona como la cartelera de un colegio:

- Cada módulo **cuelga** lo que les sirve a los demás.
- Los otros lo **miran**, y se **enteran** cuando cambia.
- **Nadie raya lo ajeno:** un módulo no puede cambiar lo que es de otro.

**Un ejemplo,** con un módulo de Mercado que todavía no existe. Mi límite para mercado es $200.000:

1. Anoto en Finanzas que gasté $45.000 en la plaza.
2. Finanzas cuelga: «para mercado quedan $155.000».
3. Mercado lo ve y me lo dice al hacer la lista. No lo escribo dos veces.

Y de Alimentación puede mirar qué como más, para sugerirme qué comprar.

## Qué deja ver cada módulo

| Módulo | Lo que cuelga |
|---|---|
| Finanzas | Los gastos e ingresos. Cómo va este mes el límite de cada categoría. El próximo pago fijo o de deuda |
| Alimentación | Lo que comí, el agua y el peso de cada día |

Lo demás no sale: en qué cuenta está la plata, las metas, los suplementos. Si un módulo nuevo necesita algo
más, se agrega entonces.

## Por qué así

| Opción | Lo bueno | Lo malo |
|---|---|---|
| **A. Mandarse mensajes:** «anotaron un gasto» | Fácil de imaginar | Si el otro módulo está cerrado, el mensaje se pierde y queda con un dato viejo |
| **B. Una cartelera con lo que hay ahora** ✔ | El que estaba cerrado abre, mira y ya está al día | Para saber qué cambió exactamente, hay que comparar con lo de antes |
| **C. Que cada uno abra los datos del otro** | No hay que hacer nada | Un error en un módulo nuevo podría dañar los datos de Finanzas |

## Las reglas

1. **Solo se mira.** Y si un módulo usa el código de otro, la app no se arma. Esa revisión ya existía, pero
   dejaba pasar un caso; ahora no.
2. **Nada sale del celular,** y no se guarda nada aparte. La copia de seguridad es la misma.
3. **Si quito un módulo de Inicio, lo suyo se descuelga.** Mis datos se quedan. Si lo agrego otra vez, vuelve.
4. **Cada módulo sirve solo,** aunque los otros no estén.
5. **Si uno falla, los demás siguen.**
6. **El que mire lo de otro, lo dice en la Tienda,** donde cuenta qué guarda. Sobre todo si mira la comida o
   el peso, que son datos de salud ([05](05-privacidad-y-seguridad.md)).

## Lo que todavía no hace

**Que un módulo anote en otro.** Por ejemplo, que al terminar la compra Mercado anote el gasto en Finanzas. Es
más delicado, porque cambia mis datos. Se hace con el módulo que lo necesite, y siempre con un toque mío. Lo va a
estrenar [Mercado](18-mercado.md).

## Cómo se usa al programar

| Archivo | Qué tiene |
|---|---|
| `src/modulos/asuntos.ts` | La lista de lo que se puede compartir, y qué trae cada cosa |
| `src/modulos/<módulo>/comparte.ts` | Lo que cuelga ese módulo. Va en su ficha |
| `src/modulos/cartelera.ts` | Cómo se mira |

- En una pantalla: `useCartelera('limites')`. Se pone al día sola.
- Mirar una vez: `verCartelera('limites')`.
- Enterarse: `vigilarCartelera('limites', (ahora, antes) => …)`.
- Si responde `null`, ningún módulo agregado lleva eso. Si responde una lista vacía, sí hay uno, pero sin nada
  anotado.
- Cada cosa trae de qué módulo es, un `id` que no cambia y su fecha. Con eso, un módulo que estaba cerrado sabe
  qué es nuevo. El aviso solo dice «mira otra vez».

## Cómo se probó

- **Con un módulo de mentiras,** «Mercado», en una copia aparte. No está en la app. Vio lo que quedaba en
  Finanzas y lo que más se come en Alimentación. Se puso al día después de anotar un gasto, estando cerrado y
  también abierto en otra ventana. Al quitar Finanzas dejó de verlo, y al agregarla volvió. Funcionó sin
  internet y como en GitHub Pages.
- **19 pruebas nuevas:** que avise una sola vez, y solo si eso cambió; al traer una copia, al cambiar de mes, y
  cuando un módulo falla. Con ellas, las 458 de cuentas y guardado pasan.
- **Con diez años de datos inventados** (20.000 movimientos y 36.500 comidas), en un celular simulado cuatro
  veces más lento: ponerse al día toma menos de una décima de segundo.
- **Que nada cambió a la vista:** 24 fotos de la app, de día y de noche, antes y después. Iguales punto por
  punto.
- **La app completa:** las 190 pruebas en celulares simulados pasaron como en GitHub Pages. En la otra vuelta
  falló una de las fotos que comparan con Avocado, por cuatro puntos en el borde de un botón que no se alcanzan a
  ver. Repetida, salió igual las tres veces: fue un redondeo del navegador.
- **Pasar de la 0.8.0 a esta, y devolverse:** los datos quedan idénticos y abre sin internet.
- El código de la base pesa 4 kB más: pasa de 318 a 322. Avocado no se tocó.
- **Falta:** verla trabajar en un celular de verdad. Eso llega con el primer módulo que la use.

## Qué reviso yo

Nada, porque no se ve. La va a usar [Mercado](18-mercado.md), el próximo módulo.
