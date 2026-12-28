# Presentación de cada módulo, y sin Tienda (0.28.0)

**Programado el 28 de diciembre de 2026,** en la versión 0.28.0. Lo miré en el computador, dije «me gusta, haz push» y pasó a `main`.

## Cómo quedó

1. **Ya no hay Tienda.** Abajo están Inicio, Anotar y Ajustes.
2. **Todos los módulos salen en Inicio desde el principio.** Los que no he descargado van a lápiz, después de los míos, y dicen
   «Por conocer».
3. **La primera vez que toco uno, se presenta:** cómo funciona, qué guarda y el botón **Descargar**. Mirarlo no descarga nada. Al
   terminar, el dibujo se pinta y el botón dice **Abrir**. Después se entra directo.
4. **Sin internet,** la presentación lo avisa y deja el botón para cuando vuelva.
5. **En Ajustes, «Mis módulos»:** toco uno para volver a ver cómo funciona, quitarlo o borrar sus datos.
6. **Si quito uno,** vuelve a quedar a lápiz en Inicio. Si tenía datos, dice «Sin descargar», y al descargarlo siguen ahí.
7. **En La mensajería,** lo que va a un módulo que no tengo dice «está sin descargar», con un botón para descargarlo ahí mismo.

### Lo que escogió Claude, y se puede cambiar

- **Una sola vista por módulo,** la que ya mostraba la Tienda, y no tres pantallas. Alimentación, además, sigue pidiendo sus datos
  con la bienvenida de Avocado.
- **Ningún módulo pide datos nuevos al empezar.** Lo de «pedir lo mínimo» de la propuesta, como la fecha de nacimiento en Salud, no se hizo.
- **Quitar está en los Ajustes de la app,** no adentro de cada módulo.
- **Las celdas a lápiz no se ordenan:** solo las de los módulos que ya descargué.

### Dónde está

La presentación es `src/pantallas/ComoFunciona.tsx`. Lo que dice cada módulo sale de su ficha: `frase`, `hace` y `guarda`.

### Cómo se probó

- **En celulares simulados** pasan todas las pruebas de pantalla, menos dos que no alcanzaron a probar nada: necesitan que Chrome se trabe a
  propósito, y en este computador casi nunca se dejó. Con la versión anterior pasa lo mismo.
- **Las cuentas:** 2.298 de 2.299. La que falta solo falla en Windows, y no es de este cambio.
- **Salieron dos errores, ya corregidos:** al entrar a Inicio las celdas se corrían de lado, y los dibujos a lápiz tenían otro moviéndose
  por debajo, que gastaba batería.

**Falta mirarlo en un celular de verdad.**

### Qué reviso yo

1. ¿Se entiende que las celdas a lápiz se pueden tocar?
2. ¿La presentación de cada módulo dice lo necesario, o sobra texto?
3. ¿Encuentro cómo quitar un módulo?

**Lo que sigue es la propuesta y lo que se fue decidiendo,** como quedó escrito antes de programarlo.

## Lo que pediste

Que cada módulo tenga una introducción, como la de Alimentación: al abrirlo por primera vez, pide lo que hace falta
(un nombre, un peso, una fecha) o enseña cómo funciona. Alimentación ya lo hace: pide el nombre, el peso y lo demás para
empezar. Esa pantalla es útil, y se quiere para los demás.

## Lo que ya existe

- **Alimentación** tiene su bienvenida (`src/modulos/alimentacion/avocado/componentes/Bienvenida.tsx`): pide nombre, sexo,
  fecha de nacimiento, altura, peso, actividad y objetivo, y calcula una meta. Es un paso largo, con una copia de datos
  para quien ya la tenía en otro celular.
- Los demás módulos abren directo, con datos vacíos. Algunos muestran una frase corta, pero nadie explica el módulo.

## Propuesta: tres formas, según lo que necesite cada módulo

| Forma | Para qué | Ejemplo |
|---|---|---|
| **Pedir lo mínimo** | Solo los datos sin los que el módulo no sirve | Salud: una fecha de nacimiento o no hay edad; Finanzas: el nombre de la cuenta principal |
| **Enseñar en tres pantallas** | Explicar qué hace, sin pedir nada | Ánimo, Hábitos, La estantería: un paso con un ejemplo que se puede tocar |
| **Nada, pero un «¿Cómo funciona?»** | Para módulos simples o que ya se entienden | Mercado, Casa: un botón en Ajustes del módulo que vuelve a mostrarlo |

