# Finanzas, revisada completa

**Pedido el 23 de diciembre de 2026:** antes de pasar nada más a `main`, revisar toda Finanzas y
mejorar todo lo que haga falta, hasta que sea una app completa.

**Está en `main` desde ese mismo día (versión 0.7.0)**, junto con [Alimentación, que es
Avocado](12-recuperar-avocado.md).

## Lo que estaba mal

Claude encontró estas fallas en la 0.5.0, la que tenía en el celular. Ya están arregladas:

| Qué pasaba | Cómo queda |
|---|---|
| El saldo contaba cosas con una fecha que todavía no llega | Cuenta solo hasta hoy |
| Si miraba otro mes y anotaba algo, quedaba el día 1 de ese mes, sin avisar | Lo nuevo empieza con la fecha de hoy |
| Un aporte a una meta o un pago de una deuda no se podía corregir, borrar ni poner en otro día | Se toca y se cambia |
| Pagar una deuda no bajaba mi saldo, y la app no lo decía | Al anotar el pago, escojo si también queda como gasto |
| Una meta me pedía más plata, aunque ya hubiera apartado la del mes | Dice «Ya apartaste lo de este mes» |
| Solo buscaba dentro de un mes. Y tocar una categoría escribía su nombre en el buscador | Busca en todos los meses, y las categorías se filtran |
| A una categoría no se le podía cambiar el nombre | Cambio el nombre, el dibujo y el color, y puedo juntar dos |
| Con un toque doble, la hoja se abría y se cerraba de una vez | Se queda abierta |
| Si faltaba un dato, los botones podían tapar el aviso | La app me lleva hasta lo que falta |

## Lo nuevo

| Qué | Para qué me sirve |
|---|---|
| **Cuentas** | Separo la plata: efectivo, Nequi, banco o tarjeta de crédito. Al crear una, digo si esa plata ya estaba contada. Pasarla de una a otra no cuenta como gasto. Si el saldo no cuadra, lo corrijo |
| **Pagar la tarjeta** | Con un toque. Lo que compré con ella ya es un gasto, así que el pago no se cuenta otra vez |
| **Pagos fijos** | El arriendo, el salario o Netflix salen en «Lo que viene». Se anotan con un toque y, si los anoto a mano, la app los reconoce |
| **Tope del mes** | Digo cuánto quiero gastar. La app me dice cuánto me queda y cuánto puedo gastar al día, dejando aparte los pagos fijos |
| **Límites** | Me sugiere uno según lo que suelo gastar. Una rayita muestra por dónde va el mes |
| **Anotar más rápido** | Primero salen las categorías que más uso. Lo que anoto igual tres veces queda a un toque. El teclado también hace cuentas |
| **Cómo voy** | Mi gasto, día por día, contra el del mes pasado. También los últimos seis meses, y cada categoría aparte |
| **Deudas** | Tienen cuota y día de pago, y salen en «Lo que viene» |
| **Esconder las cifras** | Un toque en el ojo, para abrirla delante de otros |
| **Tabla para Excel** | De todo, o de un solo mes |

**Lo que no uso no estorba.** Sin cuentas, pagos fijos ni tope, la app se ve sencilla.

## Cómo se ve

Es una propuesta de Claude: se cambia si no me gusta.

- En el centro hay un **marranito de alcancía**. Su borde muestra cuánto me queda del mes, como el
  aguacate en Alimentación. Cuando anoto algo, le entra o le sale una moneda.
- Usa la **misma letra y las mismas formas de Alimentación**, con sus propios colores.
- **Se mueve con lo que toco:** las secciones y los meses entran de lado, las hojas se cierran
  bajándolas con el dedo, las cifras cuentan y lo que borro se va de la lista.

## El marranito explica sus cuentas (0.32.1)

No entendía por qué «Tienes hoy» y «Te quedan» no eran la misma cifra. Ahora:

