# Instrucciones de cada módulo (0.37.0)

El 1 de enero de 2027 pedí: «Vamos a empezar a crear las instrucciones de cada módulo, por ejemplo alimentación ya lo tiene. Algunos tendrán
incluso información importante, así que empecemos». Vi el boceto, con **Salud** de ejemplo, y dije: «Me parece bien todo esto, vamos a hacer todos
estos cambios». Solo pedí cambiar la última hoja: que [un dedo toque los botones](#el-dedo-de-la-última-hoja).

Después de ver las de Salud dije: «a mí me gustó cómo quedó», y pedí seguir con los otros módulos sin pasar nada a `main`, para que todo quede en una sola versión.

**Están programadas las de los nueve módulos** (las de Casa esperan, porque [se apagó](22-la-casa.md))**, en la rama `claude/dreamy-mendel-hif3f5`.** No están en `main`: falta que diga «pásalo a main». El boceto se
borró y sigue en el historial de Git.

Todo lo de esta nota es propuesta de Claude, menos lo que está entre comillas.

## Qué falta hoy

Antes de descargar un módulo se ve una lista de lo que hace ([34](34-presentacion-de-cada-modulo.md)). Al abrirlo, casi todos salen vacíos y nadie
enseña a usarlos. Alimentación sí lleva de la mano: un paso por pantalla, y al final ya hay algo puesto. Eso es lo que se copia.

## Cómo son

1. **Salen solas la primera vez** que se abre un módulo que no tiene nada anotado. Si ya tengo datos, no me interrumpen.
2. **Un paso por pantalla, cinco a lo más.** Cada paso enseña una sola cosa, y casi siempre se prueba ahí mismo con el dedo.
3. **Si el módulo necesita un dato, lo pide ahí,** y al terminar ya no empieza en blanco.
4. **Lo importante va en su propia pantalla.** «Saltar» brinca todo lo demás, pero esa no. Si no cabe, el botón dice «Seguir leyendo».
   Solo la tienen los módulos que la necesitan.
5. **Se pueden ver otra vez** en Ajustes, Mis módulos. Repetirlas no borra nada.
6. **Un solo molde para todos,** con el color y la letra de cada módulo. Alimentación se queda con la suya.

## Qué diría cada uno

| Módulo | Qué enseña | Qué pide | Lo importante |
|---|---|---|---|
| **Salud** | Escribir como se habla, la luna, y dónde está cada cosa | La meta de la semana y a qué hora me levanto | Cuándo parar y llamar al 123, que no reemplaza al médico, y que los datos están solo en el celular |
| **Finanzas** | Anotar un gasto, y qué dice el marranito | Cuánta plata tengo hoy, y un tope por categoría si quiero (el tope del mes es la suma) | No se conecta con el banco ni pide claves: si no lo anoto, no cuenta |
| **Hábitos** | Sembrar escribiendo, marcar con un toque, y qué pasa si fallo un día | El primer hábito | Ninguno. Que los malos hábitos no los ve otro módulo se dice en su paso |
| **Ánimo** | Mover la cometa, y para qué son el diario, la ruana y el paraguas | Cómo está mi cielo hoy | No reemplaza hablar con alguien, y a dónde llamar si la estoy pasando muy mal. También quién ve mi cielo y cómo taparlo |
| **Mercado** | Escribir varias cosas de una vez, y tocar cada una al echarla a la bolsa | Lo que falta hoy en la casa | Ninguno |
| **Casa** | Tocar lo que hay, y pasar el trapo cuando se hace | Qué hay en mi casa y cuándo se hizo por última vez | Ninguno |
| **Almanaque** | Escribir algo para un día, y arrancar la hoja | Si quiero el aviso | El aviso no tiene hora exacta y puede no llegar: no sirve para remedios ni citas que no se pueden perder |
| **Estantería** | Bajar la cinta hasta donde voy, y qué va en la pila | Qué estoy leyendo o viendo | Ninguno |
| **Alimentación** | Ya las tiene | Ya lo pide | Que no es para guiarse en embarazo ni con un trastorno de la alimentación ([05](05-privacidad-y-seguridad.md)) |

## Las de Salud, paso a paso

1. **Escribe como hablas.** Toco un ejemplo o escribo, y sale cómo queda. Es una prueba: no se guarda.
2. **¿Cuánto te quieres mover?** 60, 100, 150 o 300 minutos por semana. Empieza en la meta que tenga: la primera vez, 150.
3. **Cada noche es una luna.** Digo a qué hora me levanto, y me dice a qué hora dormirme para completar 7 horas.
4. **Antes de empezar.** Lo importante. Esta no se salta.
5. **Dónde está cada cosa.** La barra de abajo, para tocar cada parte y ver para qué es.

La meta y la hora se guardan al terminar, y solo si las cambié.

## Las de los otros módulos

Lo que escriba o escoja ahí queda guardado al terminar. Si salto, no se guarda nada. Lo que es solo una prueba lo dice.

- **Finanzas.** Toco unos gastos de ejemplo y el marranito se desocupa. Después, cuánta plata tengo hoy y cuánto quiero gastar al mes. Lo importante: nunca
  pide claves y no se conecta con el banco.
- **Hábitos.** Siembro el primero escribiéndolo, lo marco y su flor se abre, toco unos días para ver que fallar uno solo no daña la racha, y pruebo cómo se
  ve algo que quiero dejar.
- **Mercado.** Escribo varias cosas de una vez, o las toco, y las echo a la bolsa.
- **Casa.** Toco lo que hay en mi casa, digo cuándo fue la última vez, y paso el trapo.
- **Almanaque.** Escribo algo para un día, arranco una hoja de prueba, y si quiero prendo el aviso. Lo importante: no es una alarma.
- **Estantería.** Qué estoy leyendo o viendo, la cinta hasta donde voy, y la pila que escoge.
- **Ánimo.** Muevo la cometa y queda marcado mi cielo de hoy. Guardo algo en el paraguas. Lo importante: no reemplaza hablar con alguien, quién ve mi cielo, y
  ahí mismo lo puedo tapar en Inicio.
- **Alimentación.** Una sola hoja, antes de las preguntas de Avocado: para quién no es, que no reemplaza a un profesional, y que es para mayores de 18 años.
  Sale antes de dar los datos del cuerpo, aunque ya haya usado las recetas o entre por «Anotar». Avocado sigue igual.

## El dedo de la última hoja

Lo pedí así: «una pequeña animación como un dedo que está tocando cada uno de esos módulos», porque «casi nadie entiende» que «Toca cada una» quiere
decir que se puede tocar ahí mismo.

- Un dedo llega solo, toca **Registros** y la explicación de arriba cambia. Deja unos segundos para leer y sigue con Anotar, Sueño e Info.
- Apenas toco un botón, el dedo se va y no vuelve: ya entendí.
- Si el celular tiene prendido «Reducir movimiento», se queda quieto señalando Registros, y nada cambia solo.
- El texto ahora dice «Toca los botones para ver qué hay en cada parte».

Queda en el molde: todos los módulos lo usan igual.

## Cómo quedó por dentro

- El molde está en `src/piezas/Instrucciones.tsx`, la última hoja en `src/piezas/DondeEsta.tsx` y los estilos en `src/estilos/instrucciones.css`.
  Los pasos de cada módulo, en su `Instrucciones.tsx`: se descargan con él. Cómo ponerle las suyas a otro está en
  [un módulo nuevo](16-un-modulo-nuevo.md).
- Cuáles ya vi queda en Ajustes. Si salgo a la mitad, vuelven a salir. No salen al entrar derecho a anotar ni desde otro módulo.
- El «atrás» del celular devuelve un paso, y en el primero sale del módulo.
- Con el teclado abierto en un celular pequeño se esconde lo demás, para que se vea cómo queda lo que escribo.

## Lo que falta

- **En Ánimo, a qué línea de ayuda se llama.** El 1 de enero de 2027 se volvió a buscar. Las páginas oficiales que hablan de la línea 192, opción 4, son casi todas
  de 2020 y 2021, y la 106 solo la confirma Bogotá ❓. No se escribe ninguna de las dos hasta confirmarla. Mientras tanto dice el 123, que es para emergencias.
- Antes de que la use más gente, que alguien de salud lea lo importante de Salud, de Ánimo y de Alimentación.

## Qué se probó

En celulares simulados, no en uno de verdad: de 320 de ancho en adelante, claro y oscuro, con la letra grande, acostado y con el teclado abierto. También
saltar, devolverse, salir a la mitad, verlas otra vez, y el dedo, con movimiento y sin él.

## Qué reviso yo

1. ¿Con el dedo se entiende que los botones de la última hoja se pueden tocar? ¿Va muy rápido o muy despacio?
2. ¿Cinco pasos están bien, o son muchos?
3. ¿Falta algo importante en algún módulo? Sobre todo en Ánimo y en Alimentación.

Como ya tengo cosas anotadas, no me salen solas: están en Ajustes, Mis módulos, el módulo, «Ver las instrucciones».

## Fuentes

- Cuándo detenerse: [MedlinePlus, ejercicio al aire libre](https://medlineplus.gov/spanish/ency/patientinstructions/000891.htm) y
  [en interiores](https://medlineplus.gov/spanish/ency/patientinstructions/000890.htm) 🔎. Antes de que la use más gente, conviene que lo lea alguien de salud.
- El 123: la CRC lo llama [número único nacional](https://www.crcom.gov.co/sites/default/files/normatividad/2025507436.pdf) 🔎.
- Las líneas de ayuda, sin confirmar para todo el país: [la 192, opción 4](https://coronaviruscolombia.gov.co/Covid19/aislamiento-saludable/lineas-de-atencion.html), de la
  época de la pandemia, y [la 106, de Bogotá](https://bogota.gov.co/mi-ciudad/salud/linea-106-en-bogota-apoyo-psicologico-y-escucha-las-24-horas) ❓.
- Los 150 minutos y las 7 horas: las mismas fuentes de Info ([43](43-salud-en-cuatro.md#fuentes)).

## Los topes de Finanzas, deslizando (en la rama, después de la 0.37.0)

Pedí que, en vez de un solo tope para el mes, se escoja uno por categoría. La primera forma, con una lista y el teclado, no me convenció: pedí «algo más
amigable, o innovador, como deslizar algo». Lo que sigue es propuesta de Claude.

- **Cada categoría es una barra que se llena con el dedo.** El color sale del dibujo y llega hasta donde va el dedo. Si la devuelvo toda, queda sin tope.
- **Siempre da cifras redondas:** de a $10.000 hasta $200.000, y de a más hacia arriba, hasta $5.000.000. El celular vibra un poquito cada $100.000.
- **Para una cifra exacta,** o más grande, toco la barra y la escribo.
- **Un dedo lo enseña solo** en la primera barra, y se va apenas toco algo.
- **Abajo se ve el mes repartido por colores,** con el tope total y cuánto es al día.
- **El tope del mes es la suma, y lo que gaste en una categoría sin tope no cuenta contra él** (lo pedí yo). Se dice aparte: «llevas $ 900.000 en categorías sin tope».
  Si había puesto un tope aparte para todo el mes, ese no se baja y sigue contando todo.
- Salen también las categorías que yo haya creado.
