# Salud: cómo va a funcionar

**La idea ya está escogida** y la primera pantalla, dibujada. Falta que yo diga si el estilo me gusta
([decisión 47](07-decisiones-abiertas.md)). No hay nada programado.

## Lo que ya dije

- Se llama **Salud** y es el módulo que sigue ([decisión 39](07-decisiones-abiertas.md)).
- **El ejercicio se queda.** Mover el cuerpo es salud, y así el módulo no es solo para cosas del médico.
- **Alimentación tiene que tener en cuenta el ejercicio que anote.** La meta sigue los días que de verdad me moví
  ([decisión 42](07-decisiones-abiertas.md)).
- Puede ser un módulo diferente, más informativo.
- Es solo para mí, y las pesas van después.
- **Lo de poner dónde me duele parece mucho una aplicación infantil.**
- **Vamos con la idea nueva:** estar en mejor forma que hace un mes ([decisión 46](07-decisiones-abiertas.md)).

Lo demás son propuestas de Claude.

## Qué falló en el primer boceto

Juntaba muchas cosas sin una idea que las uniera, y se veía infantil. Cosa por cosa:

| Lo que tenía | Qué haría Claude |
|---|---|
| Anotar el ejercicio, la meta y la conexión con Alimentación | **Se queda** |
| El muñeco con curitas | **Fuera.** Un dolor se escribe en un renglón, con su fecha |
| El corazón con cara y tenis | **Fuera** |
| La tira con ejercicio, sueño, comida y ánimo | **Fuera.** Eran cuatro cosas sueltas, y anotar el sueño todos los días cansa |
| El pastillero, las citas y los datos de emergencia | **Una lista sencilla,** sin dibujos |
| La hoja para el médico | **Se queda,** y llevaría también lo que me mido |

El código de ese boceto sigue en `bocetos/salud/`, para aprovechar lo del ejercicio.

## La idea: ¿estoy en mejor forma que hace un mes?

Todo el módulo contesta esa pregunta, en tres pasos:

1. **Me muevo.** Anoto el ejercicio y sigo mi meta de la semana. Cada vez me cuenta qué le hace eso al cuerpo, con fuentes
   oficiales: una sola sesión ya ayuda a dormir mejor y calma la ansiedad ese mismo día 🔎.
2. **Me mido.** Una vez al mes y sin aparatos. El celular lleva el tiempo y la cuenta.
3. **Veo qué cambió.** Cada medida contra la mía de antes, y al lado lo que hice. Por ejemplo: «Tu pulso bajó de 78 a 72. Ese
   mes te moviste 11 horas».

### Qué me mediría

| Medida | Cómo | Qué muestra |
|---|---|---|
| **Pulso en reposo** | Toco la pantalla con cada latido, después de descansar 10 minutos | Lo normal es de 60 a 100, y en deportistas de 40 a 60 🔎. Con el ejercicio tiende a bajar 🔎 |
| **Piernas** | Cuántas veces me paro de una silla en 30 segundos | Fuerza y aguante. La prueba es del CDC de Estados Unidos, que la usa con personas mayores 🔎 |
| **Abdomen** | Cuánto aguanto en plancha | Fuerza y aguante ❓ |
| **Cintura** | Con un metro | Puede cambiar aunque el peso siga igual ❓ |
| **Peso** | Sale de Alimentación | Ya se anota allá |

- **Me comparo conmigo,** no con los demás.
- **No dice si estoy enfermo.** Si un número se sale de lo normal, dice que lo hable con el médico.
- **Primero pregunta** si el médico me pidió no hacer esfuerzo. Si algo duele o me mareo, se para.

### La primera pantalla

Está dibujada, con datos inventados y sin conectar a la app, en `bocetos/salud-2/`. Se arma con
`node bocetos/salud-2/armar.mjs`.

- **Arriba, la respuesta:** «Sí, en tres de cuatro».
- **Después, una carrera contra mí:** yo de hace un mes, yo de esta semana y la raya de la meta en 150 minutos. Lo largo de
  cada estela son los minutos. Los días quietos, el cuerpo se para. Al tocarla se repite.
- **Abajo, las cuatro medidas:** cada una con dos trazos en la misma escala. Arriba, hace un mes; abajo, hoy.
- **El estilo:** gris grafito, una letra seria (Archivo) y un cuerpo hecho de líneas, sin cara de muñeco. Lo único rojo es el
  corazón, que late al ritmo de mi pulso.

Se probó con toques simulados en tres tamaños de pantalla, de día y de noche: 283 comprobaciones y ninguna falla. Falta verla en
un celular de verdad.

### Otras dos ideas que no van

| Idea | Lo bueno | Lo malo |
|---|---|---|
| **El entrenador:** me dice qué hacer hoy y me guía con un cronómetro | Sirve mientras hago ejercicio, no solo después | Es mucho más trabajo: rutinas, dibujos y cuidado con las lesiones |
| **La carpeta médica:** remedios, citas, exámenes y vacunas | Todo en un solo lugar | Se usa muy de vez en cuando, y el ejercicio queda suelto |

Del entrenador se puede tomar una sola cosa: un cronómetro para usar mientras me muevo.

## La regla: cada cosa se anota una sola vez