- **La barriga dice contra qué mide:** «de $ 530.000 para diciembre» o «de tu tope de…». Antes solo miraba lo que entró en el mes: ver [abajo](#cada-mes-empieza-con-lo-que-quedó-del-anterior).
- **Debajo sale lo que hay aparte:** lo de antes del mes y los saldos que puse, que no cuentan como ingreso.
- **Al tocar el marranito** se abre la cuenta completa, con mis números: lo que queda, lo que puedo gastar al día y lo que
  tengo hoy.

## Reglas que quedaron

- **Nada se anota solo.** Un pago fijo se recuerda, y yo lo confirmo.
- **Apartar para una meta no cambia lo que tengo hoy:** esa plata sigue siendo mía. La app lo dice.
- **Cada pago de una deuda cubre una sola cuota:** la más vieja que falte. Si voy al día, la de los
  próximos 15 días. Si no hay ninguna, es un abono extra.
- **Todo se puede deshacer.**
- **No adivina.** Solo hace cuentas con lo que anoté.

## Mis datos

- Lo que ya anoté sigue igual.
- Cuando cambio algo por primera vez, todo queda guardado de la forma nueva. Si la app volviera a una
  versión anterior, diría «Falta actualizar la app» y no tocaría mis datos.
- Las copias de antes se pueden traer. Una copia hecha con esta versión no abre en una más vieja.
- Puedo volver a traer el archivo de Mis Finanzas: agrega solo lo que falta, y no se pierden las
  cuentas ni lo demás que puse aquí.

## Cómo se probó

| Qué | Resultado |
|---|---|
| Las cuentas y el guardado de toda la app | 427 pruebas, todas bien |
| La app en un celular simulado: pantallas pequeñas, letra grande, claro y oscuro, teclado, sin internet y «atrás» | 177 pruebas, todas bien. Se corrieron dos veces: como queda en GitHub Pages y como quedaría en Cloudflare |
| Pasar de la 0.5.0 a esta | Los datos quedan iguales, y abre sin internet |
| Los mismos datos en Mis Finanzas y aquí | Dan las mismas cifras |
| Tocar al azar en 24 celulares simulados | 17.609 toques, ningún error |
| Tres años de datos (5.641 movimientos) en un celular seis veces más lento | Cada toque responde en menos de medio segundo |
| Que se lean bien los textos, en 40 pantallas, en claro y en oscuro | Todas pasan |

Los datos de prueba son inventados. **No se ha probado** en un celular de verdad ni en Safari.

## Lo que quedó por fuera, a propósito

- **Avisos con la app cerrada.** Necesitan un servidor 🧮. Por ahora lo que viene se ve en Inicio y
  al abrir Finanzas.
- Leer los mensajes o los extractos del banco, tomarles foto a los recibos, y adivinar cuánto voy a
  gastar.
- Escoger en qué día empieza el mes. Si me pagan otro día y me hace falta, lo digo.
- Recordar el día de pago de una tarjeta que tengo como cuenta. La app sí muestra cuánto debo en ella.

## Qué reviso yo

1. ¿El saldo y el número de movimientos son los que tenía?
2. ¿Anoto un gasto con menos toques?
3. ¿Me gusta el marranito? ¿El movimiento se siente bien, o sobra?
4. ¿Qué me falta para usarla todos los días?

## Cada mes empieza con lo que quedó del anterior

Mandé dos capturas: diciembre había terminado con plata, y enero salía en negativo. Dije: «el mes debe empezar con lo que terminé el anterior, por eso aparece el
balance en negativo». Está en la rama, después de la 0.37.0.

- **En el marranito y en «Seis meses»** se ve «Empezó con», lo que entró, lo que salió y cuánto queda. El final de un mes es el comienzo del otro.
- **Un saldo que puse o corregí** cuenta con lo que empezó ese mes: no es algo que entró.
- **Sin tope, el marranito mide contra todo lo que había:** lo de antes y lo que entró. Por eso también cambia cuánto puedo gastar al día. Con tope, sigue midiendo
  contra el tope.
- **Si termina en negativo,** el siguiente empieza en negativo: falta decir cuánta plata tengo, en Resumen.

## Los topes también se deslizan en Presupuesto

Dije «Dale, empieza con las barras en Presupuesto». Está en la rama, después de la 0.37.1. Es el mismo gesto de [las instrucciones](44-instrucciones-de-cada-modulo.md).
Lo demás es propuesta de Claude:

- **En Presupuesto, «Ajustar»** abre todas las barras en una hoja. Nada cambia hasta «Guardar topes», y se
  puede deshacer.
- **Cada barra dice cuánto suelo gastar ahí,** con una rayita en ese punto: es el promedio de los últimos meses, hasta tres. Si pongo un tope más bajo que lo que ya llevo este mes, lo avisa.
- **El orden:** primero las que tienen tope, y después en lo que más gasto.
- **Si tengo topes por categoría y ninguno para el mes,** no se inventa uno. La suma se ofrece arriba, con un toque.
- **Una sola palabra:** en Finanzas antes decía «límite» para las categorías y «tope» para el mes. Ahora todo es «tope».
- **Un solo camino cuando no hay topes.** Mandé una captura: la pantalla pedía el tope del mes, el botón de deslizar y además un «+» por categoría. Ahora es una sola tarjeta,
  «Poner topes», y debajo «Prefiero uno solo para todo».
- **El promedio no cuenta un mes empezado.** Decía que gasto $ 40.800 al mes por unos días de diciembre. El mes en que empecé a anotar solo cuenta si fue en su primera semana.
