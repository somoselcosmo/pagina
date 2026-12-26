# La campana: qué trae cada versión (0.18.0)

**Está en la rama `novedades`.** Falta que yo la vea y diga «pásalo a main».

## Qué es

Pedí «una campanita, un apartado en donde estarían las notas de cada actualización». Está en Inicio, arriba a la derecha, al
lado de la fecha.

1. **Un punto azul** avisa cuando hay algo que no he visto. Al abrir la app, la campana suena una vez, sin ruido: solo se mueve.
2. **Al tocarla** sube una hoja con todas las versiones, de la más nueva a la más vieja. Cada una lleva el dibujo de su módulo,
   el día que salió y qué trajo, en pocas palabras.
3. **Lo que no he visto** sale abierto y dice «Nuevo». Lo demás viene recogido, y se abre con un toque.
4. **Al abrirla, el punto se quita,** hasta la próxima versión.

## Para saber

- **Quien empieza de cero no ve el punto:** para esa persona nada es nuevo. La campana sí le sirve para mirar la historia.
- **La primera vez que llega esta versión,** a quien ya usaba la app solo le cuenta lo último, no las dieciséis de una vez.
- Están las versiones que llegaron a `main`. Lo de las que no salieron solas, como la 0.9.0, se cuenta en la que las trajo.
- Funciona sin internet: los textos van dentro de la app.
- Qué versión fue la última que vi queda en cada celular. No va en la copia de seguridad.
- Para que quepa la campana, la fecha de Inicio quedó un poquito más pequeña en el celular. La más larga, «Miércoles, 30 de
  septiembre», cabe en un renglón.

## Cada versión nueva

Se escribe en `src/novedades.ts`, de primera en la lista: título, fecha y de una a cuatro cosas, dichas para quien la usa. Si se
olvida, **las pruebas no pasan y no se publica**.

## Cómo se probó

- **La app completa en celulares simulados:** 444 pruebas. En la vuelta completa fallaron cuatro, de cuando el celular mata la
  app mientras guarda. No alcanzaron a armar su propio escenario: es una falla del navegador que hay que provocar en el momento
  justo, y con el computador ocupado no sale. Repetidas solas, pasan. La campana no toca esa parte. Las que comparan con las
  apps viejas se saltan, porque esos proyectos no están en este computador.
- **La campana:** que el punto salga solo si hay algo sin ver, que se quite al abrirla y no vuelva, que lo viejo se abra con un
  toque, y que «atrás» cierre la hoja sin salirse de Inicio. En pantallas de 320 a 412 de ancho, acostado y con letra grande.
- **Las cuentas, el guardado y las novedades:** 1.511 pruebas. En este computador falla una, la de siempre, porque Windows escribe
  distinto las carpetas. En GitHub pasa.
- **Falta:** verla en un celular de verdad.

## Qué reviso yo

1. ¿Se entiende lo que dice cada versión, o falta algo?
2. Cuando llegue la siguiente, ¿sale el punto después de tocar **Actualizar**?
