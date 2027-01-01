# La cosecha del mes

**Programada el 29 de diciembre de 2026, en la versión 0.31.0.** Está en `main` desde ese día: dije «pásalo a main».
Falta probarla en mi celular. El primer boceto tenía seis pantallas; pregunté si se podía hacer mejor y quedó en cinco. Después dije «Dale prográmalo», con
las dos que faltaban por dibujar.

## Qué es

Al terminar el mes, un frasco de miel cuenta qué lo hizo distinto y deja algo para el que sigue. Se pasa en menos de un minuto.

## Dónde está

- **En Inicio, del día 1 al 10,** un aviso amarillo. Al guardar el frasco se quita.
- **En Mi panal,** la repisa «Mis cosechas»: una tabla cada tres meses, la más nueva arriba. El que no se ha abierto dice «Ábrelo», y el mes que
  va corriendo se ve llenándose, o con la matera de lo que se sembró.
- **Al año, desde el día 15,** en Inicio vuelve el frasco que tenga una frase. Una sola vez.

## Las pantallas

1. **Cómo le fue a mi semilla.** Solo si el mes pasado sembré algo. Las que propone la app se cuentan solas; de la mía me preguntan: «Floreció»,
   «A medias» o «No se dio».
2. **El mes tiene nombre.** «Enero, el mes del ajiaco». Se puede cambiar por otro sugerido o por uno mío. Al tocar el frasco salen los números.
3. **Lo que lo hizo distinto.** Hasta tres cosas, una por repisa: primeras veces, lo que más, la mejor semana.
4. **La corazonada.** Cruza dos módulos y compara con un ovillo por día. Si no hay nada claro, no sale.
5. **Mi frase.** Un renglón, si quiero, en un papel pegado al frasco.
6. **La semilla.** Una sola cosa para el mes que viene, sugerida o mía. **Es lo que iba a ser Siembras** (y antes, las doce uvas). Las metas de
   ahorro siguen en Finanzas.

Al final se puede compartir una imagen con el frasco y el nombre del mes. **Al año,** el frasco se destapa y sale el papel con mi frase.

## Las reglas (propuesta de Claude)

- **No regaña.** El frasco siempre sale lleno, y si la semilla no se dio, no pasa nada.
- **No premia** gastar menos, comer menos, bajar de peso ni estar de buen ánimo.
- **El nombre que propone la app** nunca sale de la plata, el peso, el ánimo ni nada del médico, porque se ve en la repisa y se comparte.
- **La imagen** no lleva plata, ni ánimo, ni mi frase.
- **La plata** sale tapada si está tapada en Finanzas. No se guarda en el frasco. Si el mes cerró en rojo, lo dice sin regañar.
- **Cómo dormí,** desde la 0.35.0 ([42](42-dormir-es-un-habito.md)): si alcancé mi meta seis de cada diez noches o más, mi mejor semana y el promedio. Si dormí poco no lo saca
  en cara.
- **El cielo de Ánimo** se mira sin preguntar desde la 0.34.0 ([41](41-dormir-y-mi-cielo.md)), y se puede apagar en Mi panal. Al apagarlo se borra lo que se
  vio con él. El diario no se lee nunca.
- **Todo se queda en el celular,** y los frascos van en la copia. Al traer una copia no se pierde ninguno.
- Con menos de cinco días anotados no hay frasco.
- **Al guardar el frasco, el mes queda quieto:** si después se cambia o se borra algo, el frasco sigue igual. Si borro los datos de un módulo, se
  quita del frasco lo que era de él, y mi frase se queda.

## La corazonada necesita cuidado

- El primer mes solo pregunta: «¿Será, o fue casualidad?». En el que sigue mira solo esa, y contesta si se repitió o era casualidad. Si no es
  claro, la mira un mes más. Siempre dice que coincide, no que una cosa cause la otra.
- Compara entre semana con entre semana, y fin de semana con fin de semana. Necesita siete días de cada lado.
- Hay cinco parejas: moverse, cocinar y cumplir los hábitos con el cielo, y cocinar con los gastos en restaurantes y con los hábitos.
- **Comprobado con meses inventados** (`pruebas/cosecha.test.ts`; es un cálculo de Claude): en 4.000 personas donde nada tenía que ver con nada,
  5 de cada 100 vieron una pregunta el primer mes, y de esas se confirmaron unas 6 de cada 100. Con una relación fuerte de verdad se notó en 56
  de cada 100, y de esas se confirmaron unas 90.

## Lo que decidió Claude, y puedo cambiar

- El aviso dura diez días. El de hace un año sale desde el 15, para que no se junten.
- Los meses de antes de empezar a usar la app no llenan la repisa, aunque se traigan en una copia. El mes pasado sí, si tiene cinco días.
- A un mes viejo que se abre tarde no se le siembra nada.
- La meta de la semilla es un poco más de lo que ya hice ese mes.

## Por dentro

- `src/cosecha/`: `guardado.ts` (los frascos), `cuentas.ts` (el nombre, lo distinto y los números), `corazonada.ts`, `semillas.ts` y las pantallas.
- **Un módulo nuevo** entra solo al frasco con el `panal` de su ficha. Para que dé un nombre o algo distinto hay que agregarlo en `cuentas.ts`.
- **Una receta nueva** necesita su «del…» en `platos.ts`. Sin eso no pasan las pruebas.
- El menú de Cocina se borra al mes; lo que se cocinó queda guardado en Mi panal ([37](37-mi-panal.md)).

## Cómo se probó

`pruebas/cosecha.test.ts` (las cuentas y el guardado) y `pruebas/navegador/cosecha.mjs` (en un celular simulado). También en todos los tamaños de
pantalla, acostado, con la letra grande, en claro y en oscuro, y con el teclado abierto.

## Qué me toca revisar

- **Que se sienta bien en mi celular:** la miel al servirse, pasar con el dedo y escribir la frase.
- El primer frasco es el de diciembre: sale el 1 de enero si tengo cinco días anotados.
- Si los nombres que propone suenan como yo hablo.
- Si compartir la imagen abre WhatsApp.
