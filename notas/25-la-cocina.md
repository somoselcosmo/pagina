# La Cocina: recetas y menú de la semana (0.17.0)

**Está en `main` desde el 26 de diciembre de 2026.** Quedó como el boceto que vi, con los cambios de
[abajo](#qué-cambió-del-boceto).

## Dónde está

Dentro de **Alimentación**, en un botón nuevo de la barra de abajo: **Cocina**. No es un módulo aparte. Lo demás de
Alimentación sigue siendo Avocado tal cual ([12](12-recuperar-avocado.md)).

**También se entra derecho desde [Inicio](29-inicio.md):**

- **Si hoy hay algo en el menú,** «Lo de hoy» dice «Cocinar ajiaco con pollo» y tiene un botón para cocinarlo.
- **Si ya estoy cocinando,** dice en qué paso voy, y «Seguir».
- **Si no he puesto mis datos,** al abrir Alimentación pregunta por dónde empiezo: las recetas o lo que como cada día. Así puedo usar
  la Cocina sin dar mi peso ni mi edad. Avocado no cambió: si escojo lo que como, me sigue pidiendo los datos para empezar.

Cuando entro por ahí, «atrás» y la flecha me devuelven a Inicio.

## Qué es

1. **El menú.** Siete días, desde hoy. Cada plato va en una coca, y la arrastro para cambiarla de día. Si no se me ocurre
   nada, toco «Lléname la semana» y cambio lo que no me suene. Si mañana hay fríjoles, me recuerda dejarlos en
   agua, y toco «Listo» cuando ya los dejé.
2. **Las recetas.** Treinta y dos de la app desde la 0.29.0: [veinte nuevas](36-recetas-por-tandas.md) y las doce del comienzo: ajiaco, fríjoles, calentado, pollo sudado, lentejas, espaguetis con carne, arroz con
   pollo, sancocho, crema de ahuyama, mojarra, huevos pericos y changua. Digo para cuántos y las cantidades cambian solas.
3. **Con lo que tengo.** Marco lo que hay en mi casa y me dice qué puedo hacer, y qué le falta a cada receta.
4. **Las mías.** Escribo la receta como la diría: «2 tazas de garbanzos», una cosa por renglón, y los pasos. Tiene los
   mismos dibujos y la misma cocina que las otras. Las de la app también las puedo hacer a mi manera.
5. **Comprar.** Junta lo que llevan todos los platos del menú, le quita lo que hay en mi casa y, con un toque, lo pasa a
   [Mercado](18-mercado.md). Si después cambio el menú, solo pasa lo nuevo.
6. **Cocinar.** Un paso a la vez, en grande. Cada cosa está en la tabla y la echo a la olla, o a la sartén, con el dedo.
   Si hay que esperar, le doy cuerda al reloj de la cocina y él me avisa. La pantalla no se apaga mientras tanto.
7. **A comer.** Digo cuánto me serví y queda en mi diario, con sus calorías. Si no he puesto mis datos no hay diario: solo
   queda como cocinado.

## Del menú y de la receta a Mercado (0.19.0)

**Está en `main` desde el 26 de diciembre de 2026.** Pasar lo que falta a Mercado ya se podía, en «Comprar», pero no se veía:
yo lo pedí sin saber que estaba.

- **En el menú,** un botón fijo abajo dice cuántas cosas faltan. Lleva a «Comprar», para marcar lo que hay en la casa antes de pasarlas.
- **En cada receta** marco ahí mismo lo que hay en mi casa, y «Pasar a Mercado» manda solo lo de esa receta, sin ponerla en
  el menú.
- **No se pide dos veces.** Si la receta está en el menú, «Comprar» ya sabe qué se pidió. Si la pongo en un día después de pedir,
  sin cerrarla, también. Si la cierro sin ponerla en el menú, se olvida: Mercado la sumaría otra vez.
- **Lo que compro en Mercado queda como «Hay en casa».** Al terminar la compra, la Cocina ya lo sabe y ninguna receta lo vuelve a pedir.
  Lo fresco cuenta una semana, y lo demás un mes. Si se acaba antes, lo desmarco y se puede volver a pedir. Si deshago la
  compra, también se quita. No sabe cuánto queda: solo si hay o no hay.
- **Lo que siempre hay se marca una sola vez.** La primera vez que abro «Comprar» me pregunta por diez cosas de la despensa, con el
  arroz, el aceite y la sal ya marcados. No se piden hasta que yo los desmarque.
- **Sigue sin pasar nada solo.** La app no sabe qué hay en mi cocina hasta que lo marco.
- **Se probó** solo en celulares simulados: 448 pruebas de pantalla y 1.552 de cuentas, todas bien. La del aviso
  del día falló una vez con el computador ocupado; repetida cuatro veces, pasó.

## «Lléname la semana» con lo que hay (0.28.1)

- **Primero va lo que no hemos comido en dos semanas.** Sin eso, con la misma despensa saldría siempre lo mismo.
- **De esos, los que más se pueden hacer con lo que hay en la casa:** lo que marqué en «Hay en casa» y lo que compré en Mercado.
- **Si van igual,** lo que hace más días no comemos, y después al azar. Si no he marcado nada, funciona como antes.
- **Sigue igual:** no repite, no pone dos parecidos seguidos y no pone desayunos.

## Con los otros módulos

- **Mercado** recibe lo que falta: es un [encargo](17-la-cartelera.md#los-encargos-que-un-módulo-anote-en-otro-0110) nuevo,
  «esto por comprar». Se suma a lo que ya estaba en la lista, en su pasillo, y se puede deshacer. Si no lo tengo, veo la
  lista en la Cocina.
- **[El almanaque](23-el-almanaque.md)** muestra cada plato en su día, y la noche antes, «Dejar los fríjoles en agua». Si lo
  toco, me lleva derecho a la Cocina. También salen en el aviso del día, si lo tengo prendido.
- **Lo que no cociné en su día no queda atrasado:** no pasa a la hoja siguiente. Lo que sí, queda tachado, y por detrás dice
  «Cocinaste ajiaco con pollo».
- **De Mercado también mira qué compré y cuándo,** desde la 0.19.0, por la [cartelera](17-la-cartelera.md). De los demás no mira nada.

## Qué cambió del boceto

| Qué | Por qué |
|---|---|
| «Hacerla a mi manera» copia una receta de la app a las mías | Para corregir una cantidad sin escribirla toda |
| Lo que marco como que hay en mi casa y es fresco se desmarca solo a la semana | Un tomate no dura para siempre. El arroz y la sal se quedan |
| Si me salgo cocinando, el menú muestra «Seguir con…» y el reloj sigue contando. Si empiezo otra receta, puedo volver a la de antes con «Deshacer» | Uno sale a mirar otra cosa mientras hierve |
| Con el celular acostado, la olla queda a un lado y el paso al otro | Para dejarlo parado en el mesón |
| Si un paso lleva muchas cosas, la tabla se acomoda | En una receta mía puedo echarlo todo de una vez |

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| Las calorías de una receta mía son opcionales | Si no las sé, se anota en el diario sin sumar. No las inventa |
| Lo que me sirvo queda también en mis alimentos | Para corregirlo o volverlo a anotar desde el diario |
| Si borro una receta mía, lo que ya anoté en el diario se queda | Eso ya me lo comí |
| Nada pasa a Mercado ni al diario sin un toque mío | Es la regla de los encargos |

## Para saber

- **Las cantidades y las calorías son un cálculo** 🧮, y **los pasos los escribió Claude**. Nadie ha cocinado estas doce
  recetas con la app en la mano.
- **El reloj solo suena con Colmena abierta.** Si cierro la app, sigue contando; si se cumple mientras tanto, me lo dice cuando
  vuelvo a entrar a Alimentación.
- **La copia de seguridad de Colmena lleva la Cocina.** La que saca Avocado por dentro («Guardar una copia», en los ajustes
  de Alimentación) no, porque Avocado no la conoce.
- **Si traigo una copia de Avocado, o una de antes de la Cocina, mis recetas y mi menú se quedan,** aunque escoja «Dejar solo lo
  del archivo». Ahí mismo lo dice.
- **Si paso los fríjoles para otro día** después de marcar que los dejé en agua, me lo vuelve a recordar.

## Lo que no hace

- No trae recetas de internet ni fotos.
- No sabe cuánto queda en la nevera: solo si hay o no hay.
- No escoge el menú según mi meta de calorías.

## Para después

- Más recetas. Hay 152 platos con sus ingredientes en [`alimentos/recetas.txt`](../alimentos/recetas.txt), pero sin los pasos.

## Qué cambió en lo demás

- **De la copia de Avocado** cambió un renglón más: el que trae la barra de abajo, que ahora tiene «Cocina». Ya son tres.
  Lo nuevo está aparte, en `src/modulos/alimentacion/cocina/`.
- **Mercado** se ve igual.
- **Una copia de la 0.17.0 no se abre en la 0.16.0:** pide actualizar la app. Al revés sí se puede.

- **Inicio, El almanaque y Traer datos** cambiaron lo que está arriba. Los otros módulos se ven igual.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa en celulares simulados,** con las tres mejoras: 443 pruebas. En la vuelta completa fallaron tres, de cosas que
  no cambié: el aviso del día, y dos que cierran la app a la fuerza mientras guarda. El computador estaba ocupado: repetidas
  solas, pasan. En una vuelta anterior salió un error de verdad, ya arreglado: si el tiempo del reloj se cumplía con la app
  cerrada, al volver no lo decía.
- **Entrar por Inicio:** con perfil y sin él, cocinar hasta servir, salirse a la mitad y seguir, y volver con «atrás» y con la
  flecha. Desde El almanaque también. Y traer una copia de Avocado sin perder las recetas.
- **Las cuentas, el guardado y los colores:** 1.503 pruebas; 76 son solo de la Cocina. En este computador falla una, que ya
  fallaba antes, porque Windows escribe distinto las carpetas.
- **Las pantallas de la Cocina,** en celulares de 320, 360 y 412 puntos y con el celular acostado; con letra grande, y con
  recetas de nombres larguísimos y catorce ingredientes. Aquí salieron varios arreglos: letras que se cortaban, botones muy
  bajitos para el dedo y la barra de abajo, que con letra grande no dejaba tocar «Cocina».
- **Usarla:** llenar la semana, arrastrar un plato a otro día, pasar la lista a Mercado y deshacer, cocinar hasta servir,
  anotar en el diario, escribir una receta, corregirla y borrarla, y salirse a la mitad.
- **El teclado** no tapa ningún campo ni botón. **Sin internet** abre completa.
- **Los datos de la 0.16.0** pasan a esta sin perder nada.

La prueba que cuida que nadie cambie la copia de Avocado sí corrió.

**Falta:** usarla en un celular de verdad, y en iPhone, con las manos mojadas. Y cocinar las recetas.

## Qué reviso yo

1. ¿Las cantidades y los tiempos son como en mi casa? Si no, «Hacerla a mi manera», y se lo digo a Claude.
2. ¿Echar las cosas a la olla ayuda, o cansa?
3. ¿El reloj suena duro en mi celular?
4. ¿La lista que llega a Mercado es la que yo escribiría?
5. ¿Faltan recetas que hago cada semana?
