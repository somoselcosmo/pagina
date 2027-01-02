# Detalles, y la app lista para más módulos (0.9.0)

**Está en `main` desde el 24 de diciembre de 2026.**

## Lo que cambia para mí

| Dónde | Antes | Ahora |
|---|---|---|
| Aviso de la copia, en Inicio | Cada 30 días, y la guardaba en el mismo celular | **Cada semana**, si anoté algo nuevo. El botón es **Mandarla a Drive** |
| El mismo aviso | No se podía quitar | **Ahora no** lo esconde tres días |
| Ajustes, Copia de seguridad | El botón grande guardaba en Descargas | El botón grande manda a Drive o al correo. Guardar en Descargas queda debajo |
| Celular nuevo | Había que buscar en Ajustes cómo recuperar mis datos | En Inicio, vacío, dice **Ya la usaba: traer mi copia** |
| Metas | Renglones cortados: «en 5» y, abajo, «días» | Los números van con lo suyo |
| Ajustes, Apariencia | «Automático» tocaba los bordes | Cabe, también con la letra grande |

**Para saber:** la app no se entera de si Drive terminó de subir el archivo. Por eso el aviso dice «Mira que
haya quedado allá». Y las copias no se hacen solas: hay que tocar el botón ([15](15-proteger-mis-datos.md)).

Avocado no se tocó.

## Lo que cambia por dentro

Antes, para agregar un módulo había que tocar cerca de diez archivos de la app. Si se olvidaba uno, el módulo
podía quedar, por ejemplo, **por fuera de la copia de seguridad**.

Ahora cada módulo trae su **ficha**, y la app saca todo de ahí: su presentación, Inicio, abrir y volver, la copia,
traer datos, devolverse y borrar.

### Los pasos para agregar uno

**Antes que nada:** si la idea cabe dentro de un módulo que ya existe, no se hace aparte. Se anota en
[lo que está esperando](02-modulos.md#el-orden-primero-muchos-módulos) y se deja para después. Así se hizo con
[las recetas](25-la-cocina.md).

1. **Hacer su carpeta,** `src/modulos/<módulo>/`, con:
   - `ficha.tsx`: su nombre, qué hace, qué guarda, su dibujo, y cómo se leen, se juntan y se borran sus datos.
     Lo que hay que llenar está explicado en `src/modulos/ficha.ts`. Si falta algo, la app no se arma.
   - `paquete-<módulo>.ts`: su pantalla, su celda del panal y lo que dice en «Lo de hoy» de [Inicio](29-inicio.md). Es lo que se
     descarga al agregarlo.
   - Sus colores por fuera, si no usa los de la app. Alimentación los tiene en `porFuera.css`.
   - `comparte.ts`: lo que deja ver a los demás módulos, si algo les sirve.
   - `recibe.ts`: lo que otro módulo le puede pedir que anote, si aplica.
   - Sus [instrucciones](44-instrucciones-de-cada-modulo.md), que salen la primera vez: los pasos en `Instrucciones.tsx`, exportadas en su paquete, y en la ficha
     `instrucciones: true`. El molde es `src/piezas/Instrucciones.tsx`; el ejemplo, Mercado. Si dicen algo que nadie debe dejar de leer, como en Alimentación, en vez
     de `true` va una función que dice hasta cuándo salen.
   - En la ficha, `panal`: qué días se usó. Y su sitio en `src/panal/celdas.ts`, para que tenga su celda en [Mi panal](37-mi-panal.md).
2. **Ponerlo en la lista** de `src/modulos/catalogo.ts`. Es el único sitio donde se conecta. Va al final: Inicio vacío solo
   muestra los dibujos de los ocho primeros, y no se le agregan más.
3. Si quiero abrirlo a anotar desde el ícono de la app, ponerlo también en `src/modulos/atajos.ts`. Y ponerle la
   tinta a su sello en `src/modulos/sellos.css`: el dibujo va en su ficha, y sale en Inicio y en [El almanaque](23-el-almanaque.md).
4. **Enseñarle a [La mensajería](33-la-mensajeria.md)** qué frases son de ese módulo: su archivo en `src/mensajeria/lee/`, su puesto en el
   orden de `repartir.ts`, cómo se corrige (`corregir.ts`), cómo se guarda (`entregar.ts`) y sus ejemplos (`ejemplos.ts`). Mientras falte cómo se guarda o sus
   ejemplos, TypeScript no deja compilar; el orden sí hay que acordarse de ponerlo.
5. **Al terminar,** además de su nota y la bitácora: ponerlo como programado en
   [la lista](02-modulos.md#lista-de-módulos), tachar su decisión en [07](07-decisiones-abiertas.md), y contar qué trae en
   `src/novedades.ts`, que es lo que se ve en [la campana](26-la-campana.md).

El código que usen varios módulos va en `src/base/` o en `src/piezas/`: si uno usa el de otro, la app no se arma.
Ahí ya están el teclado de la plata, los campos, las cuentas y «Deshacer», con sus estilos y sus colores.

Los **datos** de otro se miran en la cartelera, y lo que haya que anotar en otro se le encarga
([17](17-la-cartelera.md)). El módulo tiene que servir aunque los otros no estén.

El primero que se hizo con estos pasos es [Mercado](18-mercado.md).

**Antes de programar uno,** Claude me muestra cómo se vería y yo digo si sigue.

**Para apagar un módulo** sin borrar nada, su ficha dice `estado: 'apagado'`. Así está [Casa](22-la-casa.md). Lo que se anotó sigue guardado, va en las
copias y se puede borrar desde Ajustes.

## Un cuidado nuevo con las copias

Cuando haya más módulos, una copia nueva se podría abrir en un celular con la app vieja. Antes, el módulo que
la app vieja no conociera se habría perdido sin decir nada. Ahora no la abre y pide actualizar la app.

## Cómo se probó

- **Que nada cambió a la vista con lo de adentro:** 28 fotos de Inicio, la Tienda, las fichas, borrar, Ajustes
  y Traer datos, de día y de noche, antes y después. Iguales punto por punto.
- **Que un módulo entra por la ficha:** en una copia aparte se hizo uno de mentiras, «Mercado», con su carpeta
  y su puesto en la lista, sin tocar nada más. Se agregó desde la Tienda, se anotó, se volvió con «atrás», abrió
  sin internet, salió en la copia, se borró y se recuperó. No está en la app.
- **La app completa:** las 190 pruebas en celulares simulados pasaron como en GitHub Pages, y las 439 de cuentas y
  guardado también. Encontraron un error de los arreglos, con montos de billones en pantallas angostas: corregido.
- **Pasar de la 0.8.0 a esta, y devolverse:** los datos quedan idénticos y abre sin internet.
- **Falta:** mirarlo en un celular de verdad, sobre todo que al tocar «Mandarla a Drive» salga Drive.

## Qué reviso yo

1. Al tocar **Mandarla a Drive**, ¿sale el menú del celular con Drive? ¿Quedó el archivo allá?
2. ¿Una vez por semana está bien, o es mucho?
