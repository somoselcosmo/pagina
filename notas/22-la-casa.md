# La casa: lo que toca hacerle cada tanto

**Es un boceto: todavía no está programado.** Falta que yo lo vea y diga «dale».

## Qué es

Me acuerda de lo que se repite cada varios meses y siempre se olvida: lavar el tanque, limpiar las canales, voltear el
colchón. **Es una casa de muñecas que se empolva sola.** Cuando hago algo, le paso el trapo con el dedo.

## Cómo quedaría

| Parte | Qué hace |
|---|---|
| **La casa por dentro** | Al entrar, el frente se abre en dos. Cada cosa está en su cuarto y se va empolvando a medida que se acerca su fecha. Si ya tocaba, le sale telaraña. Lo que está al día se mueve: el ventilador gira y la lavadora da vueltas |
| **Pasar el trapo** | Toco la cosa y le quito el polvo con el dedo. Queda brillando y la fecha que sigue se pone sola. También hay un botón, por si no quiero frotar |
| **Quién y cuánto** | Si quiero, digo quién lo hizo y cuánto costó. La próxima vez me lo recuerda: «Vino Don Álvaro y cobró $80.000» |
| **La nevera** | Los teléfonos son imanes: toco uno y llamo o escribo por WhatsApp. Las garantías son papeles, y dicen cuánto les queda |
| **Agregar** | Al empezar, la casa está a lápiz. Toco lo que tengo y se pinta. Cada cosa ya trae cada cuánto le toca, y lo puedo cambiar |
| **En Inicio** | Una casita con cara. Si algo ya tocaba, sale empolvada y estornuda |

Lo que no esté en el dibujo va en la caja de herramientas del zarzo: ahí escribo lo que quiera.

## Con los otros módulos

- **Finanzas:** lo que costó queda anotado allá, si yo quiero. Es el mismo encargo que ya usa Mercado
  ([17](17-la-cartelera.md)).
- **Los recibos** (luz, agua, gas) se quedan en Finanzas, en los pagos fijos. Aquí no se repiten.
- Sin Finanzas también sirve.

## Cada cuánto

Los tiempos que trae cada cosa son una propuesta de Claude 🧮, y se cambian. Dos salen de una norma, y hay que leerla
completa antes de programar:

- **Tanque del agua, cada 6 meses** 🔎: [Decreto 1575 de 2007](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=30007),
  artículo 10.
- **Revisión del gas natural, cada 5 años** 🔎: [Resolución CREG 059 de 2012](https://gestornormativo.creg.gov.co/gestor/entorno/docs/resolucion_creg_0059_2012.htm).
  La empresa avisa cinco meses antes, y si no se hace puede suspender el servicio.

## Lo que no hace

- **No avisa con la app cerrada.** Lo veo al abrir Inicio.
- No regaña ni pone puntajes: el polvo solo dice qué sigue.

## Para después

- La foto de la factura en cada garantía. Haría más pesada la copia de seguridad.
- Un garaje con la moto o el carro: SOAT, tecnomecánica y aceite también se repiten cada tanto. Así **Carro y moto** no
  necesitaría un módulo aparte (propuesta de Claude, decisión 32).

## Cómo se probó el boceto

En celulares simulados de 320, 360 y 412 puntos de ancho, de día y de noche, con datos inventados: las 14 cosas de la
casa se alcanzan a tocar con el dedo. En uno cuatro veces más lento, el trapo sigue al dedo sin trabarse. Falta verlo en
un celular de verdad.

El código del boceto está en `bocetos/casa/`, sin conectar a la app.
