# Toda la app con el mismo estilo

**Decidido el 23 de diciembre de 2026:** Inicio y la Tienda toman el estilo de Finanzas y
Alimentación. Es solo el estilo: no hay funciones nuevas.

**Está en `main` desde el 24 de diciembre de 2026 (versión 0.8.0).**

## Qué cambió

| Qué | Cómo queda |
|---|---|
| **La letra, las tarjetas, los botones y la barra de abajo** | Son los mismos en toda la app: también en Ajustes, en Traer datos y en los avisos |
| **El dibujo de cada módulo** | Ya no hay baldosas. Finanzas es el marranito y Alimentación es el aguacate, iguales a los de adentro |
| **Inicio** | El borde de cada dibujo dice cómo voy: lo que me queda del mes y lo que he comido hoy |
| **La Tienda** | Un módulo que no tengo sale dibujado a lápiz. Cuando lo agrego se pinta, y al marranito le cae una moneda |
| **Abrir y volver** | El dibujo sale de su tarjeta y crece hasta su sitio, adentro. Al volver, regresa a su tarjeta |

Los colores sí cambian: azul en Finanzas y en lo que es de toda la app, y verde en Alimentación.

## Lo que sigue igual

- **Alimentación es Avocado**, tal cual ([12](12-recuperar-avocado.md)).
- **Finanzas** se ve como en la 0.7.0 ([13](13-finanzas-completa.md)).
- **Mis datos** y mis copias.

## Detalles que se cuidaron

- **Se abre desde toda la tarjeta:** el nombre, la cifra o el dibujo.
- **No hay que esperar el movimiento.** Dura un tercio de segundo. Si toco otra cosa antes de que
  acabe, la app termina de abrir y me hace caso. Un toque doble no abre nada por error.
- **Si mi celular ya muestra cómo se vuelve** cuando deslizo el dedo, la app no lo repite.
- **Con «reducir movimiento»** en los ajustes del celular, todo cambia de una vez.
- **Si elimino lo único de un día** en Movimientos, el día completo se recoge. Antes desaparecía de
  golpe.
- **Pesa menos.** Con los dos módulos eran 780 KB y ahora son 686: la letra se guarda una sola vez.

## Cómo se probó

| Qué | Resultado |
|---|---|
| Las cuentas y el guardado de toda la app | 437 pruebas, todas bien |
| La app en un celular simulado: pantallas pequeñas, letra grande, claro y oscuro, teclado, sin internet, «atrás» y los movimientos | 187 pruebas, todas bien. Se corrieron dos veces: como queda en GitHub Pages y como quedaría en Cloudflare |
| Alimentación contra Avocado | 67 pantallas, en tres celulares distintos: iguales, punto por punto |
| Finanzas, antes y después | De 202 fotos, 180 salen idénticas. En las otras 22 la diferencia no se alcanza a ver |
| Pasar de la 0.7.0 a esta, y devolverse | Los datos quedan iguales, y abre sin internet |
| Que se lean bien los textos, en 62 pantallas, en claro y en oscuro | Todas pasan |
| Abrir un módulo en un celular seis veces más lento | Empieza a moverse en unas dos décimas de segundo, como en la 0.7.0 |

Los datos de prueba son inventados. **No se ha probado** en un celular de verdad ni en Safari.

## Arreglo: «atrás» me sacaba de la app (0.8.1)

**Está en la rama.** Pasa a `main` cuando yo lo diga.

- **Qué pasaba:** desde Avocado, al ir «atrás» para volver a los módulos, la app se cerraba. El primer
  «atrás» servía; el segundo seguido, sin tocar nada en medio, se salía. En Finanzas pasaba igual.
- **Por qué:** la app agregaba el siguiente paso de regreso justo cuando yo iba «atrás». Chrome y Brave
  se saltan los pasos que una página agrega sin que la toquen.
- **Cómo quedó:** los pasos se dejan listos cuando toco. Así «atrás» cierra lo que esté abierto, después
  vuelve a la primera pantalla del módulo, después a los módulos, y solo desde Inicio sale de la app.
- **No se agregó un botón** en Avocado: tiene que ser la misma aplicación.
- **Cómo se probó:** con la flecha de «atrás» de un navegador de verdad, en 12 recorridos: dos y tres
  seguidos, rápido, después de esperar sin tocar, en la bienvenida y desde los accesos directos del
  ícono. Falta probarlo en un celular de verdad.

## Arreglo: la franja clara de abajo (0.8.2)

**Está en la rama.** Pasa a `main` cuando yo lo diga.

- **Qué pasaba:** en modo oscuro, la barra del celular que queda debajo de la app salía casi blanca.
- **Por qué:** la app le daba al celular un solo color al instalarse, el claro. Chrome y Brave pintan esa
  barra con él, también de noche.
- **Cómo quedó:** la app ya no da ese color, y la barra sigue al celular: clara de día y oscura de noche.
- **Dos cosas para saber:** el celular puede tardar un día o más en tomar el cambio, porque es de la
  instalación. Y si pongo la app en oscuro con el celular en claro, la barra sigue al celular.
- **Cómo se probó:** se comprobó que la app sale sin ese color y se puede instalar, y se leyó en el
  código del navegador qué hace entonces. La barra solo se ve en un celular de verdad: falta mirarla ahí.

## Qué reviso yo

1. ¿Se siente como una sola app?
2. ¿Me gusta cómo abre y cómo vuelve? ¿O es mucho movimiento?
3. ¿Se lee bien en Inicio, de día y de noche?
