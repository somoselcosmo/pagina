# Recuperar el diseño de Avocado

**Decidido el 22 de diciembre de 2026:** Alimentación recupera las ocho cosas de la lista de
abajo.

**El 23 cambió la manera.** Vi el diario nuevo (0.4.0) y lo sentí muy diferente de Avocado, y
tosco: con pocas animaciones. Por eso ahora las pantallas de Avocado **se copian**, con sus
movimientos.

## Cómo va

**Las ocho están programadas (versión 0.5.0), en la rama.** Pasan a `main` cuando yo diga
«pásalo a main».

| Qué | Estado |
|---|---|
| Hoy, Agregar, Progreso con el peso, Ajustes y el comienzo paso a paso | Copiados de Avocado |
| Las ruedas para la fecha, la altura y el peso | Copiadas de Avocado |
| Los movimientos | Copiados de Avocado, y ahora también en Inicio, la Tienda y Finanzas |
| La letra y las formas de Inicio, la Tienda y Finanzas | Siguen como estaban. Lo decido yo (la 20 de [07](07-decisiones-abiertas.md)) |

**Lo que no es igual a Avocado, a propósito:**
- La lista de alimentos es la nueva: 507, cada uno con su fuente.
- Arriba está la flecha para volver a Inicio.
- La copia de seguridad guarda todos los módulos, y hay tablas para abrir en Excel.
- La meta también se puede escribir a mano, sin dar el peso ni la edad.
- «Copiar lo de ayer» dice qué va a copiar.
- El peso se puede anotar para otro día.
- En un celular pequeño, los nombres largos bajan de renglón en vez de cortarse, y los botones
  son un poco más grandes.

**Lo que se quitó por ahora:** la pantalla que pedía permiso para guardar mis datos de salud. Es
propuesta de Claude: Avocado no la tiene y hoy solo la uso yo. **Vuelve antes de que la use otra
persona** ([05](05-privacidad-y-seguridad.md)).

### Qué se mueve

| Qué | Cómo |
|---|---|
| Abrir un módulo | Crece desde la tarjeta que toqué, y al volver se va por donde vino |
| Las hojas de abajo | Suben al abrir y bajan al cerrar |
| Cambiar de semana o de mes | Lo nuevo entra por el lado de la flecha |
| El aguacate y las barras | Se llenan |
| Los números | Cuentan hasta el valor nuevo |
| Las gráficas | Las barras suben una tras otra, y la línea del peso se dibuja |
| Los avisos | Se asoman y se van |
| Los botones | Se hunden un poco al tocarlos |

Son cortos: casi todos duran menos de un segundo. Si en el celular está prendido «reducir
movimiento», no se mueve nada.

### Qué se arregló de paso

- Si entraba por primera vez tocando «Anotar», el botón «atrás» del celular no hacía nada la
  primera vez.
- «Hay una versión nueva» empujaba la pantalla y uno podía tocar otro botón. Ahora sale abajo,
  encima de los botones, y nada se corre.
- En pantallas pequeñas, o con la letra grande, algunos textos se montaban y algunas palabras
  se partían.

### Cómo se probó

| Prueba | Resultado |
|---|---|
| Cuentas, guardado y colores: 326 pruebas | Pasan |
| Celulares simulados: 162 pruebas, como en Cloudflare y como en GitHub Pages | Pasan |
| Los mismos datos aquí y en Avocado | Los mismos números, y el mismo saludo |
| Pantallas de 320 a 412 de ancho, acostado, con letra grande y con nombres larguísimos | Nada se corta ni se monta, y los botones son grandes para el dedo |
| Los movimientos, y sin ellos con «reducir movimiento» | Nada se queda a medias |
| Abrir y cerrar 144 hojas en un celular lento | Ninguna se quedó pegada |
| Teclado abierto, en 5 celulares simulados | No tapa los botones |
| Pasar de la 0.2.0, la 0.3.0 o la 0.4.0 a esta, y devolverse | Los datos quedan idénticos, también sin internet |
| Contraste y nombres para el lector de pantalla | Sin fallas graves |

Los datos de prueba son inventados. **No se ha probado** en un celular de verdad ni en Safari.

### Qué reviso yo

1. ¿Ya se siente como Avocado? ¿Qué le falta?
2. ¿Los movimientos se sienten bien, o alguno cansa?
3. ¿Se lee bien en mi celular, en claro y en oscuro?
4. ¿Anoto una comida con una sola mano?

## De dónde salió la lista

Es una comparación del 22 de diciembre entre Avocado (0.6.1) y Alimentación (0.3.0). A Avocado
no se le cambió nada. Claude leyó el código de las dos y les tomó fotos a las mismas pantallas,
con los mismos datos inventados, en claro y en oscuro ✅. Las cuentas ya daban igual en las dos
([10](10-entrega-2.md)). Lo que cambiaba era cómo se ven y cómo se usan.

## Las ocho cosas

