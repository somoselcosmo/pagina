# Hábitos (0.12.0)

**Desde la 0.26.0** también tiene los malos hábitos, los que quiero dejar ([32](32-habitos-que-se-dejan.md)).

**Está en `main` desde el 25 de diciembre de 2026.** Se agrega desde la Tienda. Quedó como el boceto que vi.

## Qué es

Lo que quiero hacer cada día, en una matera con carita. **Cada hábito es una flor:** se abre el día que lo cumplo, y
crece con el mes.

1. **Sembrar.** Lo escribo como lo digo: «leer 20 minutos de noche», «ir al gimnasio 3 veces por semana», «8 vasos de
   agua». Veo cómo va a quedar mientras escribo, y puedo cambiar los días, la flor o la hora con un toque.
2. **Marcar.** Un toque, y la flor vuela a la matera. Otro toque lo devuelve. También se marca **desde Inicio, sin
   entrar**. Lo que ya terminé se recoge, para ver lo que falta.
3. **Si cumplo todo,** llega un colibrí. De noche, luciérnagas.
4. **La racha tiene paciencia.** Un día sin cumplir no la daña. Dos seguidos, sí.
5. **Corregir.** Si se me olvidó marcar, toco ese día en la semana o en el mes del hábito.
6. **Pausar,** en vacaciones o si me enfermo: la racha me espera.
7. **El jardín.** Cada mes siembro una matera, y la anterior queda en la repisa con lo que cumplí.

Si dejo oprimido el ícono de la app, sale **Sembrar un hábito**.

## Qué usa de los otros módulos

Sirve solo. Si tengo los otros, los mira en la [cartelera](17-la-cartelera.md) y no les cambia nada:

| Módulo | Qué mira |
|---|---|
| Alimentación | Los vasos de agua de cada día. Desde la 0.21.0 [son una sola cuenta](#el-agua-es-un-hábito-0210) |
| Finanzas | Si ese día anoté algo, sin mirar cuánto. «Anotar mis gastos» se marca solo |
| Salud | El ejercicio de cada día. Desde la 0.23.0 [es una sola cuenta](#el-ejercicio-también-es-uno-solo-0230). Desde la 0.35.0, también las noches: [dormir es un hábito](42-dormir-es-un-habito.md) |

Los tres se pueden apagar en cada hábito. La Tienda dice qué se guarda. Nada sale del celular.

## El agua es un hábito (0.21.0)

**Está en `main` desde el 27 de diciembre de 2026.**

Pedí que tomar agua sea un hábito, y que en Alimentación salga solo si lo creo en Hábitos.

- **Se crea en Hábitos,** sembrando «Tomar agua». Ahí se pone cuántos vasos. Si no digo cuántos, son 8.
- **Entonces sale en Alimentación,** en la misma tarjeta de siempre. Sin el hábito no sale, tampoco en Inicio.
- **Se marca en cualquiera de los dos,** y los vasos son los mismos. También desde Inicio.
- **Si lo pauso o lo quito,** la tarjeta deja de salir. El agua que ya anoté sigue guardada.
- **En los días de antes de sembrarlo** la tarjeta no sale.
- **Si no quiero que salga allá,** se apaga en el hábito, en «Marcarla también en Alimentación».
- **La meta es una sola,** la de Hábitos. La de Alimentación, que salía de mi peso, ya no se usa: en sus ajustes dice dónde
  se cambia.

Los vasos se guardan en Alimentación, y Hábitos se los [encarga](17-la-cartelera.md). Si no tengo Alimentación, se guardan
en Hábitos.

**Cómo se probó:** en celulares simulados y con datos inventados. **Falta** probarlo en un celular de verdad.

## El ejercicio también es uno solo (0.23.0)

Trabaja como el agua, pero con [Salud](28-salud.md).

- **Se une solo** al sembrar algo de moverse: «Caminar 20 minutos», «Ir al gimnasio 3 veces por semana», «Hacer ejercicio».
- **Si ya lo tenía,** lo uno en «Cambiar», con «Marcarlo también en Salud».
- **Lo que marco aquí** queda anotado en Salud, con los minutos si el hábito los dice.
- **Lo que anoto en Salud** marca el hábito, si es de lo mismo. «Hacer ejercicio» lo cumple cualquiera. Eso se corrige allá, y la
  app lo dice.
- **Sin Salud,** es un hábito como los demás.

## El dibujo se puede escoger (0.32.1)

- **Sigue saliendo solo del nombre:** «Ducharme» trae la ducha. Si no reconoce nada, trae la flor.
- **Al sembrar o en «Cambiar» toco el dibujo** y salen todos. El que escojo manda, aunque después cambie el nombre.
  «Automático» vuelve al del nombre.
- **Dibujos nuevos:** frasco, tarro de crema, peinilla, máquina de afeitar y estrella. También reconoce más palabras, como
  sérum, tónico, gotas, crema, peinarme y afeitarme.
- **La flor es aparte:** sale al cumplirlo y en la matera, como siempre.
- **Lo que estoy dejando** tiene sus propios dibujos, y esos no se escogen.

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| Un fallo se perdona, dos seguidos no | Perder una racha larga por un solo día da ganas de dejarlo |
| Los de «3 veces por semana» solo salen como pendientes cuando ya no quedan días de sobra | Para que no se sientan como una deuda desde el lunes |
| Lo que marcó otro módulo no se devuelve aquí. El agua, desde la 0.21.0, sí | Se corrige donde lo anoté. La app lo dice |
| Al cambiar un hábito, lo que ya pasó se mide como era | Si le subo la meta, los días de antes siguen cumplidos |
| Al quitar un hábito, sigue en las materas de los meses de antes | Eso ya lo hice. Se puede deshacer en el momento |

**No puede avisarme a una hora fija** con la app cerrada: para eso haría falta un servidor. Desde la 0.15.0,
[El almanaque](23-el-almanaque.md) ve cuántos cumplí cada día, sin decir cuáles.

## Qué cambió en lo demás

- **La Tienda** tiene un módulo más. Finanzas, Alimentación y Mercado siguen iguales.
- **La tarjeta de un módulo en Inicio** ahora puede llevar botones propios, como los redondeles de Hábitos.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa:** 257 pruebas en celulares simulados, 17 de ellas solo de Hábitos. Y 822 de cuentas, guardado y
  colores. Pasan todas.
- **Las pantallas,** de 320 a 412 puntos de ancho y con el celular acostado, de día y de noche, con la letra grande, y
  con nombres larguísimos. El teclado no tapa ningún campo ni botón.
- **Sin internet:** sembrar, marcar y guardar la copia.
- **Con los otros módulos y sin ellos:** el agua y los gastos se marcan solos, y si los corrijo allá, aquí también.
- **De un día para otro:** si la app quedó abierta anoche, al otro día está todo por hacer.
- **Que lo demás siga igual:** 80 fotos de Inicio, la Tienda y los otros tres módulos, contra las de la 0.11.0. Solo
  cambia el número de la versión.

A Alimentación por dentro no se le cambió nada.

**Falta:** usarlo en un celular de verdad, unos cuantos días.

## Qué reviso yo

1. ¿Me gustan la matera, las flores y el color?
2. ¿Entendió bien lo que escribí? Si algo quedó raro, ¿qué escribí? Con eso Claude lo arregla.
3. ¿Me sirve marcar desde Inicio, o prefiero entrar?
4. ¿La racha se siente justa?
5. Con una mano: ¿se alcanza todo?
