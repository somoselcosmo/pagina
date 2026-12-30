# El diario, dentro de Ánimo (0.25.0)

**Pedido el 27 de diciembre de 2026.** No es un módulo aparte: es una sección nueva de [Ánimo](20-animo.md). Vi el boceto completo y dije
«dale, prográmalo». Quedó igual al boceto, y está **en `main`** desde ese mismo día.

## Qué es

Hoy en Ánimo marco el cielo y puedo escribir un renglón corto. El diario es para **contar el día completo**, sin límite que se note (20.000 letras por hoja).

1. **Una hoja por día.** Arriba está el cielo de ese día, y debajo la fecha.
2. **Ya trae algo.** Lo que marqué con la cometa sale en la hoja, con su hora y lo que escribí. Así no empieza en blanco.
3. **Escribo y se guarda solo.** No hay botón de guardar.
4. **«Dame una pregunta»,** si no sé por dónde empezar. Si el día fue de lluvia o tormenta, las preguntas son otras.
   Desde la 0.32.1, **la pregunta se queda con mi respuesta.** Si pido otra, va debajo: caben varias en la misma hoja. La que no contesto no se
   guarda, y si borro la respuesta, la pregunta se va con ella. Lo que escribí antes de esa versión quedó sin su pregunta, porque no se guardaba.
   Desde la 0.33.4 **salen al azar.** Antes eran seis, siempre en el mismo orden, y cada día empezaba por la misma. Ahora son 32, y 14 para un
   día duro (las escribió Claude). Primero van las que no he contestado hace poco ni he visto desde que abrí la app. Se pueden agregar más, pero no
   cambiar las que ya hay: en una hoja guardada, la pregunta se reconoce por su texto exacto.
5. **La semana en lana.** Cada día es un pedazo de tejido, del color de su cielo. Lo toco y leo ese día. El punto dice que escribí.
6. **Todas las hojas** (la lupa). Un mes tejido, para ir a cualquier día, y debajo lo que escribí ese mes. Si busco una palabra, salen los
   días de todos los meses donde está, con o sin tilde. También busca en lo que escribí al mover la cometa.
7. **Guardar frase.** Lo que escribí sale partido en frases. Toco las que quiero volver a leer y pasan al paraguas.
8. **Corregir una marca.** La toco en la hoja del día, y se abre la misma pantalla de siempre.
9. **Marcar un día que se pasó,** desde la 0.33.4: si ese día no marqué mi cielo, en su hoja hay un botón para marcarlo.
10. **Sin rachas ni regaños.** Un día sin escribir está bien.

## Qué cambió en Ánimo

- La barra de abajo queda con cuatro botones: Hoy, Diario, Ruana y Paraguas. El paraguas dejó de ser la moneda del centro.
- La cometa y la ruana quedan igual.

## Quién lo puede ver

- **Ningún otro módulo,** ni El almanaque, aunque le haya dado permiso de ver mi cielo.
- **Inicio** no muestra nada de lo escrito.
- **Al paraguas** no pasa solo: únicamente si escojo una frase. Esa frase sí la puede mostrar El almanaque, si le di permiso, como todo lo
  que hay en el paraguas.
- **Va en la copia de seguridad,** como todo lo demás. Quien abra esa copia lo puede leer.

## Por decidir

Nada. **La 51:** va sin clave, porque una sencilla solo tapa la pantalla y no protege los datos. **La 52:** se programó como estaba en el boceto.
**Fotos no,** por ahora: harían mucho más pesada la copia.

## Cómo cuida lo que escribo

- **Se guarda solo:** medio segundo después de la última letra, al pasar a otra parte y al salir de la app. Si el celular no tiene espacio, lo
  dice, y lo escrito sigue ahí mientras la app esté abierta.
- **Si borro toda la hoja,** sale «Deshacer».
- **Al juntar dos celulares,** si los dos escribieron el mismo día se queda la hoja de aquí, y la app avisa que hay cosas distintas.
- **Si vuelvo a una versión de antes de la 0.25.0** y ya escribí algo, Ánimo no abre hasta actualizar. Es a propósito: esa versión no conoce el
  diario y lo borraría al guardar. Si no he escrito nada, abre como siempre.

## Cómo se probó

Solo en **celulares simulados**, de 320 a 412 puntos de ancho y acostado, de día y de noche, con letra grande y con textos exagerados: escribir y
salir de golpe, borrar y deshacer, quedarse sin espacio, buscar con y sin tilde, ver otro mes, «atrás» un paso a la vez, guardar una frase,
las preguntas de un día duro, y que el teclado no tape lo que escribo ni los botones. **Falta un celular de verdad.**

**Una prueba falla a veces, y no es por el diario:** la que revisa que al volver de Alimentación, Inicio siga donde estaba. Falló una vez con
esta versión y también con la anterior, con el computador ocupado; sola pasa siempre. Queda por mirar.

## Qué reviso yo

1. Escribir con el teclado de mi celular: ¿se ve siempre el renglón donde voy?
2. Escribir algo, cerrar la app de una vez y volver: ¿sigue ahí?
3. ¿El tejido de la semana se entiende, o hay que explicarlo?
4. ¿Las preguntas sirven, o suenan a tarea?
