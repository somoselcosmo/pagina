# Salud: cómo va a funcionar

**Es una propuesta: no hay boceto ni nada programado.** Primero se define aquí qué lleva y cómo trabaja con los demás.

## Lo que ya dije

- Se llama **Salud** y es el módulo que sigue ([decisión 39](07-decisiones-abiertas.md)).
- **El ejercicio va adentro.** Mover el cuerpo es salud, y así el módulo no es solo para cosas del médico.
- **Alimentación tiene que tener en cuenta el ejercicio que anote.**
- Puede ser un módulo diferente, más informativo.

Lo que sigue son propuestas de Claude.

## La idea

**Salud junta lo que ya anoto y me cuenta cómo voy.** Los otros módulos llevan cada uno lo suyo. Este los mira y muestra
la foto completa. Solo pide lo que hoy no se anota en ninguna parte.

| Parte | Qué tiene |
|---|---|
| **Cómo voy** | Mi semana en cuatro cosas: cómo me moví, comí, dormí y me sentí. Ahí mismo anoto cuánto dormí |
| **Moverme** | Qué hice, cuánto tiempo, cómo quedé y mi meta de la semana |
| **Cuidarme** | Remedios, citas, lo que siento, la hoja para el médico y los datos de emergencia |

## La regla: cada cosa se anota una sola vez

| Lo que anoto | Dónde | Quién más lo usa | ¿Ya hay con qué? |
|---|---|---|---|
| Ejercicio | Salud o Hábitos: lo marco en uno y queda en los dos | **Alimentación**, para mi meta. **El almanaque**, en la hoja del día | En parte: así trabaja el agua desde la 0.21.0, que está en otra rama. Lo de Alimentación es nuevo |
| Sueño | Salud | Cómo voy | Nuevo |
| Comida y peso | Alimentación | Salud | Sí, en [la cartelera](17-la-cartelera.md) |
| Agua | Alimentación o Hábitos | Salud | Sí |
| Suplementos | Alimentación | Salud, para la hoja del médico | No: hoy Alimentación no los deja ver |
| Ánimo | Ánimo | Salud, **solo si yo lo prendo** | Sí |
| Citas | Salud | El almanaque: «Tienes una cita», sin decir de qué | Sí |
| Un remedio que se acaba | Salud | Mercado, con un toque mío | Sí, con un encargo |
| Lo que pagué por una cita o un remedio | Salud | Finanzas, con un toque mío | Sí, con un encargo |

Si alguno de los otros módulos no está, Salud sirve igual y no muestra esa parte.

## El ejercicio y la comida

**Cómo es hoy** ✅. Al comenzar, Alimentación pregunta cuántos días a la semana **voy a hacer** ejercicio, y con eso calcula
la meta. O sea que ya me da esas calorías, haga el ejercicio o no.

**Un ejemplo** (persona inventada: hombre, 30 años, 1,70 m, 70 kg, quiere mantener su peso; la cuenta es la de la app):

| Lo que hace | Su meta |
|---|---|
| Dijo que iba a hacer 3 a 5 días | 2.507 kcal |
| De verdad hace 1 o 2 | 2.224 kcal |
| **Le sobran cada día** | **283 kcal:** cerca de un kilo de más al mes 🧮 |

| Opción | Lo bueno | Lo malo |
|---|---|---|
| **A. Sumarle a la meta de hoy lo que quemé** | Se ve el mismo día | **Cuenta doble:** la meta ya trae ese ejercicio. Y lo quemado es muy aproximado: en un estudio de Stanford, la mejor de siete pulseras se equivocaba en un 27 % 🔎 |
| **B. Que la meta siga los días que de verdad me moví** ✔ | No cuenta doble, no brinca cada día, y Avocado queda igual por dentro | Se acomoda en semanas, no el mismo día |
| **C. Sacar la cuenta de mi propio peso** | La más precisa: con lo que comí y lo que cambió mi peso se ve cuánto gasto de verdad | Hay que anotar todas las comidas y pesarse seguido, por lo menos un mes |

**Recomendación:** empezar con la **B**, y sumar la **C** cuando haya datos.

### Cómo trabajaría la B

1. Un día cuenta si me moví 20 minutos o más ❓, o si marqué el hábito de hacer ejercicio.
2. Mira las últimas cuatro semanas. Si no cuadra con lo que dije, lo muestra en la tarjeta de Alimentación.
3. **La meta la cambio yo,** con un toque. Nunca cambia sola.
4. **No anotar no es lo mismo que no moverse.** Si una semana está vacía, primero pregunta cuál de las dos fue.
5. El mismo día la tarjeta lo reconoce: «Hoy te moviste 45 minutos. Ya está en tu meta».
6. No toca la meta si la puse a mano, ni si dije «Todos los días y trabajo físico», porque ahí también cuenta mi trabajo.
7. Los mínimos de Avocado siguen: 1.200 kcal para mujeres y 1.500 para hombres.

## Para que sea informativo sin inventar

- **Mi meta de movimiento** empieza en 150 minutos por semana, que es lo mínimo que recomienda la OMS para adultos 🔎. La
  puedo cambiar.
- **Cuenta lo que se nota:** «Las semanas que más te moviste, dormiste mejor». Dice que pasaron juntas, no que una causó la
  otra.
- **Si faltan datos, lo dice.** Un día sin anotar no vale cero.
- **No dice qué tengo ni qué tomar.** Eso le toca al médico ([05](05-privacidad-y-seguridad.md#alimentación-con-cuidado)).

## Lo que no puede hacer

- **Contar pasos ni leer el reloj.** Android solo les da esos datos a las apps hechas para Android, y esta es una página
  🔎. El ejercicio lo anoto yo.
- **Sonar a la hora exacta de un remedio** con la app cerrada ([el aviso](23-el-almanaque.md#el-aviso)). Para eso, la alarma
  del celular.

## Mis datos

Son **datos de salud**, los más delicados. Se quedan en el celular, y van en la misma copia que mando a Drive. Antes de que la
use otra persona, Salud tiene que pedir permiso aparte ([05](05-privacidad-y-seguridad.md)).

## El orden

1. **El boceto,** con las tres partes, para verlo completo.
2. **Primera entrega:** Cómo voy y Moverme, conectados con Alimentación y Hábitos. Es lo que se usa todos los días.
3. **Segunda entrega:** Cuidarme.

**Para después:** rutinas y pesas con series, medidas como la presión, exámenes y vacunas, y el botiquín.

## Por decidir

| N.º | Decisión | Recomendación |
|---|---|---|
| 41 | ¿Salud es el módulo que junta todo y me cuenta cómo voy? | Sí |
| 42 | ¿Cómo cuenta Alimentación el ejercicio? | La B, y más adelante la C |
| 43 | ¿Es solo para mí, o también para mi familia? | Solo para mí. Cambiarlo después es difícil |
| 44 | ¿Las pesas van desde el comienzo? | Después, a menos que vaya al gimnasio |

## Fuentes

- Ejercicio por semana: [OMS, directrices sobre actividad física](https://iris.who.int/server/api/core/bitstreams/1ef147b4-c184-4053-a9c7-6f8461ab3ef3/content)
- Calorías de las pulseras: [Stanford, 2017](https://med.stanford.edu/news/all-news/2017/05/fitness-trackers-accurately-measure-heart-rate-but-not-calories-burned.html) y [el estudio](https://pubmed.ncbi.nlm.nih.gov/28538708/)
- Calcular con la comida y el peso: [Sanghvi y otros, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4515869)
- Datos de salud del celular: [Android, Health Connect](https://developer.android.com/health-and-fitness/health-connect/comparison-guide)