| N.º | En Avocado | En la app nueva (0.3.0) |
|---|---|---|
| 1 | Un aguacate que se va llenando, con lo que me queda en la semilla | Un número grande y una fila de baldosas |
| 2 | Verdes de aguacate, letra redonda y tarjetas redondeadas, también en modo oscuro | Azul, letra recta y bloques planos |
| 3 | Un dibujo para cada comida, el agua y los suplementos, y una llama con los días seguidos | Las comidas van solo con texto |
| 4 | Un comienzo paso a paso: una pregunta por pantalla y, al final, la meta con «Cómo la calculamos» | El permiso y después una hoja larga con todas las preguntas |
| 5 | Ruedas para escoger la fecha, la altura y el peso | Campos para escribir y botones − y + |
| 6 | El saludo con mi nombre | No pide el nombre, ni lo trae de Avocado |
| 7 | Progreso en una sola pantalla: el peso, tres cifras a la vista y las calorías | Progreso y Peso van en pantallas aparte |
| 8 | Tres botones abajo: Hoy, Progreso y Ajustes. Cada comida tiene su «+» | Cinco botones, con «Anotar» en el medio |

**Se corrige de una vez:** en Avocado yo había decidido que «Todos» no pusiera los alimentos
recientes arriba. La nueva los pone.

## Lo que la nueva hace mejor y se queda

| Qué | Por qué |
|---|---|
| 507 alimentos, cada uno con su fuente | Avocado tiene 113, aproximados, y algunos valores vienen del ICBF: con esa lista no se puede vender |
| El permiso de datos de salud, y calcular la meta solo desde los 18 | Avocado no pide permiso y deja entrar desde los 14 años. El permiso está quitado mientras solo la uso yo ([05](05-privacidad-y-seguridad.md)) |
| Usarla sin dar el peso | Avocado pide todos los datos para empezar |
| Una sola copia con Finanzas, y tablas para Excel | La copia de Avocado va por su lado, y no saca tablas |
| Anotar el peso de otro día | Avocado solo deja anotar el de hoy |
| «Copiar lo de ayer» dice qué va a copiar | En Avocado se ve después de copiarlo |

## Cómo quedan juntas

1. El comienzo es el de Avocado: una pregunta por pantalla. Quien no quiera dar sus datos
   escribe la meta a mano.
2. Debajo de la rueda del peso están «Hoy», «Ayer» y «Otro día».
3. El nombre es opcional y se queda en el celular, como todo lo demás.
4. Arriba queda la flecha para volver a Inicio. La lista completa de alimentos está en
   «Agregar».
5. Con la letra redonda, los dibujos y las pantallas copiadas, Alimentación pasa de 179 a
   275 KB (medido).

## Qué cuidar antes de vender

- **El nombre Avocado no conviene para vender.** En la App Store hay al menos seis apps de comida
  que empiezan por esa palabra, y tres cuentan calorías ✅. El módulo se sigue llamando
  Alimentación.
- **El aguacate sí se puede quedar, con cuidado.** Se dibujó para mi app, pero otra para contar
  calorías, Foodly, tiene un aguacate de mascota ✅. No se pueden parecer.
- **La letra se puede usar.** Se llama Nunito, y su licencia permite llevarla dentro de una app
  que se vende, con dos condiciones: incluir la licencia y no vender la letra sola ✅.
- **Falta comparar las pantallas** ❓ con las de Fitia, que fue la referencia de Avocado, y con
  las de esas otras apps. Claude solo pudo leer sus descripciones, no ver sus fotos.

## Qué sigue

1. Digo «pásalo a main» y la pruebo en mi celular.
2. Digo qué cambio. Claude lo pule y se repiten todas las pruebas.
3. Decido si Inicio, la Tienda y Finanzas toman también la letra y las formas (la 20 de
   [07](07-decisiones-abiertas.md)).

## Fuentes
- Avocado: su código y su [bitácora](https://github.com/somoselcosmo/fitness-/blob/main/notas/bitacora.md)
- Apps que cuentan calorías y se llaman Avocado: [Avocado food tracker keto](https://apps.apple.com/us/app/avocado-food-tracker-keto/id6800365850) · [Photo Calorie Counter](https://apps.apple.com/co/app/avocado-photo-calorie-counter/id1595415564) · [Calorie & Goal Tracker](https://apps.apple.com/co/app/avocado-calorie-goal-tracker/id6739069296)
- Las otras tres: [Swipe, Cook, Eat](https://apps.apple.com/co/app/avocado-swipe-cook-eat/id6756034022) · [Nutrition Coach](https://apps.apple.com/us/app/avocado-nutrition-coach/id6739501608) · [Nutrition & Fitness](https://apps.apple.com/us/app/avocado-nutrition-fitness/id1587727223)
- [Foodly](https://apps.apple.com/co/app/foodly-contador-de-calor%C3%ADas/id6752808976)
- Letra: [Nunito](https://github.com/googlefonts/nunito) y su licencia, la SIL Open Font License 1.1
