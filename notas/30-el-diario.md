# El diario, dentro de Ánimo (boceto)

**Pedido el 27 de diciembre de 2026.** No es un módulo aparte: es una sección nueva de [Ánimo](20-animo.md). **No está programado.**
El boceto completo está en `bocetos/diario/`, con datos inventados y sin conectar a la app. Vi la primera pantalla y dije que siguiera
con las otras. Lo que sigue es propuesta de Claude.

## Qué es

Hoy en Ánimo marco el cielo y puedo escribir un renglón corto. El diario es para **contar el día completo**, sin límite que se note.

1. **Una hoja por día.** Arriba está el cielo de ese día, y debajo la fecha.
2. **Ya trae algo.** Lo que marqué con la cometa sale en la hoja, con su hora y lo que escribí. Así no empieza en blanco.
3. **Escribo y se guarda solo.** No hay botón de guardar.
4. **«Dame una pregunta»,** si no sé por dónde empezar. Si el día fue de lluvia o tormenta, las preguntas son otras.
5. **La semana en lana.** Cada día es un pedazo de tejido, del color de su cielo. Lo toco y leo ese día. El punto dice que escribí.
6. **Todas las hojas** (la lupa). Un mes tejido, para ir a cualquier día, y debajo lo que escribí ese mes. Si busco una palabra, salen los
   días de todos los meses donde está, con o sin tilde. También busca en lo que escribí al mover la cometa.
7. **Guardar frase.** Lo que escribí sale partido en frases. Toco las que quiero volver a leer y pasan al paraguas.
8. **Corregir una marca.** La toco en la hoja del día, y se abre la misma pantalla de siempre.
9. **Sin rachas ni regaños.** Un día sin escribir está bien.

## Qué cambiaría en Ánimo

- La barra de abajo queda con cuatro botones: Hoy, Diario, Ruana y Paraguas. El paraguas deja de ser la moneda del centro.
- La cometa y la ruana quedan igual.

## Quién lo puede ver

- **Ningún otro módulo,** ni El almanaque, aunque le haya dado permiso de ver mi cielo.
- **Inicio** no muestra nada de lo escrito.
- **Al paraguas** no pasa solo: únicamente si escojo una frase.
- **Va en la copia de seguridad,** como todo lo demás. Quien abra esa copia lo puede leer.

## Por decidir

| N.º | Decisión | Recomendación |
|---|---|---|
| ~~50~~ | ~~¿Me gusta la primera pantalla?~~ | **Decidido:** sí |
| 52 | ¿Se programa como está en el boceto? | Sí. Sería la versión 0.25.0 |
| 51 | ¿El diario lleva clave? | Primero sin clave. Una clave sencilla solo tapa la pantalla, no protege los datos, y si se olvida da problemas |

**Fotos no,** por ahora: harían mucho más pesada la copia.

## Para programarlo

- Los datos de Ánimo ganan una parte nueva, lo escrito por día. Lo que ya está guardado no cambia. Hay que probar que se pueda actualizar
  y devolverse sin perder nada, y qué pasa al juntar la copia de dos celulares que escribieron el mismo día.
- Un límite muy alto por hoja, que no se note, para que la copia no crezca sin control.
- Guardar mientras escribo, y también si cierro la app de golpe.
- Borrar una hoja entera tiene que poderse deshacer.
- Decir en la Tienda qué guarda el diario.

## Cómo se probó el boceto

En un celular simulado de 360 y de 320 puntos de ancho, de día y de noche: escribir, cambiar de día, buscar, ver otro mes, guardar una
frase y encontrarla en el paraguas. Con poco alto, como cuando sale el teclado, se ve lo que escribo. **Falta un celular de verdad.**
