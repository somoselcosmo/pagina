# Presentación de cada módulo

**Pedido el 28 de diciembre de 2026.** Propuesta, sin programar: primero se decide, después un boceto, y solo se programa cuando digas «dale, prográmalo».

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
