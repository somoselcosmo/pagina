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

## Después: Siembras

Es la otra mitad de la idea: poner metas propias y verlas crecer. Reemplaza lo de las doce uvas, porque pedí transformarlo en otra cosa con la
misma idea. Falta hablarlo. Las metas de ahorro seguirían viviendo en Finanzas.
