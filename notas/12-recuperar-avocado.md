# Recuperar el diseño de Avocado

**Decidido el 22 de diciembre de 2026:** Alimentación recupera las ocho cosas de la lista de
abajo. Va por partes: primero la pantalla del diario y, si me gusta, las demás.

## Cómo va

| Qué | Estado |
|---|---|
| **El diario:** el aguacate, los dibujos, la llama, el saludo y los tres botones de abajo | Programado (versión 0.4.0), en `main` desde el 23 de diciembre. **Me toca probarlo** |
| Los verdes y la letra redonda, en todas las pantallas de Alimentación | Programado |
| Mi nombre: llega de Avocado, y se escribe o se quita en Ajustes | Programado |
| Agregar un alimento: el acomodo de Avocado, sin los recientes arriba | Falta |
| Progreso, con el peso en la misma pantalla | Falta |
| El comienzo paso a paso | Falta |
| Las ruedas para la fecha, la altura y el peso | Falta |
| Inicio, la Tienda y Finanzas | Lo decido después de ver el diario (la 20 de [07](07-decisiones-abiertas.md)) |

**Lo que no es igual a Avocado, a propósito:**
- Arriba está la flecha para volver a Inicio, al lado del saludo.
- La meta se cambia tocándola ahí mismo.
- «Copiar lo de ayer» dice qué va a copiar.

### Cómo se probó

| Prueba | Resultado |
|---|---|
| Cuentas, guardado y colores: 326 pruebas | Pasan |
| Celulares simulados: 150 pruebas, como en Cloudflare y como en GitHub Pages | Pasan |
| Los mismos datos aquí y en Avocado | Los mismos números, y el mismo saludo |
| Pantallas de 320 a 412 de ancho, acostado, con letra grande, en claro y en oscuro | Nada se corta, y los botones son grandes para el dedo |
| Teclado abierto, en 5 celulares simulados | No tapa los botones |
| Pasar de la versión publicada a esta, y devolverse | Los datos quedan idénticos, también sin internet |

Los datos de prueba son inventados. **No se ha probado** en un celular de verdad ni en Safari.

### Qué reviso yo del diario

1. ¿Se siente como Avocado? ¿Qué le falta?
2. ¿Se lee bien en mi celular, en claro y en oscuro?
3. ¿Anoto una comida con una sola mano?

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
5. Con la letra redonda y los dibujos, Alimentación pasa de 179 a 231 KB (medido).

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

1. Pruebo el diario en mi celular. Digo qué cambio, o «me gusta, sigue con las demás».
2. Claude hace las que faltan y corrige el aviso «Hay una versión nueva», que hoy empuja la
   pantalla hacia abajo.
3. Se repiten todas las pruebas.
4. Pasan a `main` cuando yo lo diga.

## Fuentes
- Avocado: su código y su [bitácora](https://github.com/somoselcosmo/fitness-/blob/main/notas/bitacora.md)
- Apps que cuentan calorías y se llaman Avocado: [Avocado food tracker keto](https://apps.apple.com/us/app/avocado-food-tracker-keto/id6800365850) · [Photo Calorie Counter](https://apps.apple.com/co/app/avocado-photo-calorie-counter/id1595415564) · [Calorie & Goal Tracker](https://apps.apple.com/co/app/avocado-calorie-goal-tracker/id6739069296)
- Las otras tres: [Swipe, Cook, Eat](https://apps.apple.com/co/app/avocado-swipe-cook-eat/id6756034022) · [Nutrition Coach](https://apps.apple.com/us/app/avocado-nutrition-coach/id6739501608) · [Nutrition & Fitness](https://apps.apple.com/us/app/avocado-nutrition-fitness/id1587727223)
- [Foodly](https://apps.apple.com/co/app/foodly-contador-de-calor%C3%ADas/id6752808976)
- Letra: [Nunito](https://github.com/googlefonts/nunito) y su licencia, la SIL Open Font License 1.1
