# La cosecha del mes

**Boceto del 29 de diciembre de 2026, sin programar.** Pedí buscar algo que le diera más valor a la app. De las ideas de Claude me gustó
esta, y dije «dale, la cosecha». Después de ver la primera pantalla dije «dale, sigue con las otras pantallas»: el boceto está completo.
Falta que diga «dale, prográmalo».

## Qué es

Al terminar el mes, un frasco de miel cuenta cómo estuvo, en unas pocas pantallas que se pasan tocando.

## Dónde va

- **En Mi panal,** porque la miel de las celdas es la que llena el frasco. No es otro módulo ni otro botón.
- **Los primeros días del mes,** un aviso arriba en Inicio. Después se quita, y el frasco queda en una repisa en Mi panal, para volver a verlo.

## La primera pantalla

En `bocetos/cosecha/`. No está conectada a la app, y todos los datos son inventados.

- El frasco se llena **por capas: una por cada módulo que usé.** Entre más días lo usé, más gruesa. Por eso cada mes sale distinto.
- La tapa dice el mes. Con eso se reconocen en la repisa.
- Arriba hay seis rayitas: son las seis pantallas.

## Las otras cinco

Todas las cosas van paradas en la misma repisa. Se pasa con el botón, con el dedo o tocando las rayitas.

1. **Plata:** cuánto entró, cuánto salió y cuánto quedó, en dos pilas de monedas y el marranito. Abajo, en qué se fue más.
2. **Cocina:** el plato que más cociné, grande, y los dos que siguen.
3. **Mejor semana:** una flor por día. Entre más hábitos cumplí ese día, más alta. Abajo, lo que hice en Casa.
4. **Ánimo:** el mes tejido con las lanas de la Ruana, una raya por día. Lo que escribo en el diario no sale.
5. **Cierre:** el frasco baja a la repisa. Desde ahí se puede compartir una imagen, que nunca lleva plata ni ánimo.

En Mi panal, debajo de la celda escogida, está «Mis cosechas», con los frascos. Al tocar uno se vuelve a ver ese mes.

Si un módulo no se usó, su pantalla no sale.

## Las reglas (propuesta de Claude)

- **No regaña.** El frasco siempre sale lleno: las capas comparan los módulos entre ellos, no con un mes perfecto.
- **No premia** gastar menos, comer menos, bajar de peso ni estar de buen ánimo.
- **Todo se queda en el celular,** y los frascos van en la copia.
- Con menos de cinco días anotados no hay cosecha.

## Para programarla

- El menú de Cocina se borra al mes: hay que guardar el resumen apenas termine, no volver a calcularlo después.
- Los días de cada módulo ya los dice su ficha, en `panal` ([37](37-mi-panal.md)).

- **Si el mes cerró en rojo,** Plata tiene que decirlo sin regañar: «Salieron $ 120.000 más de lo que entró».
- **El valor de cada moneda** cambia según el mes, para que las pilas quepan.
- **La imagen para compartir** se puede hacer como la de la Ruana, en `src/modulos/animo/imagen.ts`.
- Falta decidir cómo se ven más de tres frascos: Claude propone una repisa por cada tres meses.

## Cómo hacerla mejor (propuesta de Claude, sin decidir)

El 29 de diciembre de 2026 vi el boceto completo, me gustó mucho y pregunté si se podía hacer mejor. Claude revisó el boceto y dijo que sí.

**Lo que le falta al boceto**

- **Cuenta lo que ya se ve en cada módulo.** Finanzas tiene su resumen del mes, Ánimo su Ruana y cada hábito su mes.
- **Cada pantalla habla de un solo módulo.** Lo que otras apps no tienen es que aquí todo vive junto, y eso no se usa.
- **Sería igual todos los meses.** Las mismas seis, en el mismo orden.
- **Termina y no pasa nada.**
- **La imagen para compartir** dice cuántos días usé cada módulo. A quien no tiene la app no le dice nada.

**Cómo quedaría: cinco pantallas, en menos de un minuto**

1. **El mes tiene nombre.** La tapa dice «El mes del ajiaco». Lo propone la app, por lo que hizo distinto a ese mes, y yo lo puedo cambiar. En la
   repisa quedan doce nombres, y eso es lo que se comparte.
2. **Lo que lo hizo distinto.** Solo las dos o tres cosas más especiales: primeras veces, lo que más, lo que cambió. Los dibujos del boceto
   salen cuando les toca. Lo demás queda al tocar el frasco.
3. **La corazonada.** Cruza dos módulos: «Los días que te moviste, tu cielo estuvo más despejado. ¿Será? En febrero lo miramos». La cosecha que
   sigue contesta: se repitió, o fue casualidad. Es la puerta a [Experimentos](31-experimentos.md).
4. **Mi frase.** «¿Qué quieres recordar de enero?». Un renglón, si quiero. Queda pegado al frasco, y al año se vuelve a abrir solo.
5. **La semilla.** Escojo una sola cosa para el mes que viene, y la cosecha siguiente empieza por ella. **Es Siembras, pero adentro:** ya no
   sería algo aparte.

**La corazonada necesita cuidado.** Claude lo probó con meses inventados al azar, donde nada tenía que ver con nada (12 cruces por mes):

| Cómo se escoge | Qué pasa |
|---|---|
| Decir todo lo que cambie un 15 % | «Descubre» algo falso todos los meses |
| Una sola corazonada, y mirar solo esa en los dos meses que siguen | De cada 100 falsas se confirman unas 5. De las que sí eran, 8 o más de cada 10 |

- Por eso nunca se da por cierta el primer mes, y siempre dice que coincidió, no que una cosa causa la otra.
- Se compara entre semana con entre semana, y fin de semana con fin de semana.
- Con pocos datos no sale.

**Las reglas del nombre:** nunca sale de la plata, el peso, el ánimo ni nada del médico, porque se ve en la repisa y se comparte.

**Dos errores del boceto que hay que corregir de todas formas**

- **Ánimo sale sin pedir permiso.** La regla de la app es que quien quiera ver el cielo pide permiso antes, con un interruptor que empieza
  apagado ([17](17-la-cartelera.md)). También vale para la corazonada.
- **La plata sale aunque la tenga escondida.** Finanzas tiene un botón para tapar las cifras, y la cosecha lo tiene que respetar.

**Para programarla así:** Mi panal deja de guardar lo que se cocinó cuando sus dos celdas de platos están llenas. Para saber qué fue una primera
vez hay que guardarlo aparte.

## Después: Siembras

Es la otra mitad de la idea: poner metas propias y verlas crecer. Reemplaza lo de las doce uvas, porque pedí transformarlo en otra cosa con la
misma idea. Falta hablarlo. Las metas de ahorro seguirían viviendo en Finanzas.
