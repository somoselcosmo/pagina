# Qué recuperar de Avocado

Comparación del 22 de diciembre de 2026 entre Avocado (0.6.1) y Alimentación (0.3.0). A Avocado
no se le cambió nada.

**Qué quiero:** que Alimentación recupere el diseño y el trabajo que ya tenía Avocado. Primero
escojo de esta lista y después se programa.

**Cómo se comparó:** Claude leyó el código de las dos y les tomó fotos a las mismas pantallas,
con los mismos datos inventados, en claro y en oscuro ✅. Las cuentas ya dan igual en las dos
([10](10-entrega-2.md)). Lo que cambia es cómo se ven y cómo se usan.

## Lo que conviene recuperar

| N.º | En Avocado | En la app nueva |
|---|---|---|
| 1 | Un aguacate que se va llenando, con lo que me queda en la semilla | Un número grande y una fila de baldosas |
| 2 | Verdes de aguacate, letra redonda y tarjetas redondeadas, también en modo oscuro | Azul, letra recta y bloques planos |
| 3 | Un dibujo para cada comida, el agua y los suplementos, y una llama con los días seguidos | Las comidas van solo con texto |
| 4 | Un comienzo paso a paso: una pregunta por pantalla y, al final, la meta con «Cómo la calculamos» | El permiso y después una hoja larga con todas las preguntas |
| 5 | Ruedas para escoger la fecha, la altura y el peso | Campos para escribir y botones − y + |
| 6 | El saludo con mi nombre | No pide el nombre, ni lo trae de Avocado |
| 7 | Progreso en una sola pantalla: el peso, tres cifras a la vista y las calorías | Progreso y Peso van en pantallas aparte |
| 8 | Tres botones abajo: Hoy, Progreso y Ajustes. Cada comida tiene su «+» | Cinco botones, con «Anotar» en el medio |

**Recomendación de Claude:** recuperar las ocho. Son las que hacen que se reconozca como mi
app, y ninguna choca con lo que la nueva ya sabe hacer.

**Se corrige de una vez:** en Avocado yo había decidido que «Todos» no pusiera los alimentos
recientes arriba. La nueva los pone.

## Lo que la nueva hace mejor y se queda

| Qué | Por qué |
|---|---|
| 507 alimentos, cada uno con su fuente | Avocado tiene 113, aproximados, y algunos valores vienen del ICBF: con esa lista no se puede vender |
| El permiso de datos de salud, y solo para mayores de 18 | Avocado no pide permiso y deja entrar desde los 14 años. Para vender hace falta ([05](05-privacidad-y-seguridad.md)) |
| Usarla sin dar el peso | Avocado pide todos los datos para empezar |
| Una sola copia con Finanzas, y tablas para Excel | La copia de Avocado va por su lado, y no saca tablas |
| Anotar el peso de otro día | Avocado solo deja anotar el de hoy |
| «Copiar lo de ayer» dice qué va a copiar | En Avocado se ve después de copiarlo |

## Cómo quedan juntas

1. Primero va el permiso, con el estilo de Avocado, y después las preguntas, una por pantalla.
   Quien no quiera dar sus datos escribe la meta a mano.
2. La rueda del peso lleva arriba «Hoy», «Ayer» y «Otro día».
3. El nombre es opcional y se queda en el celular, como todo lo demás.
4. Arriba queda la flecha para volver a Inicio, y la lista de alimentos se abre desde Ajustes.
5. La letra redonda suma unos 39 KB a la descarga 🧮.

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

1. Escojo: «recupera las ocho», o digo cuáles no.
2. Claude hace solo la pantalla del diario y me la muestra con datos inventados.
3. Si me gusta, sigue con las demás.
4. Se repiten todas las pruebas y se corrige el aviso «Hay una versión nueva», que hoy empuja la
   pantalla hacia abajo.
5. Pasa a `main` cuando yo lo diga.

## Fuentes
- Avocado: su código y su [bitácora](https://github.com/somoselcosmo/fitness-/blob/main/notas/bitacora.md)
- Apps que cuentan calorías y se llaman Avocado: [Avocado food tracker keto](https://apps.apple.com/us/app/avocado-food-tracker-keto/id6800365850) · [Photo Calorie Counter](https://apps.apple.com/co/app/avocado-photo-calorie-counter/id1595415564) · [Calorie & Goal Tracker](https://apps.apple.com/co/app/avocado-calorie-goal-tracker/id6739069296)
- Las otras tres: [Swipe, Cook, Eat](https://apps.apple.com/co/app/avocado-swipe-cook-eat/id6756034022) · [Nutrition Coach](https://apps.apple.com/us/app/avocado-nutrition-coach/id6739501608) · [Nutrition & Fitness](https://apps.apple.com/us/app/avocado-nutrition-fitness/id1587727223)
- [Foodly](https://apps.apple.com/co/app/foodly-contador-de-calor%C3%ADas/id6752808976)
- Letra: [Nunito](https://github.com/googlefonts/nunito) y su licencia, la SIL Open Font License 1.1
