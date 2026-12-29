# La cosecha del mes

**Boceto del 29 de diciembre de 2026, sin programar.** Pedí buscar algo que le diera más valor a la app. De las ideas de Claude me gustó
esta, y dije «dale, la cosecha». Ese «dale» es para el boceto de la primera pantalla.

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

## Las otras cinco (propuesta de Claude)

1. **Plata:** cuánto entró, cuánto salió y cuánto quedó.
2. **Cocina:** el plato que más cociné.
3. **Hábitos y Casa:** la mejor semana, y lo que se hizo.
4. **Ánimo:** cómo estuvo el cielo. Solo se ve aquí, nunca en la imagen para compartir.
5. **Cierre:** el frasco va a la repisa, y se puede compartir una imagen sin plata ni ánimo.

Si un módulo no se usó, su pantalla no sale.

## Las reglas (propuesta de Claude)

- **No regaña.** El frasco siempre sale lleno: las capas comparan los módulos entre ellos, no con un mes perfecto.
- **No premia** gastar menos, comer menos, bajar de peso ni estar de buen ánimo.
- **Todo se queda en el celular,** y los frascos van en la copia.
- Con menos de cinco días anotados no hay cosecha.

## Para programarla

- El menú de Cocina se borra al mes: hay que guardar el resumen apenas termine, no volver a calcularlo después.
- Los días de cada módulo ya los dice su ficha, en `panal` ([37](37-mi-panal.md)).

## Después: Siembras

Es la otra mitad de la idea: poner metas propias y verlas crecer. Reemplaza lo de las doce uvas, porque pedí transformarlo en otra cosa con la
misma idea. Falta hablarlo. Las metas de ahorro seguirían viviendo en Finanzas.
