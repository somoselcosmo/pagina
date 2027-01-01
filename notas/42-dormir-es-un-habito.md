# Dormir es un hábito (0.35.0)

Las noches que anoto en Salud llegan a Hábitos, a Anotar y a la cosecha. El 1 de enero de 2027 pedí «que los sueños lleguen a más partes de la
aplicación», y que si se crea el hábito, Dormir también cuente con él. «Acostarme temprano» ya se proponía en Hábitos, pero no hablaba con
Salud. Está en la rama y no en `main`. Desde la 0.36.0, Dormir se llama [Sueño](43-salud-en-cuatro.md).

## Cómo es

**En Hábitos.** Uno como «Dormir 7 horas», «Dormir mejor», «Acostarme temprano» o «Dormirme antes de las 11» se marca solo con la noche que
anoto en Salud. La app lo reconoce por el nombre y lo dice antes de sembrarlo; se puede apagar. Si falta la noche, al tocarlo pregunta a qué
hora me dormí y me desperté, y eso queda en Salud. Sirve también desde Inicio y desde el calendario del hábito.

**En Dormir.** Debajo de las noches sale cómo va mi hábito y cuántas noches lo cumplí. Si no tengo uno, lo crea con un toque. Si tengo uno
que marco a mano, lo une en vez de crear otro.

**En Anotar.** Entiende «anoche dormí de 11 a 6», «me acosté a las 11 y me levanté a las 6», «dormí 7 horas» y «me acosté a las 11». Si
falta una hora, pone la de siempre y lo dice. En la tarjeta se corrigen las dos horas.

**En la cosecha del mes.** «Dormiste bien», si alcancé mi meta seis de cada diez noches o más, «Tu mejor semana de sueño» y cuánto dormí cada noche.

## Las reglas

- **La noche cuenta para el día en que me despierto,** también en «Acostarme temprano». Así el de hoy se puede cumplir.
- **Cuánto quiero dormir es una sola meta.** Si siembro «Dormir 8 horas», la meta de Salud queda en 8, y si la cambio en Salud, cambia el
  nombre del hábito. Las dos pantallas lo dicen antes.
- **Lo que no dice el nombre sale de Salud:** «Dormir mejor» pide mi meta, y «Acostarme temprano», la hora en que tendría que dormirme para
  cumplirla.
- **Cada noche se mide con lo que pedía el hábito ese día.** Si cambio la meta, lo de antes no se pierde ni se gana.
- **Las noches de antes de sembrarlo no cuentan.** Las de un hábito que ya tenía y que se une, tampoco: se queda lo que marqué a mano.
- **Una noche corta no se cobra.** Hoy ya no se puede cumplir: no sale en «Falta», ni Inicio dice que me falta un hábito.
- **La noche se corrige en Salud.** En Hábitos, otro toque no la borra.
- **Sin Salud, el hábito se marca a mano,** como cualquiera. Si después la agrego, empieza a marcarse solo.
- **Una siesta no es la noche:** «dormí una siesta de 2 horas» no se anota sola.
- «Dormí mal», sin decir cuánto, sigue yendo a Ánimo. «Dormí mal, solo 4 horas» va a los dos.

## Qué se comparten

| Qué | De quién | Quién lo mira |
|---|---|---|
| Cuánto dormí y **a qué hora me dormí** (nuevo) | Salud | Hábitos, Ánimo y la cosecha |
| Cuánto quiero dormir, y antes de qué hora | Salud | Hábitos, Ánimo y la cosecha |
| Cómo se llaman mis hábitos de dormir, y si se marcan solos (nuevo) | Hábitos | Salud |

Cómo amanecí no sale de Salud. «Cómo funciona» de Hábitos y de Salud lo dice. En el código, lo que es de dormir y usan varios módulos está en
`src/modulos/dormir.ts`; lo demás va por [la cartelera](17-la-cartelera.md) y por los encargos.

## Lo que se dejó por fuera

- **Otra corazonada con el sueño** en la cosecha. Con el cielo ya la hace [Dormir y mi cielo](41-dormir-y-mi-cielo.md), todo el año. Con los
  hábitos se mordería la cola: dormir ahora es uno de ellos.
- **Las siestas.**
- **Dos hábitos que pidan horas distintas** («Dormir 7 horas» y «Dormir 8 horas»): cada uno se mide con su nombre, y la meta de Salud queda en
  la del último.

## Cómo se probó

En celulares simulados de 320, 360 y 412 puntos de ancho y acostado, en claro y en oscuro, con letra grande: sembrarlo, anotar la noche desde
Hábitos y desde Inicio, crearlo desde Dormir, deshacer y cambiar la meta. Y 33 frases en Anotar. No se ha probado en un celular de verdad.

## Qué reviso yo

1. **En Hábitos, Nuevo:** siembro «Dormir 7 horas». ¿Se entiende lo que dice «Se marca solo»?
2. **Toco la flor** sin haber anotado la noche. ¿Es fácil poner las dos horas?
3. **En Salud, Dormir:** ¿sale mi hábito debajo de las noches?
4. **En Anotar:** digo cómo dormí con mis palabras, también con el dictado. ¿Qué no entendió?
