# La cosecha del mes

**Boceto del 29 de diciembre de 2026, sin programar.** De las ideas de Claude para darle más valor a la app me gustó esta. El primer boceto
tenía seis pantallas; me gustó mucho, pero pregunté si se podía hacer mejor. Claude propuso esta versión y dije «dale, rehaz el boceto así».
Falta que diga «dale, prográmalo».

## Qué es

Al terminar el mes, un frasco de miel cuenta qué lo hizo distinto y deja algo para el que sigue. Cinco pantallas, en menos de un minuto.

## Dónde va

- **En Mi panal,** porque la miel de las celdas es la que llena el frasco. No es otro módulo ni otro botón.
- **Los primeros días del mes,** un aviso arriba en Inicio. Después se quita, y el frasco queda en una repisa en Mi panal, para volver a verlo.

## Las cinco pantallas

En `bocetos/cosecha/`. No está conectado a la app, y todos los datos son inventados.

1. **El mes tiene nombre.** «Enero, el mes del ajiaco». Lo propone la app, y se puede cambiar por otro sugerido o por uno mío. Al tocar el frasco
   salen los números, con la plata tapada.
2. **Lo que hizo distinto a enero.** Solo tres cosas, cada una en su repisa: primeras veces, lo que más, la mejor semana.
3. **La corazonada.** Cruza dos módulos y compara con un ovillo por día. Primero pide permiso para mirar el cielo de Ánimo. En el boceto, un
   enlace muestra cómo contestaría febrero.
4. **Mi frase.** «¿Qué quieres recordar de enero?». Un renglón, si quiero. Queda en un papel pegado al frasco, y al año vuelve a salir.
5. **La semilla.** Una sola cosa para el mes que viene, sugerida o mía. Brota en una matera y ocupa el puesto de febrero en la repisa, hasta que
   llegue su frasco. La cosecha siguiente empieza por ella. **Es lo que iba a ser Siembras** (y antes, las doce uvas). Las metas de ahorro
   siguen en Finanzas.

Al final se puede compartir una imagen con el frasco y el nombre del mes.

## Las reglas (propuesta de Claude)

- **No regaña.** El frasco siempre sale lleno, y si la semilla no se dio, no pasa nada.
- **No premia** gastar menos, comer menos, bajar de peso ni estar de buen ánimo.
- **El nombre que propone la app** nunca sale de la plata, el peso, el ánimo ni nada del médico, porque se ve en la repisa y se comparte.
- **La imagen** no lleva plata, ni ánimo, ni mi frase.
- **La plata** sale tapada si está tapada en Finanzas.
- **El cielo de Ánimo** se mira solo con permiso ([17](17-la-cartelera.md)). Si digo que no, se sigue de largo. El diario no se lee nunca.
- **Todo se queda en el celular,** y los frascos van en la copia.
- Con menos de cinco días anotados no hay cosecha. Lo que no tenga datos no sale.

## La corazonada necesita cuidado

Claude lo probó con meses inventados al azar, donde nada tenía que ver con nada (12 cruces por mes):

| Cómo se escoge | Qué pasa |
|---|---|
| Decir todo lo que cambie un 15 % | «Descubre» algo falso todos los meses |
| Una sola corazonada, y mirar solo esa en los dos meses que siguen | De cada 100 falsas se confirman unas 5. De las que sí eran, 8 o más de cada 10 |

- Por eso nunca se da por cierta el primer mes, y siempre dice que coincidió, no que una cosa causa la otra.
- Se compara entre semana con entre semana, y fin de semana con fin de semana.
- Con pocos datos no sale.

## Para programarla

- El menú de Cocina se borra al mes: hay que guardar el resumen apenas termine, no volver a calcularlo después.
- Los días de cada módulo ya los dice su ficha, en `panal` ([37](37-mi-panal.md)).

- **Si el mes cerró en rojo,** Plata tiene que decirlo sin regañar: «Salieron $ 120.000 más de lo que entró».
- **El valor de cada moneda** cambia según el mes, para que las pilas quepan.
- Mi panal deja de guardar lo que se cocinó cuando sus dos celdas de platos están llenas. Para saber qué fue una primera vez hay que guardarlo
  aparte.
- **La imagen para compartir** se puede hacer como la de la Ruana, en `src/modulos/animo/imagen.ts`.
- **Falta dibujar** cómo empieza la cosecha siguiente, contando cómo le fue a la semilla, y cómo vuelve el frasco al año.
- Falta decidir cómo se ven más de tres frascos: Claude propone una repisa por cada tres meses.
