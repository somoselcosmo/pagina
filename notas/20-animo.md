# Ánimo (0.13.0)

**Está en `main` desde el 25 de diciembre de 2026.** Quedó como el boceto que vi, con los cambios de
[abajo](#qué-cambió-del-boceto). Se agrega desde la Tienda.

## Qué es

Cómo me siento, como si fuera el clima. **Muevo una cometa y el cielo entero cambia con ella.**

1. **Marcar.** Arriba estoy bien y abajo, mal. A la izquierda hay calma y a la derecha, agitación. Muevo el dedo por
   cualquier parte del cielo: no tengo que tocar la cometa. Puedo marcar varias veces al día.
2. **¿Qué lo trajo?** Un toque: trabajo, familia, plata, descanso, salud o amistades. Si quiero, escribo algo.
3. **El paraguas.** Guarda lo que escribí en los ratos buenos, y me lo devuelve en los malos. También le guardo cosas
   que me hacen bien. Trae un minuto para respirar: la tormenta se calma con cada soplo.
4. **La ruana.** Cada día teje una hilera con el color de mi cielo. Al año queda entera, y la guardo como imagen.
5. **La cortina.** Toco «Tapar mi cielo en Inicio» y nadie ve cómo estoy. Hasta la 0.23.0 se cerraba en Inicio.
6. **Corregir.** Toco un día de la ruana. Ahí lo cambio, lo quito, o marco uno que se me pasó. Desde la 0.33.4, si ayer quedó sin
   marcar, en Hoy sale «Marcar mi cielo de ayer», y cualquier otro día se marca también desde su hoja del diario.
7. **El diario,** desde la 0.25.0: una hoja por día, para contar lo demás ([30](30-el-diario.md)).

### Los siete climas

| | Con calma | En la mitad | Con agitación |
|---|---|---|---|
| **Bien** | Despejado | | Sol con viento: con energía |
| **En la mitad** | Neblina: con cansancio | Nublado: ni bien ni mal | Ventarrón: con afán o nervios |
| **Mal** | Lluvia: con tristeza | | Tormenta: con rabia o estrés |

## Qué usa de los otros módulos

Desde la 0.34.0, cuánto dormí, para [Dormir y mi cielo](41-dormir-y-mi-cielo.md). Mi cielo lo ven
[El almanaque](23-el-almanaque.md#con-los-otros-módulos) y [la cosecha](38-la-cosecha.md), y allá lo puedo apagar. El diario no lo ve ninguno. La Tienda dice qué se guarda. Nada sale del celular, salvo en la copia que yo
mande.

## Qué cambió del boceto

| Qué | Por qué |
|---|---|
| Lo de abajo sale al soltar la cometa, no mientras la muevo | Para que nada se corra debajo del dedo |
| Hay una X para dejarlo sin guardar, y un lápiz para ver y corregir lo de hoy | En el boceto no se podía |
| La ruana se ve por **Semanas** o por **Año**, y no por mes | Cada día queda con su nombre y se puede tocar |
| El cielo va con la hora de verdad: de noche hay luna y estrellas | En el boceto la escogía yo |
| La barra de arriba del celular toma el color del cielo | Para que se vea de una sola pieza |
| A los 20 segundos sin tocarlo, el cielo se queda quieto | Para no gastar batería |

## Cómo decidió Claude que funcionara

| Qué | Por qué |
|---|---|
| Un día sin marcar queda en lana sin teñir | No es una falla: no hay rachas ni puntajes |
| La ruana empieza el día que la estreno, no el primero de enero | Así nunca hay un pedazo vacío |
| Al paraguas solo entra lo que escribí en un rato despejado o de sol | Lo de un mal rato se queda en su día |
| Si escribo algo y salgo sin guardar, al volver sigue ahí | Para no perder lo escrito. Si lo dejo con la X, sale «Deshacer» |
| Con la cortina cerrada, la cometa no sale volando de Inicio al abrir el módulo | Se le vería la cara, y se adivinaría cómo estoy |
| Si mis últimos cinco días marcados fueron de lluvia o tormenta, propone contarle a alguien de confianza | No diagnostica nada ni insiste |

## Para después

Con qué coincide (gastos, comida, agua y hábitos), el pronóstico, mandar mi clima por WhatsApp y ponerle el cielo al
[pueblito](modulos-finales.md). Pueden esperar: los días quedan guardados desde el primero.

**No lleva** el clima de la calle, que necesita internet y mi ubicación.

## Qué cambió en lo demás

- **La Tienda** tiene un módulo más, e **Inicio** vacío también nombra el ánimo.
- **Un arreglo para toda la app:** si bajaba una hoja con un impulso del dedo, el toque siguiente se perdía. Pasaba
  igual al cambiar de mes en Finanzas deslizando. Salió probando la cometa, y ya no pasa.

## Cómo se probó

Solo en celulares simulados, y con datos inventados.

- **La app completa:** 293 pruebas en celulares simulados y 901 de cuentas, guardado y colores. Pasan todas.
- **Las pantallas,** de 320 a 412 puntos de ancho y con el celular acostado, con la letra grande, con tres años de
  marcas y con textos larguísimos. El teclado no tapa ningún campo ni botón.
- **Las letras encima del cielo:** se leen en cualquier punto donde quede la cometa, de día y de noche.
- **Sin internet:** marcar y guardar la copia. Y traer lo de otro celular sin repetir nada.
- **De un día para otro:** si la app quedó abierta anoche, amanece y hoy está por marcar.
- **Que lo demás siga igual:** 36 fotos de Inicio y los otros cuatro módulos, contra las de la 0.12.0. Solo cambia que
  Inicio ofrece agregar otro módulo.

A Alimentación por dentro no se le cambió nada.

**Falta:** usarlo en un celular de verdad, unos cuantos días.

## Qué reviso yo

1. ¿Me gusta mover la cometa? ¿Se siente suave en mi celular?
2. ¿Los siete climas dicen lo que siento, o me falta alguno?
3. ¿Las letras se leen bien encima del cielo, de día y de noche?
4. Un mal día, ¿me sirvió abrir el paraguas y respirar?
5. ¿La imagen de la ruana quedó en Descargas y se ve bien?
6. Con una mano: ¿se alcanza todo?
