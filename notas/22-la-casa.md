# La casa (0.14.0)

## Está apagada desde la 0.37.0

El 1 de enero de 2027 pedí: «Deshabilita el módulo de la casa porque más adelante será algo completamente diferente». Está apagada en la rama; en
`main` sigue como antes hasta que diga «pásalo a main».

- **No se ve** en Inicio, ni en Anotar, ni en lo de hoy, ni en El almanaque, ni en Mi panal, ni en la cosecha. La mensajería ya no la entiende.
- **Lo que anoté no se pierde:** sigue en el celular y va en las copias. Si tengo algo anotado, Ajustes, Mis módulos lo dice, y ahí lo puedo borrar.
- **Las celdas de Mi panal que eran de ella** ya no salen, y el panal queda de 17. Si ya las había llenado, siguen guardadas.
- **Para prenderla,** o para poner la nueva: en `src/modulos/casa/ficha.tsx`, `estado: 'listo'`, y en `src/panal/celdas.ts`, sacarla de `APAGADAS` y
  darle su sitio a las dos celdas. Sus pruebas esperan, y vuelven solas al prenderla.
- **Cómo se probó:** pasan las 2.618 pruebas de cuentas y guardado, y las 688 en celulares simulados. Cuatro de estas fallaron en la vuelta completa: una esperaba
  todavía un gasto de Casa, otra tocaba más rápido que una persona, y dos pasaron solas al repetirlas. Falta verla en mi celular.
- **Por pensar antes de la nueva:** qué va a ser, y qué se hace con lo que ya está anotado aquí ❓.

Lo que sigue cuenta cómo era. Donde otras notas nombran La casa, también es de antes.

## Cómo llegó

