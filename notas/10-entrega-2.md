# Entrega 2: Alimentación ✅ programada

Versión 0.2.0, del 22 de diciembre de 2026. Está en `main` desde ese mismo día.

**Esta nota cuenta cómo era la 0.2.0.** Desde la 0.6.0 Alimentación es Avocado, el mismo código
([12](12-recuperar-avocado.md)). La lista de 507 alimentos está guardada, y la app no la usa por
ahora.

## Qué trae

| Parte | Qué hace |
|---|---|
| **Permiso** | Antes de guardar nada explica que son datos de salud, y puedo decir que no. Solo para mayores de 18 |
| **Diario** | Desayuno, almuerzo, cena y entre comidas. Un toque en «+» anota una porción. Al tocar el alimento escojo cuánto, en porciones o en gramos |
| **Meta de calorías** | La calcula la app con mis datos, o la escribo yo. Escribirla no pide el peso |
| **Agua y suplementos** | Vasos de 250 ml y lo que tomé cada día. La app no recomienda suplementos |
| **Peso y progreso** | Mi peso en tres meses y mis calorías en siete días, en gráficas |
| **Alimentos** | 507 nuestros, con la fuente de cada uno, y los que yo cree con los datos de la etiqueta |
| **Traer de Avocado** | Lo que anoté allá, desde su archivo de copia |
| **Mis datos** | Tablas para Excel, «Borrar mi peso» y «Borrar los datos de Alimentación» |

**La entrega 3 quedó hecha aquí.** Inicio ya muestra la plata y la comida, y una sola copia
guarda todo.

## Nuestra base de alimentos

No usa nada del ICBF ni de la lista de Avocado. Al tocar un alimento, la app dice de dónde
salió:

| Cuántos | Qué son | De dónde salen |
|---|---|---|
| 337 | Sencillos: arroz, huevo, banano | USDA, de Estados Unidos. Es de dominio público: se puede vender con ellos ✅ |
| 18 | Los que el USDA no tiene: panela, arracacha | Uno muy parecido del USDA. La app dice que son aproximados y cuál se usó |
| 152 | Platos de aquí: sancocho, bandeja, arepas | Recetas nuestras: se suman sus ingredientes, con datos del USDA |

**Lo que todavía es un cálculo de Claude** 🧮: cuánto lleva cada receta, cuánto queda servido
y el peso de algunas porciones, como una arepa mediana. Antes de vender, un nutricionista
revisa [la tabla completa](../alimentos/tabla-para-revisar.csv).

**Los que faltan**, porque no encontré datos que se puedan usar: chontaduro, borojó,
mamoncillo, corozo, mango biche, cubios, ulluco, bocachico, cachama, cuajada, Bienestarina y
rosquitas. Mientras tanto, cada persona puede crearlos.

Cómo se hizo y cómo se cambia: [alimentos/LEEME.md](../alimentos/LEEME.md).

## Cómo se probó

Pasan las **212 pruebas** de cuentas y guardado y las **118 en celulares simulados**. Lo que
más importa:

| Prueba | Resultado |
|---|---|
| Los mismos datos aquí y en Avocado: 21 días, 207 alimentos anotados y 15 pesos | Los mismos números: calorías, nutrientes, agua y metas |
| Calorías de cada alimento contra sus proteínas, carbohidratos, grasas y alcohol | Cuadran en los 507 |
| Pantallas de 320 a 412 de ancho, acostado, con letra grande, en claro y en oscuro | Nada se corta |
| Teclado abierto, en 5 celulares simulados | No tapa los botones |
| Sin internet, con el servidor apagado | Busca, anota y guarda la copia |
| Como quedaría en GitHub Pages, al lado de Avocado y Mis Finanzas | No les cambia ningún dato, y las tres abren sin internet |
| Tres años de datos en un celular lento simulado | Cada toque responde en menos de medio segundo |

Los datos de prueba son inventados.

**Lo que no se ha probado:** un celular de verdad ni Safari. Y nadie ha pesado las recetas en
una cocina.

## Qué reviso yo en el celular

1. ¿Anoto un almuerzo con una sola mano?
2. ¿Qué busqué y no estaba? Le paso la lista a Claude.
3. ¿Las porciones se parecen a lo que me sirvo?
4. ¿Mis datos de Avocado llegaron completos?
5. ¿Se entiende el permiso del comienzo?
6. ¿La copia de Ajustes trae la plata y la comida?

## Qué sigue

1. [Publicar](08-publicar.md) y pasar mis datos.
2. Usarla 30 días sin abrir las apps viejas ([01](01-vision.md)).
3. Con lo que salga de ahí, la etapa 2: el nombre, «Tu ahorro» y lo que haya que pulir.

## Fuentes
- USDA: [condiciones de uso de FoodData Central](https://fdc.nal.usda.gov/api-guide)
- ICBF: [condiciones de uso](https://www.icbf.gov.co/instituto/politicas-portal)
