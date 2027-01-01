# Salud (0.23.0)

**Está en `main` desde el 27 de diciembre de 2026.** Quedó como el boceto que vi, con los cambios de
[abajo](#qué-cambió-del-boceto). El 30 de diciembre se [revisó completa](#la-revisión-0322): lo que se arregló es la 0.32.2.

**Desde la 0.33.0** tiene también [Dormir y Tu cuerpo](40-el-sueno.md), y lo que dice esta nota ya está al día con eso.
**Desde la 0.36.0** son [cuatro partes](43-salud-en-cuatro.md): Moverme pasó a ser Registros, y sus semanas y lo de la comida están en Cómo voy.

## Qué es

Contesta una sola pregunta: **¿estoy en mejor forma que hace un mes?** Para eso me muevo, me mido una vez al mes y veo qué
cambió. Es solo para mí, y me compara conmigo, no con los demás.

1. **Cómo voy.** Contesta en letras grandes: «Sí, en dos de tres». Debajo corro contra mí de hace un mes, hasta la raya de
   la meta, y están el sueño y las tres medidas. Toco una y salen todos sus meses, qué muestra y de dónde sale.
2. **Moverme.** Escojo qué voy a hacer y prendo el cronómetro, que sigue contando aunque cierre la app. Debajo está lo de cada
   semana, y ahí corrijo o anoto lo que me faltó.
3. **Anotar** (la moneda). Escojo qué hice y llevo el cuerpo con el dedo hasta los minutos. Digo qué día fue. También anoto lo que dormí.
4. **Medirme** (al final de Cómo voy). Una vez al mes y sin aparatos: me lleva [paso a paso](#cómo-se-toma-cada-medida). Puedo saltarme una,
   repetirla o hacer solo esa. Si quedó a medias, dice cuáles me faltan y sigue desde ahí.
5. **Médico** (arriba a la derecha).
   - **Las citas** se escriben como se dicen: «Odontología el jueves a las 3».
   - **Lo que tomo** se marca con un toque. Me dice cuántas quedan y cuándo se están acabando.
   - **Lo que he sentido** es un renglón, con su fecha.
   - **En una emergencia:** mi sangre, mis alergias, mi EPS y a quién avisar. Toco el teléfono y llama.
   - **La hoja para llevar** se arma sola con todo eso y mis medidas. Le pongo mis preguntas, y se comparte o se imprime.
6. **En [Inicio](29-inicio.md)** dice cuánto llevo en la semana, y si hoy o mañana tengo una cita. No dice con quién, porque Inicio lo ve
   cualquiera que esté al lado.

**El estilo:** gris grafito, una letra seria (Archivo) y un cuerpo hecho de líneas, sin cara. Lo único rojo es el corazón. En
todas partes se compara igual: el trazo delgado y gris es de hace un mes, y el grueso, de hoy.

## La revisión (0.32.2)

Pedí revisar todo Salud: había un error al medirse, y no se entendía qué era la meta de 150.

| Qué estaba mal | Cómo quedó |
|---|---|
| **La primera vez, la prueba de la silla cerraba la pantalla** al terminar la cuenta de 3 segundos. Buscaba el dibujo de la vez pasada, y no había. Estaba así desde la 0.22.0 ✅ | Se hacen las cuatro de corrido. Las pruebas no lo vieron porque siempre empezaban con meses de datos: ahora hay una que empieza de cero |
| **«Meta, 150 min» parecía de latidos.** Salía sin título, al lado de un cuerpo con el corazón rojo y justo encima del pulso | Son **minutos de ejercicio en toda la semana**, lo mínimo que recomienda la OMS 🔎. Ahora la carrera tiene su título, «Tu ejercicio», y dice «Meta de la semana: 150 minutos» |
| **Los números no decían qué eran** | La primera vez, cada uno se explica: «Son latidos por minuto. En reposo, lo normal en un adulto es de 60 a 100» 🔎. Si el pulso se sale de ahí, dice que lo repita y, si siempre sale así, que lo hable con el médico |
| **Si la medición quedaba a medias,** decía «te mides otra vez en un mes» | Dice cuáles faltan, con un botón que sigue desde ahí. A quien solo se midió el pulso y la cintura no le pide más: son las que no piden fuerza |
| **«Mejor» y «peor» salían por diferencias muy pequeñas** | Los [márgenes](#cuándo-dice-que-mejoré) son más anchos |
| **La palabra «meta» era de tres cosas:** el ejercicio, la comida y los días del plan | La de la comida ahora dice «tu meta de comida» |
| **En la silla había que tocar «más» muchas veces** | También se corre una regla con el dedo, como en la cintura |
| Un aviso podía tapar el botón de empezar a medirse | Sale arriba |

Lo que cambió, se quitó o entró después está en [40](40-el-sueno.md#qué-se-queda-y-qué-se-va-de-salud).

## Cómo se toma cada medida

| Medida | Cómo | Qué muestra |
|---|---|---|
| **Pulso en reposo** | Al despertar, sin salir de la cama 🔎, tres mañanas seguidas. Pongo dos dedos en el cuello y toco la pantalla con cada latido, por 30 segundos | Lo normal es de 60 a 100, y en deportistas de 40 a 60 🔎. Con el ejercicio tiende a bajar 🔎 |
| **Pararme de una silla** | Las veces que me paro en 30 segundos. Los pies van en el piso, la espalda recta y las manos cruzadas en los hombros. Cuento en voz alta y el celular suena al final: si ya iba de la mitad para arriba, esa cuenta 🔎 | Fuerza y aguante de las piernas. La prueba es del CDC de Estados Unidos, que la usa con personas mayores 🔎 |
| **Aguantar en plancha** | El celular va en el piso, y lo toco cuando paro. Avisa cuando paso lo de hace un mes | Cuánto aguantan el abdomen y la espalda. Un estudio con 84 adultos la encontró confiable 🔎 |
| **Cintura** y [otras zonas](40-el-sueno.md#tu-cuerpo-en-vez-de-solo-la-cintura) | Con un metro. La cintura, justo encima del hueso de la cadera y después de botar el aire 🔎 | Puede cambiar aunque el peso siga igual ❓ |

- **Antes de empezar avisa:** si el médico me pidió no hacer esfuerzo, las dos de fuerza no las hago. Y que pare si algo me duele,
  me mareo o me falta el aire.
- **El pulso no se daña** si se me pasa un latido o toco dos veces. Si hay muy pocos, pide repetir y no inventa un número.
- **La pantalla se queda prendida** mientras corre una medida. Si se apagara, el celular no sonaría.
- **No dice si estoy enfermo.** Si el pulso siempre se sale de lo normal, dice que lo hable con el médico.

### Cuándo dice que mejoré

Medir a mano no es exacto, y el cuerpo cambia de un día a otro. Una diferencia pequeña no quiere decir nada. Estos márgenes son
de Claude 🧮, y en la 0.32.2 se hicieron más anchos:

| Medida | Es «casi igual» si cambió hasta | Por qué |
|---|---|---|
| Pulso | 4 latidos | En 92.457 adultos, una de cada cinco personas tuvo una semana en la que cambió 10 o más 🔎 |
| Silla | 2 veces | En un estudio, menos de 2,5 no se distingue del error, y a la segunda sale mejor solo por haber ensayado 🔎 |
| Plancha | El 15 %, y por lo menos 5 segundos | En un estudio con otra forma de plancha, el error fue de unos 13 segundos 🔎 |
| Cintura | 2 centímetros | Al medirse uno mismo, el error va de 0,2 a 1,9 🔎 |

- **Si empeoré, lo dice:** «En una sí, en dos no», o «Esta vez no».
- **Solo compara lo que medí las dos veces,** cada una con la suya más cercana a un mes antes. Tienen que haber pasado 20 días,
  y si fue más de un mes, dice cuánto. Si no hay con qué, dice «En un mes te cuento».
- **Para la meta, todos los minutos valen lo mismo,** suaves o duros. Es más fácil de entender, aunque la OMS habla de 150
  minutos moderados o 75 vigorosos 🔎. La meta empieza en 150 y la puedo cambiar.

## El ejercicio y la comida

Alimentación ya pregunta cuántos días a la semana **voy a hacer** ejercicio, y con eso calcula la meta ✅. O sea que ya me da
esas calorías, haga el ejercicio o no. Un ejemplo (persona inventada: hombre, 30 años, 1,70 m, 70 kg, quiere mantener su peso):

| Lo que hace | Su meta |
|---|---|
| Dijo que iba a hacer 3 a 5 días | 2.507 kcal |
| De verdad hace 1 o 2 | 2.224 kcal |
| **Le sobran cada día** | **283 kcal:** cerca de un kilo de más al mes 🧮 |

**Por eso la meta sigue los días que de verdad me moví** ([decisión 42](07-decisiones-abiertas.md)). No le suma lo que quemé
hoy, porque contaría doble. Además, lo quemado es muy aproximado: en un estudio de Stanford, la mejor de siete pulseras se
equivocaba en un 27 % 🔎.

1. Un día cuenta si me moví 20 minutos o más ❓, o si marqué el hábito de hacer ejercicio.
2. Mira las últimas cuatro semanas completas. Si por lo menos tres no cuadran con lo que dije, lo dice Inicio, y se
   contesta en Moverme.
3. **La meta la cambio yo,** con un toque. Si toco «Dejarla», no vuelve a preguntar en cuatro semanas.
4. **No anotar no es lo mismo que no moverse.** Si una semana está vacía, primero pregunta cuál de las dos fue.
5. El mismo día lo reconoce, en Moverme: «Hoy te moviste 45 minutos. Tu meta de comida ya cuenta con eso».
6. No toca la meta si la puse a mano, ni si dije «Todos los días y trabajo físico», porque ahí también cuenta mi trabajo.
7. Los mínimos de Avocado siguen: 1.200 kcal para mujeres y 1.500 para hombres. Por dentro, Avocado no cambió.

## Qué usa de los otros módulos

Cada cosa se anota una sola vez. Si alguno no está, Salud sirve igual y no muestra esa parte.

| Módulo | Qué pasa |
|---|---|
| Hábitos | Si siembro uno de hacer ejercicio, lo marco allá o en Salud y es [una sola cuenta](19-habitos.md#el-ejercicio-también-es-uno-solo-0230). Si ya lo tenía, lo uno en «Cambiar» |
| Alimentación | Le deja ver mis días de ejercicio, para la meta. Y mira mi peso y mis suplementos, para la hoja del médico |
| El almanaque | Muestra el ejercicio que hice, cuándo me toca medirme y que tengo una cita, con su hora y sin decir con quién. Si tengo prendido [su aviso](23-el-almanaque.md#el-aviso), también lo dice ahí |
| Mercado | Lo que se está acabando se pide con un toque. Cuando lo compro allá, Salud pregunta si suma las nuevas |
| Finanzas | Lo que costó una cita o un remedio queda allá, si yo quiero. Dice «Cita médica» o «Droguería», no con quién ni qué |

## Qué cambió del boceto

| Qué | Por qué |
|---|---|
| Cada cosa que tomo dice cuántas van al día | Para saber cuándo se acaba lo que se toma más de una vez |
| Contar cuántas quedan se puede apagar | Unas gotas o un jarabe no se cuentan |
| Una cita también se arregla con el dedo: el día, la hora y dónde es | Por si lo escrito no se entendió |
| Todo se puede corregir, borrar y deshacer | En el boceto no |
| Al salir de una cita, y hasta dos días después, pregunta si costó algo | Solo si tengo Finanzas |
| El corazón descansa si nadie toca la pantalla, y en Inicio está quieto | Para no gastar batería |
| La letra pesa 51 KB, y no 92 | Se le quitó lo que no se usa. Su licencia está en `src/modulos/salud/letra/` |

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| El cronómetro no anota menos de un minuto, y con más de cinco horas pregunta cuánto fue | Casi seguro se quedó prendido |
| «Se está acabando» es que queda para cinco días o menos 🧮 | Da tiempo de comprar |
| La hoja lleva lo que sentí en los últimos 90 días | Lo de antes ya no ayuda |
| Las citas no se repiten solas | Un control casi nunca cae el mismo día. Si escribo «cada mes», me lo dice |
| Si solo hay una semana o dos anotadas, corro contra esa | Para no esperar un mes a que haya carrera |

## Lo que no hace

- **No dice qué tengo ni qué tomar.** Eso le toca al médico ([05](05-privacidad-y-seguridad.md#alimentación-con-cuidado)).
- **No cuenta pasos ni lee el reloj.** Android solo les da esos datos a las apps hechas para Android, y esta es una página 🔎.
- **No suena a la hora de un remedio** con la app cerrada ([el aviso](23-el-almanaque.md#el-aviso)). Para eso, la alarma del
  celular.
- **No se ve con el celular bloqueado.** Lo de una emergencia hay que ponerlo también en los ajustes del celular: Android lo
  muestra sin desbloquearlo, y el camino cambia según la marca 🔎. La app lo dice.
- **No lleva una cruz roja.** Ese símbolo está protegido por la Ley 875 de 2004 🔎.
- **No tiene botón para llamar al 123.** Es el único del país (Decreto 4366 de 2006) 🔎, pero sirve solo donde esté habilitado 🔎.

## Mis datos

Son **datos de salud**, los más delicados. Se quedan en el celular, y van en la misma copia que mando a Drive. Antes de que la
use otra persona, Salud tiene que pedir permiso aparte ([05](05-privacidad-y-seguridad.md)).

## Para después

- Rutinas, y pesas con series ([decisión 44](07-decisiones-abiertas.md)).
- Sacar la meta de comida de mi propio peso: con lo que comí y lo que cambió se ve cuánto gasto de verdad. Hay que anotar todas
  las comidas y pesarse seguido, por lo menos un mes.
- Que el celular cuente solo las veces que me paro de la silla, apretado contra el pecho. Hay que probar si se puede.
- Medidas como la presión, exámenes, vacunas y el botiquín.

## Qué cambió en lo demás

- **La Tienda** tiene un módulo más. Inicio vacío sigue con ocho dibujos.
- **El almanaque** pone a su hora lo que cuelga otro módulo, si la trae.
- **«Deshacer», en toda la app:** si algo volvió a cambiar después, solo devuelve su parte y se queda lo nuevo.
- **Por dentro,** lo que usan varios quedó en un solo lugar: entender lo que escribo, decir la hora, anotar lo que costó y
  que la pantalla no se apague. La casa, El almanaque y Ánimo se ven y funcionan igual.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa:** 511 pruebas en celulares simulados, 30 de ellas solo de Salud, y 1.780 de cuentas, guardado y colores.
  Pasan todas.
- **Las pantallas,** de 320 a 412 puntos de ancho y con el celular acostado, de día y de noche, con la letra grande y con
  textos larguísimos.
- **El teclado** no tapa ningún campo, botón ni aviso de lo que falta.
- **Sin internet:** anotar ejercicio y una cita, y guardar la copia.
- **Actualizar desde la 0.20.0,** la que está publicada: los datos de los otros ocho módulos quedan idénticos. Devolverse
  tampoco daña nada, y lo de Salud sigue guardado.
- **Que lo demás siga igual:** 329 fotos de Inicio, la Tienda, los Ajustes y los otros ocho módulos, contra las de la 0.21.0,
  también después de tocar casi todos los botones de su primera pantalla. Solo cambia lo que tenía que cambiar: el número de la
  versión, las novedades, la Tienda y el «Agregar otro módulo» de Inicio.

A Avocado por dentro no se le cambió nada.

## Qué reviso yo

1. **Medirme de verdad:** ¿suena y vibra al terminar? ¿La pantalla se queda prendida? ¿Es cómodo contar los latidos con el dedo?
2. ¿El cronómetro sigue bien con la pantalla apagada?
3. ¿La respuesta de «Cómo voy» se siente justa?
4. Con una cita de verdad: ¿entendió cómo la escribí? ¿La hoja le sirve al médico?
5. ¿Compartir e imprimir la hoja abren lo que espero?
6. Lo de la 0.32.2: ¿las medidas se hacen de corrido, sin que se cierre? ¿Se entiende qué es la meta y qué quiere decir
   cada número?

## Cómo se escogió la idea

- **El primer boceto no me gustó** ([decisión 45](07-decisiones-abiertas.md)). Juntaba muchas cosas sin una idea que las
  uniera, y se veía infantil: un muñeco con curitas y un corazón con cara. Quedaron el ejercicio y la hoja para el médico. Está
  en el historial del repositorio, en el cambio `5855872`.
- **Otras dos ideas que no fueron:** un entrenador que me dice qué hacer hoy (es mucho más trabajo) y una carpeta médica (se usa
  muy de vez en cuando, y el ejercicio queda suelto). Del entrenador quedó el cronómetro.

## Fuentes

- Ejercicio por semana: [OMS, directrices sobre actividad física](https://iris.who.int/server/api/core/bitstreams/1ef147b4-c184-4053-a9c7-6f8461ab3ef3/content) y [su resumen](https://www.who.int/es/news-room/fact-sheets/detail/physical-activity)
- Calorías de las pulseras: [Stanford, 2017](https://med.stanford.edu/news/all-news/2017/05/fitness-trackers-accurately-measure-heart-rate-but-not-calories-burned.html) y [el estudio](https://pubmed.ncbi.nlm.nih.gov/28538708/)
- Calcular con la comida y el peso: [Sanghvi y otros, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4515869)
- Datos de salud del celular: [Android, Health Connect](https://developer.android.com/health-and-fitness/health-connect/comparison-guide)
- La información de emergencia con el celular bloqueado: [Motorola](https://help.motorola.com/hc/1792/11/global/es-us/CGT2002042918.html), [Samsung Colombia](https://www.samsung.com/co/support/mobile-devices/galaxy-s10-how-can-you-add-medical-information-to-the-lock-screen)
- El 123: [Decreto 4366 de 2006, Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=22391) y [la CRC, sobre dónde funciona](https://www.crcom.gov.co/es/noticias/comunicado-prensa/crc-recuerda-las-medidas-para-garantizar-las-comunicaciones-durante)
- La cruz roja: [Ley 875 de 2004, Senado](http://www.secretariasenado.gov.co/senado/basedoc/ley_0875_2004.html)
- El pulso en reposo: [MedlinePlus](https://medlineplus.gov/spanish/ency/article/003399.htm), y [cómo lo baja el ejercicio](https://pubmed.ncbi.nlm.nih.gov/30513777/), un estudio de 2018
- El pulso, al despertar: [Asociación Americana del Corazón](https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse) y [Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/fitness/expert-answers/heart-rate/faq-20057979)
- Cuánto cambia cada medida sin que pase nada: [el pulso](https://pmc.ncbi.nlm.nih.gov/articles/PMC7001906/) (Quer y otros, 2020), [la silla](https://pubmed.ncbi.nlm.nih.gov/35592902/), [la plancha](https://scholarsarchive.byu.edu/etd/1845) y [la cintura](https://pmc.ncbi.nlm.nih.gov/articles/PMC4855335)
- Las del 30 de diciembre se leyeron en los extractos del buscador: desde donde trabaja Claude no se podían abrir esas páginas
- Cómo se toma el pulso: [Mayo Clinic](https://www.mayoclinic.org/es/healthy-lifestyle/adult-health/in-depth/how-to-take-pulse/art-20482581)
- La prueba de la silla: [CDC](https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-30Sec-508.pdf)
- La plancha: [un estudio de 2025](https://www.mdpi.com/2076-3417/15/5/2722) con 84 adultos de 18 a 62 años
- La cintura: [Penn State Health, con datos del CDC](https://prowellness.childrens.pennstatehealth.org/assessing-your-weight/)
- Qué tan duro es, según si puedo hablar: [CDC](https://www.cdc.gov/physical-activity-basics/measuring/)
- Lo que hace una sola sesión: [CDC](https://www.cdc.gov/physical-activity-basics/health-benefits/adults.html)
