# Salud en cuatro partes (boceto)

El 1 de enero de 2027 pedí enfocarnos en mejorar Salud, y que tenga cuatro partes: **Cómo voy, Registros, Sueño e Info.** El boceto está en
`bocetos/salud-cuatro/`, con datos inventados y sin conectar a la app. **No está programado:** falta que lo vea y diga «dale, prográmalo».

## Las cuatro partes

| Parte | Qué tiene | De dónde viene |
|---|---|---|
| **Cómo voy** | Lo de hoy: si estoy en mejor forma, la carrera, el sueño y las medidas. Se suma «Semana por semana» | Esas semanas estaban en Moverme |
| **Registros** | Escribo a mano qué ejercicio hice. Si tengo una meta de peso, están mis medidas. Debajo, todo lo anotado, día por día | Nueva. Reemplaza a Moverme |
| **Sueño** | Lo de Dormir ([40](40-el-sueno.md), [42](42-dormir-es-un-habito.md)), con [otra animación y otro historial](#sueño) | Dormir |
| **Info** | Artículos cortos, tipo enciclopedia | Nueva |

Médico sigue arriba a la derecha, igual.

## Registros

- **Un solo campo,** y escribo como hablo: «Caminé 40 minutos ayer, sentadillas 3 de 12 con 20 kilos». Debajo sale lo que entendió, antes
  de guardar.
- **Cualquier ejercicio, con el nombre que yo le ponga:** «Pilates» queda como Pilates. Hoy la app lo guarda como «Otra cosa».
- **Minutos, series, repeticiones, kilos o kilómetros.** Solo los minutos suman para la meta de la semana.
- **Las medidas** salen si tengo una meta de peso, la de Alimentación o la que diga en Salud. También se escriben en el mismo campo: «cintura 88».
  Sin meta, dice para qué sirve ponerla.
- **El cronómetro** y **Pulso y fuerza** quedan al final, más pequeños.

## Sueño

Vi el primer boceto el 1 de enero y escribí: «Me gusta, pero no me convence la animación de sueño ni el historial». Claude entendió que hablaba
del historial de Sueño, no del cuaderno de Registros. El cuerpo tapado con la cobija sale de todo Sueño.

- **La noche es una luna.** Sale de detrás de las montañas a la hora en que me duermo y cruza el cielo. Cada punto del camino es una hora.
    - Si dormí 7 horas o más, alcanza a ponerse. Si dormí menos, se queda arriba.
    - El cielo aclara según la hora en que desperté, y la luna tiene la forma que de verdad tuvo esa noche (la cuenta ya está en Almanaque).
    - Se toca para verla otra vez. Con el movimiento apagado, sale de una vez el final.
- **El historial** tiene una barra por noche: arriba, cuando me dormí; abajo, cuando desperté. Se ven 7 noches o 4 semanas, con flechas para ir
  más atrás. Hoy solo se ven las últimas siete.
    - Las noches grises no llegaron a mi meta.
    - Toco una noche y la luna de arriba cuenta esa. También se puede arrastrar el dedo.
    - Dice el promedio y cuánto cambió frente al tiempo de antes.
- **Antes de dormir,** la luna está por salir. Con «Me voy a dormir» se apaga la luz, igual que hoy.
- **Al corregir una noche, en «Qué te ayuda» y en Cómo voy** también hay barras en vez del cuerpo tapado.
- **Al programarlo:** quitar lo que ya no se use de `sueno/noche.ts`, cambiar lo que sale en Inicio, y dejar corregir noches de hace más de una semana.

## Info

- **Cada artículo** tiene la respuesta al comienzo, un cuadro «En corto», un índice, enlaces a otros artículos y sus fuentes, con número.
- **Lo mío al lado:** en «Cuánto hay que dormir» sale cuánto duermo yo.
- **Hay un buscador,** que también busca dentro de cada artículo. Todo funciona sin internet, menos abrir una fuente.
- **Los textos son propios.** No se copian de Wikipedia ni de otra página. Los números salen de fuentes oficiales, y cada artículo dice cuándo se revisó.
- **No dice qué tengo ni qué tomar,** y dice cuándo hablar con el médico.
- **En el boceto hay tres escritos:** cuánto hay que dormir, cuánto ejercicio hacer y el pulso en reposo. Otros ocho son solo el título.

## Propuestas de Claude, sin decidir

1. El cronómetro se queda, pero más escondido. También se puede quitar.
2. La primera tanda de Info son los once del boceto. Después, de a pocos, como las recetas.
3. Para programarlo: primero las cuatro partes con Registros, y después Info completo.

## Fuentes

Se leyeron en los extractos del buscador. Están en cada artículo, en `bocetos/salud-cuatro/articulos.ts`.
Horas de sueño: [CDC](https://www.cdc.gov/sleep/about/index.html) y [su informe](https://www.cdc.gov/mmwr/volumes/65/wr/mm6506a1.htm).
Ejercicio: [OMS](https://iris.who.int/server/api/core/bitstreams/1ef147b4-c184-4053-a9c7-6f8461ab3ef3/content).
Pulso: [MedlinePlus](https://medlineplus.gov/spanish/ency/article/003399.htm).
