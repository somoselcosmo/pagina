# Salud en cuatro partes (0.36.0)

El 1 de enero de 2027 pedí enfocarnos en mejorar Salud, y que tenga cuatro partes: **Cómo voy, Registros, Sueño e Info.** Vi el boceto, pedí
cambiar la animación del sueño y el historial, y dije «Dale, me gusta». **Está programado, en la rama y no en `main`.** El boceto se borró y
sigue en el historial de Git. Falta la segunda entrega: [los otros artículos de Info](#lo-que-falta).

## Las cuatro partes

| Parte | Qué tiene | De dónde viene |
|---|---|---|
| **Cómo voy** | Si estoy en mejor forma, la carrera, el sueño y las medidas. Se suman «Semana por semana», la meta, mi plan y lo de la comida | Eso estaba en Moverme |
| **Registros** | Escribo a mano qué ejercicio hice. Si tengo una meta de peso, están mis medidas. Debajo, todo lo anotado, día por día | Nueva. Reemplaza a Moverme |
| **Sueño** | Lo de Dormir ([40](40-el-sueno.md), [42](42-dormir-es-un-habito.md)), con [otra animación y otro historial](#sueño) | Dormir |
| **Info** | Artículos cortos, tipo enciclopedia | Nueva |

Médico sigue arriba a la derecha, igual. «Medirme» ahora se llama **Pulso y fuerza**, y se abre desde Registros y desde Cómo voy.

**La moneda «Anotar»** lleva a escribir en Registros. En Sueño, anota la noche.

## Registros

- **Un solo campo,** y escribo como hablo: «Caminé 40 minutos ayer, sentadillas 3 de 12 con 20 kilos». Debajo sale lo que entendió, antes
  de guardar.
- **Cualquier ejercicio, con el nombre que yo le ponga:** «Pilates» queda como Pilates. Antes quedaba como «Otra cosa».
- **Minutos, series, repeticiones, kilos o kilómetros.** Solo los minutos suman para la meta de la semana.
  Lo que va sin minutos cuenta como un día de ejercicio.
- **Varias cosas de una vez,** cada una en su día: «Troté 20 minutos y ayer nadé una hora». Se guardan y se deshacen juntas.
- **Si no dije cuánto, me lo pide.** Lo que no entiende no lo inventa: no sale en la lista. El peso se anota en Alimentación, y lo dice.
- **Lo escrito a medias no se pierde** si cambio de pantalla. Si cierro la app, sí.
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
  más atrás. Antes solo se veían las últimas siete.
    - Un **+** marca el día sin noche: se toca y se anota. También se corrigen las viejas.
    - Las noches grises no llegaron a mi meta.
    - Toco una noche y la luna de arriba cuenta esa. También se puede arrastrar el dedo.
    - Dice el promedio y cuánto cambió frente al tiempo de antes.
- **Antes de dormir,** la luna está por salir. Con «Me voy a dormir» se apaga la luz, igual que hoy.
- **Al corregir una noche, en «Qué te ayuda» y en Cómo voy** también hay barras en vez del cuerpo tapado.

## Info

- **Cada artículo** tiene la respuesta al comienzo, un cuadro «En corto», un índice, enlaces a otros artículos y sus fuentes, con número.
- **Lo mío al lado:** en «Cuánto hay que dormir» sale cuánto duermo yo.
- **Hay un buscador,** que también busca dentro de cada artículo. Todo funciona sin internet, menos abrir una fuente.
- **Los textos son propios.** No se copian de Wikipedia ni de otra página. Los números salen de fuentes oficiales, y cada artículo dice cuándo se revisó.
- **No dice qué tengo ni qué tomar,** y dice cuándo hablar con el médico.
- **Hay tres escritos:** cuánto hay que dormir, cuánto ejercicio hacer y el pulso en reposo. Solo salen los que ya están.

## Cómo quedó por dentro

- **Lo escrito se entiende en el celular,** en `salud/entender.ts`, sin inteligencia artificial y sin internet. Usa lo mismo que Anotar para los
  números y los días (`base/dicho.ts`) y para reconocer el ejercicio (`modulos/ejercicio.ts`).
- **Los datos pasan a la versión 3** apenas se guarda un ejercicio con nombre o con series. Una app anterior no los abre, en vez de borrarles eso.
  Sin nada de eso, siguen en la 1 o la 2.
- **La cuenta de la luna** pasó de Almanaque a `modulos/luna.ts`: la usan los dos.
- **Los artículos** están en `salud/info/articulos.ts`. Una prueba revisa que cada enlace y cada fuente existan.

## Lo que falta

1. **Ocho artículos:** dormirse a la misma hora, café y pantallas, la siesta, hacer fuerza, descansar entre días, medirse la cintura, el músculo
   y la grasa, y cómo usar el metro. Cada uno con sus fuentes oficiales.
2. **Repasar los textos con alguien de salud** antes de que la use otra persona.

## Qué se probó

En un celular simulado de 320, 360 y 390 de ancho, claro y oscuro, con letra grande y con el teclado abierto: escribir, corregir, borrar y
deshacer, el cronómetro, el historial, los artículos y «atrás». También más de 30 maneras de escribir un ejercicio. No se ha probado en un celular de verdad.

## Qué reviso yo

1. **En Registros** escribo lo de hoy como me salga. ¿Lo entendió? Si no, le mando la frase a Claude.
2. **Con el teclado afuera,** ¿se ve «Guardar»?
3. **En Sueño,** ¿me gusta la luna? Toco otras noches en el historial y voy semanas atrás.
4. **En Info,** ¿los artículos se entienden y son del largo que quiero?
5. **El cronómetro** quedó al final de Registros. ¿Lo uso, o se puede quitar?

## Fuentes

Se leyeron en los extractos del buscador. Están en cada artículo, en `src/modulos/salud/info/articulos.ts`.
Horas de sueño: [CDC](https://www.cdc.gov/sleep/about/index.html) y [su informe](https://www.cdc.gov/mmwr/volumes/65/wr/mm6506a1.htm).
Ejercicio: [OMS](https://iris.who.int/server/api/core/bitstreams/1ef147b4-c184-4053-a9c7-6f8461ab3ef3/content).
Pulso: [MedlinePlus](https://medlineplus.gov/spanish/ency/article/003399.htm).
