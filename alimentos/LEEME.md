# La base de alimentos

Esta es la base propia de la app: 507 alimentos y platos. Se puede vender con ella, porque no usa datos del ICBF ni de Avocado, y de cada alimento está escrito de dónde salió.

## De dónde sale cada dato

| Qué | Cuántos | De dónde |
|---|---|---|
| Alimentos sencillos: arroz, huevo, banano, leche… | 337 | USDA, el Departamento de Agricultura de Estados Unidos |
| Alimentos que el USDA no tiene, con uno muy parecido | 18 | USDA. En la app dicen «aproximado» y con cuál se compararon |
| Platos y preparaciones de aquí: bandeja, ajiaco, arepas, jugos… | 152 | Recetas propias: se suman sus ingredientes, que salen del USDA |

El USDA dice que sus datos son de dominio público (licencia CC0): se pueden usar, también para vender, sin pedir permiso. Pide que se diga de dónde salieron, y la app lo dice. Lo comprobé en su página: <https://fdc.nal.usda.gov/api-guide>.

> U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. fdc.nal.usda.gov

**Lo que es un cálculo propio, sin comprobar todavía:** las cantidades de las recetas, lo que queda servido y las porciones que no trae el USDA, como el peso de una arepa mediana. Hay que pesarlas en una cocina y que las revise un nutricionista antes de vender.

## Los archivos

| Archivo | Para qué | ¿Se edita a mano? |
|---|---|---|
| `sencillos.txt` | Cada alimento, con su número del USDA y sus porciones | Sí |
| `recetas.txt` | Cada plato, con sus ingredientes en gramos y lo que queda | Sí |
| `ingredientes.txt` | Los ingredientes de las recetas, con su número del USDA | Sí |
| `tabla-para-revisar.csv` | Todo junto, para abrir en Excel. Es la que se le entrega al nutricionista | No, se arma sola |
| `usda.csv` | Lo que se sacó de los archivos oficiales del USDA | No, se arma sola |
| `leer.mjs`, `calcular.mjs`, `armar.mjs`, `sacar-del-usda.mjs` | Los programas que hacen las cuentas | No |

La lista queda en `alimentos.json`, que también se arma solo. **Desde la versión 0.6.0 la app no la usa:** Alimentación es Avocado tal cual, con su propia lista. Esta queda guardada aquí por si más adelante hace falta.

## Cómo cambiar algo

1. Cambia el renglón en `sencillos.txt` o en `recetas.txt`. Arriba de cada archivo está explicado cómo se escribe.
2. Corre `npm run alimentos`. Hace las cuentas, revisa todo y, si algo no cuadra, dice qué es y no guarda nada.

Si agregas un número del USDA que no se había usado, primero hay que bajar sus archivos. Las instrucciones están al comienzo de `sacar-del-usda.mjs`.

## Cómo se revisó

- Los datos del USDA se sacaron dos veces, con dos programas distintos, y dieron lo mismo.
- En cada alimento, las calorías cuadran con sus proteínas, carbohidratos, grasas y alcohol.
- En cada receta, no queda más peso del que entra ni se evapora más agua de la que hay.
- Las porciones marcadas como del USDA están de verdad en su lista.
- Las recetas se compararon con platos parecidos que el USDA sí tiene. Es solo una comparación: no se cambió ninguna para que diera igual.

| Plato, calorías en 100 g | Receta propia | Plato parecido del USDA |
|---|---|---|
| Tamal de pollo y cerdo | 177 | 174, tamal (168067) |
| Papa rellena | 191 | 185, papa rellena de Puerto Rico (2710138) |
| Arroz con leche | 150 | 146, arroz con leche de restaurante (168063) |
| Sopa de mondongo | 74 | 74, sopa de callo (168069) |
| Ceviche de camarón | 104 | 99, cóctel de camarón (2706449) |
| Ensalada rusa | 166 | 157, ensalada de papa con huevo (173343) |
| Arroz con coco | 235 | 267, arroz con leche de coco (2709032) |
| Fríjoles guisados | 128 | 103, sopa de fríjol negro de restaurante (168068) |
| Arroz con pollo | 141 | 174, arroz con pollo de restaurante (167659) |
| Arepa blanca | 190 | 219, arepa de restaurante (168070) |

## Lo que falta

- Pesar las porciones y las recetas marcadas como cálculo propio.
- Que un nutricionista revise `tabla-para-revisar.csv`. Tiene una columna para su visto bueno y otra para anotar.
- Alimentos de aquí para los que no encontré un dato que se pueda usar: chontaduro, borojó, mamoncillo, corozo, mango biche, cubios, ulluco, bocachico, cachama, cuajada, Bienestarina y rosquitas. Mientras tanto, cada persona puede crearlos con lo que diga la etiqueta.
- Cambiar los aproximados por datos propios: arracacha, papa criolla, tomate de árbol, curuba, granadilla, maracuyá, panela, chicharrón, suero costeño y algunos quesos.