Regla propuesta: **se muestra una sola vez**, se puede saltar en cualquier paso, y siempre se puede volver a verla desde
Ajustes. Nada obliga a llenar algo para entrar.

## Qué pediría cada módulo (propuesta)

| Módulo | Presentación | Qué pide o enseña |
|---|---|---|
| Alimentación | La que ya tiene | Se queda como está |
| Finanzas | Enseñar + una pregunta | Enseña cuentas y gastos; pregunta si hay una cuenta principal |
| Mercado | Enseñar | Cómo armar la lista y que se cuenta solo lo que falta |
| Hábitos | Enseñar | Qué es un hábito bueno, y que lo que dejo también tiene su lugar |
| Ánimo | Enseñar | Cómo marcar el cielo, y que el diario es opcional |
| La casa | Enseñar | Qué se repite cada tanto y cómo se pone la fecha |
| El almanaque | Enseñar | Qué toca hoy y de dónde sale |
| La estantería | Enseñar | Cómo agregar algo y en qué repisa va |
| Salud | Pedir lo mínimo | Solo la fecha de nacimiento, para lo que lo necesite |
| La mensajería | Enseñar | Ya tiene su ayuda («Qué le puedo decir»); puede bastar |

## Preguntas para decidir

1. ¿Tres pantallas por módulo, o una sola con lo más importante?
2. ¿Pedir datos al principio, o dejarlos para cuando el módulo los necesite?
3. ¿Se muestra al agregar el módulo desde la Tienda, o la primera vez que se abre?

## Lo que no cambia

Los datos que se piden se guardan en el celular, igual que el resto. Ninguna presentación manda nada a internet ni pide
claves.

## Cambio propuesto: sin Tienda, y todos los módulos en Inicio

**Pedido el 28 de diciembre de 2026, después de la propuesta de arriba.** Propuesta, sin programar.

- **Se quita la Tienda** de la barra de abajo.
- **Todos los módulos aparecen en Inicio desde el principio**, sin tener que agregarlos.
- **La primera vez que se toca un módulo**, se abre su vista de «Cómo funciona» (la que hoy muestra la Tienda) antes de entrar.
  Después, se entra directo. Esa vista se puede volver a ver desde Ajustes.

### Lo que hay que decidir antes de programarlo

1. **La descarga.** Hoy cada módulo se baja al agregarlo, y eso es lo que lo hace liviano y lo deja listo sin internet
   ([11](11-por-piezas.md)). Si todos aparecen de entrada, hay que decidir: ¿se bajan todos al abrir la app por primera vez,
   o cada uno la primera vez que se toca?
2. **Sin internet.** Un módulo que no se ha bajado no abre hasta tener internet, y hay que decir eso en la vista.
3. **Lo que pasa con Quitar.** Hoy se puede quitar un módulo para liberar espacio. Sin Tienda, ¿se quita desde Ajustes?
4. **Los precios.** Si algún día hay módulos de pago ([02](02-modulos.md)), la Tienda es donde se compran. Quitarla
   ahora significa que ese lugar hay que crearlo después, o dejarlo en Ajustes.

Lo que se conserva: la copia de seguridad, los datos de cada módulo y la vista de «Cómo funciona», que pasa de la Tienda
a la primera vez que se abre el módulo.

**Respuesta a la pregunta 1 (28 de diciembre de 2026, UTC):** la descarga va después de leer «Cómo funciona»: en esa vista
aparece un botón para descargar el módulo. Así, nada se baja hasta que la persona lo pide.

**Decidido (28 de diciembre de 2026, UTC):** cada módulo se descarga la primera vez que se toca, desde su «Cómo funciona».
Así la app queda liviana y el código nuevo baja solo cuando hace falta. Sigue por decidir: qué pasa sin internet (pregunta 2)
y cómo se quita un módulo sin la Tienda (pregunta 3).

**Decidido (28 de diciembre de 2026, UTC):**
- **Sin internet:** si se toca un módulo que todavía no se ha descargado y no hay conexión, la app avisa que hace falta
  internet, y deja el botón de descargar para cuando vuelva la conexión.
- **Quitar un módulo:** se hace desde Ajustes, en la parte general de la app o desde los ajustes del propio módulo.
