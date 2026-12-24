# Detalles, y la app lista para más módulos (0.9.0)

**Está en la rama.** Pasa a `main` cuando yo lo diga: el 24 de diciembre dije que todavía no pasamos nada,
que primero arreglamos detalles y después creamos módulos nuevos.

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

Ahora cada módulo trae su **ficha**, y la app saca todo de ahí: la Tienda, Inicio, abrir y volver, la copia,
traer datos, devolverse y borrar.

### Los pasos para agregar uno

1. **Hacer su carpeta,** `src/modulos/<módulo>/`, con:
   - `ficha.tsx`: su nombre, qué hace, qué guarda, su dibujo, y cómo se leen, se juntan y se borran sus datos.
     Lo que hay que llenar está explicado en `src/modulos/ficha.ts`. Si falta algo, la app no se arma.
   - `paquete-<módulo>.ts`: su pantalla y su tarjeta de Inicio. Es lo que se descarga al agregarlo.
   - Sus colores por fuera, si no usa los de la app. Alimentación los tiene en `porFuera.css`.
   - `comparte.ts`: lo que deja ver a los demás módulos, si algo les sirve.
2. **Ponerlo en la lista** de `src/modulos/catalogo.ts`. Es el único sitio donde se conecta.
3. Si quiero abrirlo a anotar desde el ícono de la app, ponerlo también en `src/modulos/atajos.ts`.

El código que usen varios módulos va en `src/base/` o en `src/piezas/`: si uno usa el de otro, la app no se arma.
Los **datos** de otro se miran en la cartelera ([17](17-la-cartelera.md)), y el módulo tiene que servir aunque
el otro no esté.

**Antes de programar uno,** Claude me muestra cómo se vería y yo digo si sigue.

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
