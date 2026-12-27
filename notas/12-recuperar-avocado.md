# Alimentación es Avocado

**Decidido el 23 de diciembre de 2026:** Alimentación es **la misma app Avocado**. Su código se
copia y se pega, sin agregarle funciones. Si no es lo mismo, no quiero nada.

**Desde el 26 de diciembre de 2026** tiene algo nuevo, porque yo dije que empezáramos: [la Cocina](25-la-cocina.md), con las
recetas y el menú de la semana. Es un botón más en la barra de abajo. Todo lo demás sigue siendo Avocado tal cual.

**Desde la 0.21.0,** porque yo lo pedí, la tarjeta del agua sale solo si siembro [ese hábito](19-habitos.md#el-agua-es-un-hábito-0210).

## Cómo llegamos aquí

| Versión | Qué pasó |
|---|---|
| 0.3.0 | Tenía otro diseño. Escogí recuperar ocho cosas de Avocado |
| 0.4.0 | Solo el diario se parecía. La sentí muy diferente y tosca |
| 0.5.0 | Claude volvió a escribir las pantallas para que se parecieran, y les puso cosas nuevas. Una era empezar sin meta: por eso, en mi celular, el aguacate no se llenaba |
| **0.6.0** | El código de Avocado, copiado archivo por archivo |

## Cómo va

**Está en `main` desde el 23 de diciembre de 2026**, con la versión 0.7.0. Esa trae también
[Finanzas revisada completa](13-finanzas-completa.md).

- **La meta sale sola** al terminar la bienvenida: con mi peso, mi altura, mi edad, el ejercicio
  que hago y lo que quiero lograr.
- **El aguacate se llena** con cada comida.
- Son 43 archivos de Avocado 0.6.1. En 38 no cambió ni una letra. En los otros cinco cambiaron
  unos pocos renglones: dónde se guardan los datos, quién maneja el botón «atrás», de dónde sale la barra de abajo, para que
  tenga [la Cocina](25-la-cocina.md), y desde la 0.21.0, el agua, en Hoy y en Ajustes.
- Si alguien cambia la copia, una prueba falla y no se publica. Si un día mejoro Avocado, se
  vuelve a copiar con una sola orden.

**Lo único distinto es cómo vive dentro de la app:**

| Qué | Cómo queda |
|---|---|
| Mis datos | Se guardan con los de Finanzas, y van en la misma copia de seguridad |
| El botón «atrás» del celular | Desde Hoy vuelve a Inicio. En Avocado, sale de la app |
| Claro u oscuro | Es uno solo para toda la app |
| Al abrirla | Crece desde la tarjeta de Inicio, y su aguacate sale del de la tarjeta. Al volver, regresa ([14](14-mismo-estilo.md)) |

**Lo que se fue, porque Avocado no lo tiene:** la lista de 507 alimentos (vuelve la de Avocado,
de 113), las tablas de comidas para Excel, empezar sin dar el peso, anotar el peso de otro día y
la flecha para volver a Inicio.

## Mis datos

- **Lo que anoté en la 0.5.0 se queda.** Si no había puesto mis datos, la primera vez sale la
  bienvenida. Al terminarla, las comidas siguen ahí.
- **Para traer lo de Avocado:** allá, Ajustes → **Guardar una copia**. Aquí, en la bienvenida,
  **Restaurar una copia**, y escojo ese archivo. Queda lo de la copia en vez de lo que había.
- **Para tener las dos cosas juntas:** en los Ajustes de la app, **Escoger un archivo** →
  **Agregar lo que falta**.
- Avocado no se toca: sigue en su página, con sus datos.

## Cómo se probó

| Prueba | Resultado |
|---|---|
| Fotos de las dos apps con los mismos toques y los mismos datos: 66 pantallas en tres tamaños, en claro, en oscuro y con letra grande | Las 198 salen iguales |
| Lo que dice Hoy en los últimos 21 días, y la copia que saca cada una | Iguales |
| Mi caso: comidas anotadas en la 0.5.0, sin meta, y llega esta versión | Pide los datos, pone la meta sola y el aguacate se llena |
| Celulares simulados: 148 pruebas, como en Cloudflare y como en GitHub Pages | Pasan |
| Cuentas, guardado y colores: 277 pruebas | Pasan |
| Teclado abierto, en 5 celulares simulados | No tapa los botones |
| Pasar de la 0.5.0 a esta, y devolverse | Los datos quedan idénticos, también sin internet |
| Un año de datos en un celular 6 veces más lento | Cada toque se ve en una décima de segundo, más o menos, y queda guardado en menos de un cuarto |

En las fotos se perdona lo que nadie alcanza a ver: hasta 3 de 255 en un color, y cuatro
pixeles un poco más distintos en el borde de una curva.

Los datos de prueba son inventados. **No se ha probado** en un celular de verdad ni en Safari.

## Qué reviso yo

1. ¿Es la misma? Si algo se ve o se siente distinto, lo digo.
2. ¿La meta salió sola y el aguacate se llena?
3. ¿Mis datos de Avocado llegaron completos?

## Antes de que la use otra persona

Avocado se hizo solo para mí. Le falta esto, que ya estuvo programado en versiones anteriores:

- **El permiso para guardar datos de salud**, y que se pueda usar sin dar el peso
  ([05](05-privacidad-y-seguridad.md)).
- **Solo mayores de 18.** Avocado deja entrar desde los 14 ✅.
- **Nuestra lista de alimentos.** La de Avocado tiene valores aproximados, y algunos vienen del
  ICBF: con esa no se puede vender. La de 507 quedó guardada en [`alimentos/`](../alimentos/LEEME.md).

## Qué cuidar antes de vender

- **El nombre Avocado no conviene para vender.** En la App Store hay al menos seis apps de comida
  que empiezan por esa palabra, y tres cuentan calorías ✅. En Inicio y en la Tienda el módulo se
  llama Alimentación, pero la bienvenida y los ajustes copiados dicen Avocado.
- **El aguacate sí se puede quedar, con cuidado.** Se dibujó para mi app, pero otra para contar
  calorías, Foodly, tiene un aguacate de mascota ✅. No se pueden parecer.
- **La letra se puede usar.** Se llama Nunito, y su licencia permite llevarla dentro de una app
  que se vende, con dos condiciones: incluir la licencia y no vender la letra sola ✅.
- **Falta comparar las pantallas** ❓ con las de Fitia, que fue la referencia de Avocado, y con
  las de esas otras apps. Claude solo pudo leer sus descripciones, no ver sus fotos.

## Qué sigue

1. La pruebo en mi celular.
2. Digo si algo no es igual.

## Fuentes
- Avocado: su [código](https://github.com/somoselcosmo/fitness-) y su [bitácora](https://github.com/somoselcosmo/fitness-/blob/main/notas/bitacora.md)
- La comparación de antes, con las ocho cosas: [esta nota en la versión 0.5.0](https://github.com/somoselcosmo/pagina/blob/984550c/notas/12-recuperar-avocado.md)
- Apps que cuentan calorías y se llaman Avocado: [Avocado food tracker keto](https://apps.apple.com/us/app/avocado-food-tracker-keto/id6800365850) · [Photo Calorie Counter](https://apps.apple.com/co/app/avocado-photo-calorie-counter/id1595415564) · [Calorie & Goal Tracker](https://apps.apple.com/co/app/avocado-calorie-goal-tracker/id6739069296)
- Las otras tres: [Swipe, Cook, Eat](https://apps.apple.com/co/app/avocado-swipe-cook-eat/id6756034022) · [Nutrition Coach](https://apps.apple.com/us/app/avocado-nutrition-coach/id6739501608) · [Nutrition & Fitness](https://apps.apple.com/us/app/avocado-nutrition-fitness/id1587727223)
- [Foodly](https://apps.apple.com/co/app/foodly-contador-de-calor%C3%ADas/id6752808976)
- Letra: [Nunito](https://github.com/googlefonts/nunito) y su licencia, la SIL Open Font License 1.1
