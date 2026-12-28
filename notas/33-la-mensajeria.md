# La mensajería: anotar todo junto (boceto)

**Pedido el 27 de diciembre de 2026.** Está el boceto de la **primera pantalla**, que funciona de verdad. **No está programado** en la app: falta
que lo vea y diga si me gusta.

## La idea

Hoy, para anotar tres cosas, entro a tres módulos. Con La mensajería toco **Anotar** en Inicio y escribo todo junto, como lo diría:

> Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado

Cada pedazo queda en su módulo: el gasto en Finanzas, la caminada en Salud y el cansancio en Ánimo. Se llama así porque en una colmena hay
abejas que llevan cosas de una celda a otra.

**Sin inteligencia artificial.** Lo hacen listas de palabras y reglas, dentro del celular. No manda nada a internet y no cuesta.

## Cómo es la primera pantalla

1. **Toco Anotar.** Arriba explica en dos renglones qué hacer, con un ejemplo que se puede tocar. Los nueve botones de siempre siguen ahí,
   más bajitos, y el teclado no se abre solo.
2. **Escribo o dicto.** El micrófono es el del teclado. Mientras escribo, cada pedazo se pinta del color de su módulo.
3. **Así lo entendí.** Encima sale una tarjeta por cada cosa: qué fue, en qué módulo queda y cómo. Si una está mal, la quito con la equis.
4. **Si falta algo, me lo pide ahí mismo.** «Compré pan» pregunta cuánto fue. Si supuso algo, lo dice: «Supuse que son miles».
5. **Lo que no entiende, me lo pregunta.** «Me echaron del trabajo» sale con línea punteada: ¿a qué celda va? Lo escojo una vez y la próxima
   ya lo sabe.
6. **Toco la moneda.** Sale una abeja por cada cosa, con un paquetico del color del módulo, y lo deja en su celda. La celda dice qué llegó.
   Abajo queda «Deshacer», que devuelve todo.
7. **No se pierde lo escrito.** Si cierro sin repartir, o algo queda incompleto, sigue ahí cuando vuelvo.

La abeja no tiene cara. Si el celular pide menos movimiento, no hay vuelo: se anota de una.

## Qué entiende hoy

| Módulo | Por ejemplo |
|---|---|
| Finanzas | «gasté 25 mil en el almuerzo», «me pagaron un millón doscientos», «Pedro me debe 30 mil», «ahorré 50 mil para el viaje», «saqué 200 mil del cajero», o el mensaje del banco pegado |
| Salud | «caminé media hora», «me duele la cabeza», «tomé la loratadina», «el jueves a las 3 odontólogo» |
| Alimentación | «almorcé fríjoles con chicharrón», «dos vasos de agua», «peso 72 y medio» |
| Ánimo | «estoy mamado», «hoy fue un día muy bueno» |
| Hábitos | «tendí la cama», y también lo que estoy dejando: «hoy fumé» |
| Mercado | «se acabó el aceite», «comprar leche, huevos y pan», «ya compré tomates» |
| El almanaque | «mañana a las 3 llamar al banco», «cada lunes sacar la basura», «devolví la escalera» |
| La casa | «lavé el tanque» |
| La estantería | «terminé La vorágine», «voy en la página 230 de Cien años de soledad» |

También entiende «ayer», «media hora», «un millón y medio» y «25 lucas».

## Qué tan bien entiende

Son frases escritas por Claude, no mías, y contadas la primera vez que las vio:

| Tanda | En el módulo que era, a la primera |
|---|---|
| 45 frases | 36 |
| otras 40, después de corregir | 34 |
| otras 30, después de corregir | 28 |

Las que fallaron ya están corregidas, pero **con las mías van a salir otras fallas**. En la última tanda, además, algunas quedaron en el módulo
correcto con un detalle mal, como «Alguien te debe» en vez de «Pedro te debe». También se corrigió.

Entender una frase corta toma menos de un milisegundo en el computador, y una de media página, unos siete. Falta medirlo en un celular de verdad.

## Lo que no hace

- **No conversa ni contesta preguntas.** «¿Cuánto me he gastado?» no es para esto.
- **La casa solo lleva lo que toca cada tantos meses.** «Trapeé» o «lavé la ropa» quedan sueltos.
- **No sabe abonar a una deuda** que ya existe: haría una nueva.
- **Las calorías son más o menos:** una porción de cada cosa, si no digo cuánto.
- **El dictado es del teclado.** Según el celular, puede pasar por internet; eso no lo controla Colmena ❓.

## Para tocarlo

`node bocetos/mensajeria/armar.mjs` arma `bocetos/mensajeria/dist/la-mensajeria.html`: es la app completa, con datos inventados que viven solo mientras
la página está abierta. Las fotos y la revisión salen con `node bocetos/mensajeria/revisar.mjs`. Las 190 frases de prueba
están en `frases.mjs` y se revisan con `node bocetos/mensajeria/probar.mjs`.

Probado solo en celulares simulados (360 y 320 de ancho, claro y oscuro, con el espacio que deja el teclado). No se ha probado el dictado, ni
en un celular de verdad, ni en un iPhone.

## Qué falta

**Si me gusta (decisión 62), siguen las otras pantallas del boceto:**

- tocar una tarjeta para corregirla: el monto, la categoría o el día;
- qué pasa si el módulo no está agregado;
- ver y borrar lo que le he enseñado;
- cuándo deja de salir la explicación.

**Al programarlo:**

- guardar todo de una sola vez antes del vuelo: en el boceto cada cosa se guarda cuando llega su abeja, y si la app se cierra a mitad de camino se
  perdería lo que falta;
- cada módulo dice en su propia carpeta qué frases entiende, para no romper la regla de que un módulo no se mete en otro;
- lo aprendido se guarda en el celular y entra en la copia;
- que los abonos vayan a la deuda que ya existe;
- decirle bien lo que va entendiendo a quien usa lector de pantalla.
