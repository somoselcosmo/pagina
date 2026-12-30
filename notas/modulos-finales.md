# Módulos finales

Ideas que me gustan y que van **de últimas**, cuando ya haya muchos módulos
([el orden](02-modulos.md#el-orden-primero-muchos-módulos)). Se guardan aquí para que no se olviden.

También están aquí las [mejoras a lo que ya existe](#mejoras-a-lo-que-ya-existe) que quedaron para más adelante, y los [Easter eggs](#easter-eggs-sorpresas-escondidas).

**Nada de esto está programado.** Cuando le toque a una, primero veo un boceto y digo «dale».

## El pueblito

**Me gustó el 25 de diciembre de 2026.** No escribo nada: es un pueblo que crece solo con lo que hago en los otros
módulos. Ahorro y abre el banco. Cumplo mis hábitos y salen árboles. Hago mercado y se llena la plaza.

### Por qué va al final

- **Vive de los demás módulos.** Solo, sería un potrero vacío. Entre más módulos haya, más tiene el pueblo.
- **Luce más con unos meses anotados.**
- **Es el dibujo más grande de toda la app.**

### Cómo podría ser

Son propuestas de Claude: no he decidido ninguna.

| Módulo | Lo que hago | Lo que pasa en el pueblo |
|---|---|---|
| Finanzas | Ahorro para una meta | El banco va subiendo de pisos. Al completarla, se estrena |
| Alimentación | Anoto el agua y las comidas del día | Corre la fuente, y la huerta da cosecha |
| Mercado | Hago una compra | La plaza se llena de puestos |
| Hábitos | Cumplo lo del día | Sale un árbol. Con una racha larga, un parque |
| Los que vengan | Agrego uno nuevo | Llega un vecino y abre su local |

- **No castiga.** Si dejo de anotar unos días, el pueblo duerme. Nada se cae.
- **Va con la hora y la fecha de verdad.** De noche prende las luces, y en diciembre, el alumbrado.
- **Cada edificio es una puerta:** lo toco y abre su módulo.
- **Una postal por mes,** para ver cómo ha crecido.

### Qué haría falta

- **Que los módulos cuelguen más cosas en la [cartelera](17-la-cartelera.md).** Hoy faltan las metas de Finanzas, las
  compras de Mercado y lo que cumplo en Hábitos. Basta con saber cuánto va, sin decir cuánta plata hay.
- **Decir en la Tienda que mira lo de todos.** La comida y el peso son datos de salud: el peso no lo necesita, y de la
  comida le basta con saber si anoté algo ese día.
- **Una excepción:** la regla es que cada módulo sirva solo, y este no puede. La Tienda tendría que decirlo.
- **Que no se ponga lento** con años de datos y un dibujo tan grande.

### Por decidir, cuando le toque

1. ¿Es un módulo más, o se vuelve la pantalla de Inicio?
2. ¿Es un solo pueblo para siempre, o uno cada año?

## Mejoras a lo que ya existe

**Las anoté el 26 de diciembre de 2026,** para hacerlas más adelante, en otro chat. No son módulos nuevos y no tienen que
esperar al pueblito. Las propuso Claude al terminar la 0.19.0; conviene usar la app unos días antes, para ver cuál hace más falta.

### 1. Que «Lléname la semana» prefiera lo que ya hay en la casa

**Ya está programado,** en la versión 0.28.1 ([25](25-la-cocina.md#lléname-la-semana-con-lo-que-hay-0281)). Lo que sigue es como estaba pensado.

- **Hoy:** escoge al azar, y pone primero lo que hace más días no comemos. No mira qué hay en la casa.
- **La idea:** entre lo que se puede poner, primero los platos a los que les falta menos. Sin repetir, y sin dos parecidos
  seguidos, como ahora.
- **Para programarlo:** `llenarSemana`, en `src/modulos/alimentacion/cocina/cambios.ts`. Qué le falta a cada receta ya lo dice
  `leFalta`, en `compras.ts`, y desde la 0.19.0 cuenta también lo que se compró en Mercado ([25](25-la-cocina.md)).

### 2. Más recetas

**Las dos primeras tandas, de 10 cada una, ya están programadas** en la versión 0.29.0. Ya aprobé las dos, pero la primera se volvió a escribir y falta mirarla otra vez ([36](36-recetas-por-tandas.md)).

- **Hoy:** la Cocina trae 12, y el menú no usa los desayunos. Por eso los platos se repiten rápido.
- **La idea:** hay 152 platos con sus ingredientes en [`alimentos/recetas.txt`](../alimentos/recetas.txt), pero les faltan los
  pasos. Claude los escribiría por tandas.
- **Me toca a mí:** revisar que cada una sea como la hacemos en la casa.

### 3. Acomodar Inicio

**Ya está programado,** en la versión 0.24.0: lo de hoy arriba y los módulos en un panal ([29](29-inicio.md)).

### 4. La barra de abajo: esconder la Tienda y sumar otro botón

**Desde la 0.28.0 la Tienda ya no existe** ([34](34-presentacion-de-cada-modulo.md)).

**Ya está programado,** en la versión 0.24.0, con el botón Anotar ([29](29-inicio.md)). Lo demás de aquí es como lo pensé el 26 de
diciembre de 2026.

- **Hoy:** abajo están Inicio, Tienda y Ajustes, siempre los tres.
- **La idea:** cuando ya agregué todos los módulos, la Tienda sobra ahí y se quita. Y sumar otro botón, para que la barra no se sienta
  vacía.
- **Al quitar la Tienda hay que tener en cuenta:** ahí también se ve qué trae y qué guarda cada módulo, y se quitan. Eso pasaría a
  Ajustes, en «Mis módulos». Si sale un módulo nuevo, o si quito uno, la Tienda vuelve a la barra.
- **Qué botón poner,** según Claude. Quedó el primero:
  - **Anotar** (el que recomienda): un «+» en el centro. Lo toco desde cualquier pantalla de las de afuera y escojo qué anotar: un
    gasto, una comida, algo para Mercado. Es lo que más se hace en el día, y ayuda con lo largo que está Inicio.
  - **Buscar:** encontrar un gasto, una receta o un libro sin saber en qué módulo está.
  - **Hoy:** qué toca hoy. Se parece mucho a El almanaque y necesita que esté agregado.
- Se pensó junto con la 3, porque las dos cambian cómo se llega a cada módulo.

## Los logros: «Mi panal»

**Programado el 28 de diciembre de 2026, en la versión 0.30.0** ([37](37-mi-panal.md)). Vi el boceto y dije «Dale, prográmalo». Lo que trae:

- **Un panal de 19 celdas:** los 9 módulos, 7 cosas que hago, 2 secretas y, en el centro, «La Colmena completa».
- **La miel sube de a poco.** La celda de un módulo se llena al usarlo siete días, aunque no sean seguidos.
- **Las siete cosas:** la lista completa, una meta de ahorro cumplida, diez platos, un mes de hábitos, un libro terminado, diez cosas de
  la casa y la primera copia guardada.
- **Se entra desde Inicio,** en un renglón debajo de los módulos.

Lo que sigue es como lo pensé el 26 de diciembre.

**Se me ocurrió el 26 de diciembre de 2026:** que la app dé una medalla o un logro, por ejemplo cuando ya tengo todos los módulos.
Claude propuso el panal y me gustó: el lugar de los
logros se llama **«Mi panal»**. La colmena es la casa entera, la app; el panal son las celdas que uno va llenando. Los detalles que
siguen son propuestas de Claude, y se deciden con el boceto.

- **En vez de medallas, celdas.** La app se llama Colmena y su logo es una C hecha de celdas: cada logro es una celda de mi panal, que
  se llena de miel. El panal se va armando con lo que hago.
- **Tres clases:**

| Clase | Ejemplo | Cómo se ve antes de ganarla |
|---|---|---|
| **De los módulos** | Agrego uno y sale su celda. Cuando lo uso unos días, se llena. Con todos, «Colmena completa» | La celda vacía, con su dibujo a lápiz |
| **De lo que hago** | La primera compra, el primer libro terminado, una meta de ahorro cumplida, un mes de hábitos | La celda vacía, y qué hay que hacer |
| **Secretas** | Los [Easter eggs](#easter-eggs-sorpresas-escondidas): el de madrugada, la mojarra secreta | Un «?». No se dice qué es |

- **Por qué premiar también el uso:** agregar todos los módulos son ocho toques. Si solo con eso se gana todo, se acaba el primer día.
- **Las reglas:** no se pierden, no castigan si dejo de usar la app y nadie más las ve. Nada de premiar el peso, comer menos, estar de buen
  ánimo ni gastar.
- **Si sale un módulo nuevo,** «Colmena completa» se queda ganada, y aparece otra celda vacía.
- **Dónde se ve:** por decidir. Puede ser en Ajustes, o el botón que ocupe el puesto de la Tienda cuando ya no haga falta
  ([la barra de abajo](#4-la-barra-de-abajo-esconder-la-tienda-y-sumar-otro-botón)).
- **Con el pueblito:** se parecen, porque los dos crecen con lo que hago. Hay que decidir si van los dos, o si el panal es el comienzo.
- **Para hacerlo:** varias celdas salen de lo que ya está guardado. Las que cuentan veces, como la mojarra, necesitan empezar a contar
  antes. Lo que cada módulo cuente va por la [cartelera](17-la-cartelera.md).
- **Para empezar:** solo las de los módulos y unas pocas de lo que hago. Primero veo un boceto.

## Easter eggs: sorpresas escondidas

**Empecé a pensarlos el 26 de diciembre de 2026.** Quiero que la app se acerque más a quien la usa, con jueguitos y sorpresas
que uno se encuentra sin buscarlas. La lista sigue abierta.

### 1. El que tiene el celular en automático

- **La idea:** la app viene en modo automático, claro u oscuro según el celular. Si la persona también tiene su celular en
  automático, y no siempre en claro o siempre en oscuro, se encuentra la sorpresa: «Eres del tanto por ciento de personas que lo
  tienen en automático».
- **Lo que se puede:** la app no puede leer ese ajuste. Solo sabe si el celular está en claro o en oscuro en ese momento. Pero lo
  puede deducir: si varios días lo ve claro de día y oscuro de noche, casi seguro está en automático. Por eso no saldría el
  primer día, sino después de unos días de uso. Quien lo cambie a mano todos los días también la vería.
- **El porcentaje:** la app no lo puede calcular, porque los datos de cada persona se quedan en su celular. Hay que buscar una cifra
  publicada y decir de dónde sale, o decirlo sin número: «Eres de los que dejan que el sol decida».
- **Solo si la app también está en automático.** Si la persona escogió claro u oscuro en los Ajustes, no sale.

### 2. El mensaje de madrugada

**Lo propuso Claude y me gustó.**

- **La idea:** si abro Colmena entre las 2 y las 4 de la mañana, me dice algo como «¿Tú también por aquí? Ve a dormir».
- **Para hacerlo:** basta con la hora del celular. Que salga una sola vez en la noche, y no cada vez que abro la app.

### 3. Mi cumpleaños

**Lo propuso Claude y me gustó.**

- **La idea:** ese día la app cambia de color o suelta confeti al abrirla.
- **Para hacerlo:** hay que saber la fecha. Alimentación ya la tiene si puse mis datos, porque con ella calcula la meta; hoy no se la
  cuenta a nadie. Falta decidir si la app usa esa, y lo dice en la Tienda, o si la pregunta aparte.
- **Con menos movimiento** puesto en el celular, sin confeti: solo el saludo y el color.

### 4. La mojarra secreta

**Lo propuso Claude y me gustó.**

- **La idea:** si cocino muchas veces el mismo plato, la Cocina me da una medalla: «Especialista de la casa».
- **Para hacerlo:** falta llevar la cuenta. Hoy el menú se borra al mes, y lo que cocino sin ponerlo en el menú no queda contado ahí.
  Conviene empezar a contar antes de programar la medalla.
- **Por decidir:** cuántas veces son «muchas».

## Para después: Cumbre y lo que se desbloquea

**Lo anoté el 28 de diciembre de 2026, a pedido tuyo.** Nada de esto está programado ni en un boceto.

- **Cumbre** es otra aplicación, aparte de Colmena: basada en las enseñanzas del seminario de Brian Tracy, en 27 capítulos.
  Vive en otro repositorio, que **no se toca desde Colmena**.
- **Idea:** cuando una persona completa Cumbre, se desbloquean cosas aquí, por ejemplo **Experimentos** o **Sueño**.
  Experimentos (probar un cambio por dos semanas) ya estaba como «después» en [31](31-experimentos.md).
- **Advertencia:** el seminario tiene derechos de autor. Una app basada en sus enseñanzas puede hacerse si se escribe con
  palabras y ejemplos propios, sin copiar capítulos, sin usar su nombre para vender y sin decir que es oficial. Si se vende,
  conviene consultarlo con un abogado.
- **Por decidir:** cómo se desbloquea (completar todos los capítulos, o cierto avance) y si Cumbre tiene que existir
  antes de que Experimentos y Sueño se empiecen. El 30 de diciembre Sueño quedó programado dentro de Salud
  ([40](40-el-sueno.md)), así que ya no se desbloquea.

## Para mejorar después: la primera versión

Lo que quedó para pulir después de meter los módulos de la primera versión. Todo son propuestas, sin decidir:

- **Pendientes y Fechas,** dentro de [El almanaque](23-el-almanaque.md).
- **El pueblito** y **el panal de logros:** ver las secciones de arriba.
- ~~**«Lléname la semana»** que prefiera lo que ya hay en la casa~~ ([mejora 1](#1-que-lléname-la-semana-prefiera-lo-que-ya-hay-en-la-casa)): ya está.
- **Pasos para los 152 platos** que hoy solo tienen ingredientes ([mejora 2](#2-más-recetas)).
- **Antes de vender:** que la copia en la nube esté programada, el permiso de datos de salud, la revisión de los alimentos
  por un nutricionista, y revisar la marca «Colmena» en la SIC.

## Cambios de nombres (anotados y programados el 28 de diciembre de 2026)

**Ya están,** en la versión 0.28.1. El logo no cambió, porque es solo la C. Las frases que hablan de la casa de uno, como «algo de la casa»,
se quedan igual: ahí no es el nombre del módulo. Las notas viejas siguen con los nombres de antes.

Pedidos tuyos, para hacerlos después. Son solo cambios de texto que se ve en la app; **no cambian los nombres internos**
(los de la lista de módulos y de los datos guardados), así que nadie pierde nada.

- **La app se llama «La Colmena»**, no «Colmena». Hoy el nombre está en `src/nombre.ts` (`NOMBRE` y `NOMBRE_CORTO`).
  Hay que revisar cómo queda debajo del ícono en el celular, que es corto y no se puede recortar, y regenerar el logo si hace falta.
- **Los módulos sin artículo:**

| Hoy | Después |
|---|---|
| El almanaque | Almanaque |
| La casa | Casa |
| La estantería | Estantería |
| La Cocina (dentro de Alimentación) | Cocina |
| La mensajería | Mensajería |

- **Dónde está cada nombre:** el de cada módulo en su `ficha.tsx` (`nombre:`). La Cocina y La mensajería aparecen
  además en sus textos. En los textos de las pantallas, un «El almanaque» o «La casa» a mitad de una frase
  también tiene que quedar bien al quitar el artículo (por ejemplo «lo del almanaque»).
- **Qué no cambia:** los identificadores (`almanaque`, `casa`, `estanteria`), porque la copia de seguridad y los
  datos guardados los usan. Y los nombres de las notas y los bocetos.
- **Para revisar:** las pruebas de navegador y de texto buscan los nombres viejos; hay que actualizarlas al cambiarlos.