| Lo que anoto | Dónde | Quién más lo usa | ¿Ya hay con qué? |
|---|---|---|---|
| Ejercicio | Salud o Hábitos: lo marco en uno y queda en los dos | **Alimentación**, para mi meta. **El almanaque**, en la hoja del día | En parte: así trabaja el agua desde la 0.21.0, que está en otra rama. Lo de Alimentación es nuevo |
| Peso | Alimentación | Salud | Sí, en [la cartelera](17-la-cartelera.md) |
| Suplementos | Alimentación | Salud, para la hoja del médico | No: hoy Alimentación no los deja ver |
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

**Decidido:** se empieza con la **B**, y la **C** se suma cuando haya datos.

### Cómo trabajaría la B

1. Un día cuenta si me moví 20 minutos o más ❓, o si marqué el hábito de hacer ejercicio.
2. Mira las últimas cuatro semanas. Si no cuadra con lo que dije, lo muestra en la tarjeta de Alimentación.
3. **La meta la cambio yo,** con un toque. Nunca cambia sola.
4. **No anotar no es lo mismo que no moverse.** Si una semana está vacía, primero pregunta cuál de las dos fue.
5. El mismo día la tarjeta lo reconoce: «Hoy te moviste 45 minutos. Ya está en tu meta».
6. No toca la meta si la puse a mano, ni si dije «Todos los días y trabajo físico», porque ahí también cuenta mi trabajo.
7. Los mínimos de Avocado siguen: 1.200 kcal para mujeres y 1.500 para hombres.

## Para que sea informativo sin inventar

- **Mi meta de movimiento** empieza en 150 minutos por semana, que es lo mínimo que recomienda la OMS para adultos, si el
  ejercicio es moderado 🔎. La puedo cambiar.
- **Cuenta lo que pasó junto,** no que una cosa causó la otra.
- **Si faltan datos, lo dice.** Un día sin anotar no vale cero.
- **No dice qué tengo ni qué tomar.** Eso le toca al médico ([05](05-privacidad-y-seguridad.md#alimentación-con-cuidado)).

## Lo que no puede hacer

- **Contar pasos ni leer el reloj.** Android solo les da esos datos a las apps hechas para Android, y esta es una página
  🔎. El ejercicio lo anoto yo.
- **Sonar a la hora exacta de un remedio** con la app cerrada ([el aviso](23-el-almanaque.md#el-aviso)). Para eso, la alarma
  del celular.
- **Llevar una cruz roja.** Ese símbolo está protegido por la Ley 875 de 2004 🔎.

## Mis datos

Son **datos de salud**, los más delicados. Se quedan en el celular, y van en la misma copia que mando a Drive. Antes de que la
use otra persona, Salud tiene que pedir permiso aparte ([05](05-privacidad-y-seguridad.md)).

## El orden

1. ~~Escoger la idea.~~ Hecho.
2. **Una sola pantalla.** Está dibujada: falta que yo diga si el estilo me gusta ([decisión 47](07-decisiones-abiertas.md)).
3. **El boceto completo.** Se programa cuando yo diga «dale».

## Al programarlo

- El ejercicio y Hábitos trabajan como el agua en la 0.21.0, que todavía no está en `main`. Hay que empezar desde ahí.
- Lo de la meta va en la tarjeta de Alimentación, por fuera de Avocado.
- Poder cambiar o borrar lo que ya anoté.
- Qué dice la primera pantalla si todavía no me he medido, si empeoré o si esta semana voy en cero.
- Que el letrero de la meta no choque con el cuerpo de hace un mes, cuando ese mes me moví más.
- La letra Archivo pesa 92 KB: recortarla. Es de uso libre, y su licencia está en `bocetos/salud-2/letra/`.
- Que Alimentación deje ver los suplementos, para la hoja del médico.
- El número de emergencias se tiene que poder cambiar: el 123 es el número único del país (Decreto 4366 de 2006) 🔎, pero
  sirve solo donde esté habilitado 🔎.

**Para después:** rutinas y pesas con series, medidas como la presión, exámenes y vacunas, y el botiquín.

## Fuentes

- Ejercicio por semana: [OMS, directrices sobre actividad física](https://iris.who.int/server/api/core/bitstreams/1ef147b4-c184-4053-a9c7-6f8461ab3ef3/content) y [su resumen](https://www.who.int/es/news-room/fact-sheets/detail/physical-activity)
- Calorías de las pulseras: [Stanford, 2017](https://med.stanford.edu/news/all-news/2017/05/fitness-trackers-accurately-measure-heart-rate-but-not-calories-burned.html) y [el estudio](https://pubmed.ncbi.nlm.nih.gov/28538708/)
- Calcular con la comida y el peso: [Sanghvi y otros, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4515869)
- Datos de salud del celular: [Android, Health Connect](https://developer.android.com/health-and-fitness/health-connect/comparison-guide)
- El 123: [Decreto 4366 de 2006, Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=22391) y [la CRC, sobre dónde funciona](https://www.crcom.gov.co/es/noticias/comunicado-prensa/crc-recuerda-las-medidas-para-garantizar-las-comunicaciones-durante)
- La cruz roja: [Ley 875 de 2004, Senado](http://www.secretariasenado.gov.co/senado/basedoc/ley_0875_2004.html)
- El pulso en reposo: [MedlinePlus](https://medlineplus.gov/spanish/ency/article/003399.htm), y [cómo lo baja el ejercicio](https://pubmed.ncbi.nlm.nih.gov/30513777/), un estudio de 2018
- La prueba de la silla: [CDC](https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-30Sec-508.pdf)
- Lo que hace una sola sesión: [CDC](https://www.cdc.gov/physical-activity-basics/health-benefits/adults.html)