**Está en `main` desde el 25 de diciembre de 2026.** Quedó como el boceto que vi, con los cambios de
[abajo](#qué-cambió-del-boceto). Se agrega desde la Tienda.

## Qué es

Me acuerda de lo que se repite cada varios meses y siempre se olvida: lavar el tanque, limpiar las canales, voltear el
colchón. **Es una casa de muñecas que se empolva sola.** Cuando hago algo, le paso el trapo con el dedo.

1. **La casa por dentro.** Al entrar, el frente se abre en dos. Cada cosa está en su cuarto y se va empolvando a medida
   que se acerca su fecha. Si ya tocaba, le sale telaraña. Debajo dice qué toca ya y qué sigue.
2. **Agregar.** Al empezar, la casa está a lápiz. Toco lo que tengo y se pinta. Cada cosa ya trae
   [cada cuánto le toca](#cada-cuánto), y lo cambio si quiero. Digo más o menos cuándo fue la última vez, o «No me
   acuerdo».
3. **Pasar el trapo.** Toco la cosa y le quito el polvo con el dedo, o toco «Ya lo hice» y se limpia sola. La fecha que
   sigue se pone sola. Si fue otro día, lo digo.
4. **Quién y cuánto.** Si quiero, digo quién lo hizo y cuánto costó. La próxima vez me lo recuerda: «Vino Don Álvaro y
   cobró $80.000».
5. **La nevera.** Los teléfonos son imanes: toco uno y llamo, o le escribo por WhatsApp. También dice qué ha hecho en mi
   casa y cuánto cobró. Las garantías son papeles, y dicen cuánto les queda.
6. **Corregir.** Con el lápiz cambio qué se hace y cada cuánto, y veo todas las veces. Toco una y la corrijo o la borro.
7. **En Inicio.** Una casita con cara. Si algo ya toca, sale empolvada y estornuda.

Lo que no esté en el dibujo va en la caja de herramientas del zarzo: ahí escribo lo que quiera.

## Qué usa de los otros módulos

- **Finanzas:** lo que costó queda también allá, si yo quiero. Es el mismo encargo que usa Mercado
  ([17](17-la-cartelera.md#los-encargos-que-un-módulo-anote-en-otro-0110)): se guardan los dos o ninguno. Va a
  «Vivienda». Lo de la mascota va a «Mascota», si ya anoto gastos en esa categoría.
- **Los recibos** (luz, agua, gas) se quedan en Finanzas, en los pagos fijos. Aquí no se repiten.
- Sin Finanzas también sirve.
- [El almanaque](23-el-almanaque.md) ve qué toca y qué ya hice, desde la 0.15.0. Los teléfonos y los papeles no los ve nadie.

## Qué cambió del boceto

| Qué | Por qué |
|---|---|
| Al agregar algo, sale escogido «No me acuerdo» | Para no inventar una fecha. Queda como «Cuando puedas», y se cuenta desde que lo haga |
| Hay un lápiz para cambiar la tarea y ver todas las veces | En el boceto no se podía corregir |
| Una cosa puede tener varias tareas: lavar el tanque y cambiarle el flotador | Se toca y sale la lista |
| Los botones siempre están a la vista, abajo | En el boceto tocaba bajar para verlos |
| Tres imanes más: técnico, maestro de obra y otro | Faltaban para lo que trae la casa |
| Los papeles vencidos se ponen amarillos y pasan al final | Para que se vean primero los que todavía sirven |
| Si cierro sin guardar, sale «Deshacer» | Para no perder lo que ya dije |
| A los 20 segundos sin tocarla, la casa se queda quieta | Para no gastar batería. Con un toque vuelve a moverse |

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| El polvo empieza tres meses antes de la fecha. Si toca más seguido, como a la mitad del tiempo | Así se ve venir, sin que la casa viva sucia |
| La fecha se cuenta desde el día en que lo hice, no desde el que tocaba | Si lavé el tanque tarde, no toca otra vez tan pronto |
| Primero ofrece a quien lo hizo la última vez y, después, a los de ese oficio | Casi siempre es el mismo |
| Si quito un teléfono, se sigue sabiendo quién hizo cada cosa | Es parte de la historia de la casa |
| Si borro una vez que costó, el gasto sigue en Finanzas | Es de Finanzas: se borra allá. La app lo dice |
| WhatsApp solo sale si el número parece un celular | A un fijo no se le puede escribir |

## Cada cuánto

Son una propuesta, y cada uno se cambia al agregarlo.

| Cosa | Qué se le hace | Cada cuánto |
|---|---|---|
| Tanque | Lavarlo | 6 meses ✅ |
| Gas | La revisión | 5 años 🔎 |
| Ventilador y lavadora | Limpiarlos | 2 meses 🧮 |
| Nevera y estufa | Limpiarlas | 3 meses 🧮 |
| Canales, colchón y filtro del agua | Limpiarlas, voltearlo y cambiarlo | 6 meses 🧮 |
| Calentador, sofá, mascota y extintor | Mantenimiento, lavarlo, vacunas y recargarlo | 1 año 🧮 |

- **El tanque** ✅ sale del [Decreto 1575 de 2007](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=30007),
  artículo 10: cada usuario debe «lavar y desinfectar sus tanques de almacenamiento y redes, como mínimo cada seis (6)
  meses». Claude leyó el artículo en esa página el 25 de diciembre de 2026.
- **El gas** 🔎 sale de la [Resolución CREG 059 de 2012](https://gestornormativo.creg.gov.co/gestor/entorno/docs/resolucion_creg_0059_2012.htm).
  Claude no la leyó completa, porque desde su computador no se abre esa página: lo vio en conceptos de la misma CREG,
  resumidos por el buscador. Dicen que la empresa avisa en los cinco meses anteriores. Si el recibo o el aviso traen la
  fecha, vale esa.
- **Los demás** 🧮 son cálculo de Claude, sin una norma detrás. Si el aparato trae un manual, el extintor una etiqueta o la
  mascota un carné, manda lo que digan.

## Lo que no hace

- **Sola, no avisa con la app cerrada:** lo veo al abrir Inicio. Con [El almanaque](23-el-almanaque.md#el-aviso) sí puede
  avisar, una vez al día y sin hora exacta.
- No regaña ni pone puntajes: el polvo solo dice qué sigue.

## Para después

- La foto de la factura en cada garantía. Haría más pesada la copia de seguridad.
- Un garaje con la moto o el carro: SOAT, tecnomecánica y aceite también se repiten cada tanto. Así **Carro y moto** no
  necesitaría un módulo aparte (propuesta de Claude, [decisión 32](07-decisiones-abiertas.md)).

## Qué cambió en lo demás

- **La Tienda** tiene un módulo más, e **Inicio** vacío muestra los seis dibujos, de a tres por renglón.
- **Mercado** se ve y funciona igual. Por dentro, lo de anotar el gasto en Finanzas ahora sirve para cualquier módulo.
- **Un arreglo para toda la app:** un nombre larguísimo, sin espacios, ya no se sale del encabezado de una hoja.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa:** 329 pruebas en celulares simulados y 1.014 de cuentas, guardado y colores. Pasan todas.
- **Las pantallas,** de 320 a 412 puntos de ancho y con el celular acostado, con la letra grande y con nombres
  larguísimos. Las 14 cosas de la casa se alcanzan a tocar con el dedo.
- **El teclado** no tapa ningún campo, botón ni aviso de lo que falta. Al principio sí tapaba uno, y se arregló.
- **El trapo,** con el dedo y solo. Después de pasarlo, a veces se perdía el toque siguiente: ya no.
- **Sin internet:** pasar el trapo, anotar el gasto y guardar la copia. Y traer lo de otro celular sin repetir nada.
- **De día y de noche,** y con las animaciones apagadas.
- **Que lo demás siga igual:** 36 fotos de Inicio, la Tienda, los Ajustes y los otros cinco módulos, contra las de la
  0.13.1. Salen idénticas.

A Alimentación por dentro no se le cambió nada.

**Falta:** usarla en un celular de verdad.

## Qué reviso yo

1. ¿Pasar el trapo se siente suave, o se traba?
2. ¿Falta alguna cosa de mi casa, o sobra alguna?
3. ¿Los tiempos que propone me sirven?
4. Con un teléfono de verdad en la nevera: ¿abre la llamada y el WhatsApp?
5. ¿El estornudo de Inicio me gusta, o cansa?
