# El almanaque: qué toca hoy

**Es un boceto: todavía no está programado.** Falta que yo lo vea y diga «dale».

## Qué es

El taco de hojas de la casa de la abuela. Cada día es una hoja que **se llena sola** con lo que toca en los otros
módulos, y con lo que yo escriba a lápiz. Al final del día la arranco y se la lleva el viento.

## Cómo quedaría

| Parte | Qué hace |
|---|---|
| **La hoja de hoy** | Lo mío va a lápiz, y al hacerlo se tacha. Lo de cada módulo lleva su sello: el pago que toca, lo de La casa, lo que falta en Mercado. También dice la luna, si es festivo y cuántas hojas le quedan al año. Abajo trae algo más: cómo suele irme ese día, o un recuerdo que guardé en el paraguas de Ánimo |
| **Arrancarla** | La jalo hacia abajo: se rasga por los huequitos y sale volando. También hay un botón, y «Deshacer». Lo que no taché pasa a la hoja siguiente y dice «Viene de ayer» |
| **Por detrás** | Queda lo que pasó ese día, contado por los otros módulos: cuánto gasté, qué hábitos cumplí, qué limpié. Se ve pasando las hojas hacia atrás |
| **La semana** | Siete hojas colgadas en el tendedero. La cuerda se baja con la que tiene más cosas, y avisa: «El jueves viene pesado». Desde ahí paso una cosa a un día más liviano |
| **El mes** | Se abre tocando el nombre del mes. La esquina doblada es lo mío y los puntos de color son de los módulos. Cada fin de semana largo lleva un puente dibujado |
| **El cartón** | Un dibujo distinto cada mes, como en los almanaques que regala la tienda del barrio. En el boceto están diciembre y enero |
| **En Inicio** | Un almanaquito con cara, con la fecha de hoy. Dice qué sigue, y si el día viene pesado se tuerce y suda |

## Anotar algo para otro día

Hay tres maneras, y todas llegan a la misma hoja:

1. Toco el lápiz y lo escribo como lo diría: «Odontólogo el jueves a las 3». Él saca el día y la hora, y me muestra qué
   entendió antes de guardar.
2. Paso las hojas con el dedo hasta ese día y escribo ahí.
3. Toco el mes, escojo el día y escribo.

La hoja de hoy queda con la esquina doblada y el número del próximo día en que tengo algo. Un cumpleaños se anota una
sola vez y sale todos los años.

## Con los otros módulos

Es el que más mira a los demás, pero **no les cambia nada**. Si no tengo ninguno, sirve solo.

| Módulo | Qué pondría en la hoja | ¿Ya lo deja ver? |
|---|---|---|
| Finanzas | El pago que toca y lo que gasté | Sí, en [la cartelera](17-la-cartelera.md) |
| Alimentación | El agua y la comida del día | Sí |
| La casa | Lo que toca hacer y lo que ya hice | No: hay que agregarlo |
| Mercado | Cuántas cosas faltan | No: hay que agregarlo |
| Hábitos | Cuántos cumplí | No: hay que agregarlo |
| Ánimo | El clima del día y los recuerdos del paraguas | **No, y le prometí que nadie lo vería** |

**Lo de Ánimo es aparte.** Su nota dice que los otros módulos [no pueden ver lo mío](20-animo.md). Claude propone un
interruptor que empieza **apagado**: si lo prendo, solo El almanaque lo ve, y nada sale del celular.

## Los avisos

- **A una hora exacta, no.** Para eso se necesita un servidor, y la app no tiene.
- **De vez en cuando, tal vez.** El celular puede despertar la app un momento, y ella diría «Hoy toca lavar el tanque».
  Claude lo probó en Chromium y el aviso sale. Falta ver en mi celular cada cuánto pasa y si mi navegador lo deja ❓.
- Lo que tenga que sonar en punto se podría pasar al calendario del celular con un botón ❓.

## Los festivos

Los calcula la app, sin internet 🧮. Las reglas salen de dos leyes:

- **Ley 51 de 1983** ✅, artículos 1 y 2: cuáles son y cuáles pasan al lunes. Claude la leyó en la
  [página de Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4954).
- **Ley 2578 de 2026** 🔎: el festivo nuevo, el 9 de julio, por la Virgen de Chiquinquirá. El
  [Ministerio del Interior](https://www.mininterior.gov.co/noticias/gobierno-sanciona-ley-que-convierte-el-9-de-julio-en-nuevo-festivo-nacional/)
  dijo que en 2026 pasaba al lunes 13. Claude lo vio en el resumen del buscador, porque desde su computador no se abre
  esa página. Una firma de abogados advierte que la ley
  [no lo metió en la lista de los que se corren](https://www.bu.com.co/es/insights/noticias/nuevo-festivo-nacional-dia-de-la-virgen-de-chiquinquira-en-colombia)
  📰: hay que volver a mirarlo antes de julio de 2027.

## Lo que quedaría aquí adentro

**Pendientes** y **Fechas** eran dos ideas de módulo aparte. Las dos caben en la hoja: un pendiente es algo a lápiz, y un
cumpleaños es algo que se repite cada año (propuesta de Claude).

## Al programarlo

- Dibujar los otros diez meses.
- Decir en la Tienda que mira lo de los otros módulos.
- Si paso varios días sin abrirlo, una sola jalada arranca todas las hojas viejas.
- Al tocar lo que trae un sello, se abre ese módulo.
- La luna y la Semana Santa se calculan en el celular 🧮. Se compararon con fechas conocidas y dan bien.

## Para después

- Cosas que duran varios días, como un viaje.
- Mirar cómo fue este mismo día hace un año.

## Cómo se probó el boceto

En celulares simulados de 320, 360 y 412 puntos de ancho, de día y de noche, con datos inventados. Nada se sale de la
pantalla y todos los botones se alcanzan. Con un dedo simulado funcionan jalar, pasar hojas, bajar en una hoja larga sin
arrancarla, tachar, deshacer, anotar y cambiar una cosa de día. Falta verlo en un celular de verdad.

El código está en `bocetos/almanaque/`, sin conectar a la app. Se arma con `node bocetos/almanaque/armar.mjs`. Trae dos
letras de uso libre, Caprasimo y Patrick Hand, con su licencia al lado.
