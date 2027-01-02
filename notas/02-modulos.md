# Módulos

## La tienda de módulos

**Cambió el 28 de diciembre de 2026:** desde la 0.28.0 no hay Tienda. Todos los módulos salen en Inicio, y cada uno se presenta y se
descarga la primera vez que lo toco ([34](34-presentacion-de-cada-modulo.md)). Si algún día se vende, falta decidir dónde se paga. Lo
que sigue es como se pensó al comienzo.

**Decidido el 22 de diciembre:** una sola app con una **tienda adentro**. Desde ahí se
compran y se agregan los módulos.

1. Instalo la app una sola vez. En el celular se ve **un solo ícono**.
2. Adentro hay una sección **Tienda**, con una tarjeta por módulo: ícono, qué hace, qué
   datos guarda, precio y un botón.
3. Si es gratis, se agrega. Si es de pago, primero se paga.
4. El módulo se descarga y aparece en **Inicio**. Necesita internet esa vez; después funciona
   sin internet ([11](11-por-piezas.md)).
5. **Quitar** libera lo que pesaba. La compra y los datos se quedan: borrar los datos es otro
   botón, con confirmación.

| Tarjeta | Precio de ejemplo | Botón |
|---|---|---|
| Finanzas | Gratis | Agregar |
| Alimentación | $60.000 una vez | Comprar |
| Mercado | — | Agregar |
| Todos los módulos (cuando haya 2 o 3 de pago) | $15.000 al mes | Suscribirme |

El botón de un módulo que ya tengo dice **Abrir**.

**La Tienda crece por etapas**
- **Etapa 1, solo yo:** «Agregar» y «Quitar», sin precios.
- **Etapa 4:** «Comprar» muestra cómo pagar por Nequi, y yo activo el módulo.
- **Etapa 5:** «Comprar» abre la página de Wompi y el módulo se activa solo.

**Lo que hay que cuidar**
- Comprar o agregar un módulo necesita internet. Usar los que ya tengo, no.
- Cada módulo pesa aparte, para que la base siga liviana aunque haya muchos.
- Solo hay módulos míos: nadie más publica ahí ❓.
- No se llama «App Store»: ese nombre es de Apple.
- Hoy nadie cobra comisión por vender en mi tienda, aparte del medio de pago. Si algún día
  la app entra a la App Store o a Google Play, los módulos tendrían que venderse con el
  cobro de esa tienda 🔎 (Android, en [04](04-tecnologia.md)).

### Por qué una sola app

| Opción | Lo bueno | Lo malo |
|---|---|---|
| **A. Una sola app; los módulos se agregan** ✔ | Un ícono, una cuenta y una copia. Los módulos se ayudan: Inicio junta plata y comida | Si la app falla, fallan todos. Hay que probar bien cada cambio |
| **B. Una app aparte por módulo** | Cada una es liviana. Si una falla, las otras siguen | Varios íconos, cuentas y copias. Sin internet no comparten datos. Más trabajo |
| **C. Una app, con un ícono directo por módulo** | Se entra derecho a Finanzas | En iPhone cada ícono guarda sus datos por separado 📰. Se mira después |

## Lista de módulos

| Módulo | Precio | Estado |
|---|---|---|
| **Inicio** | Siempre vienen | Etapa 1 |
| **Finanzas** | **Gratis, de cortesía** | [Programado](13-finanzas-completa.md). Viene de Mis Finanzas |
| **Alimentación** | De pago | [Programado](12-recuperar-avocado.md). Es Avocado, el mismo código, y desde la 0.17.0 tiene [la Cocina](25-la-cocina.md) |
| **Mercado** (lista de compras y precios) | De pago | [Programado](18-mercado.md). Es el primero que nace en esta app |
| **Hábitos** (lo que quiero hacer cada día) | De pago | [Programado](19-habitos.md) |
| **Ánimo** (cómo me siento, como el clima) | De pago ❓ | [Programado](20-animo.md) |
| **La casa** (lo que toca hacerle cada tanto) | De pago ❓ | [Apagada](22-la-casa.md) desde la 0.37.0: más adelante será algo completamente diferente |
| **El almanaque** (qué toca hoy, en hojas que se arrancan) | De pago ❓ | [Programado](23-el-almanaque.md) |
| **La estantería** (lo que leo, veo y oigo) | De pago ❓ | [Programado](24-la-estanteria.md) |
| **Salud** (el ejercicio, si estoy en mejor forma y lo del médico) | De pago ❓ | [Programado](28-salud.md) |
| **Carro y moto** (SOAT, tecnomecánica, gasolina) | De pago | Idea ❓. Dónde va se piensa otra vez, porque [La casa se apagó](22-la-casa.md) |

Para escoger el siguiente: ¿lo usaría yo?, ¿aprovecha datos que ya están?, ¿alguien pagaría?
Así se escogió Mercado, el 24 de diciembre: une Alimentación con Finanzas.

### El orden: primero muchos módulos

**Decidido el 25 de diciembre de 2026:**
1. Primero se crean **todos los módulos que se pueda**.
2. Después se mejoran, **uno a uno**.
3. Si una idea cabe dentro de un módulo que ya existe, no se hace aparte. Se anota aquí y espera a que haya
   muchos más módulos.

**Lo último programado:** [lo que estoy dejando](32-habitos-que-se-dejan.md), dentro de Hábitos.

**No es un módulo:** [La mensajería](33-la-mensajeria.md), otra manera de anotar desde Inicio: se escribe todo junto y cada cosa queda en su módulo. Programada en la 0.27.0.

**Lo que está esperando:** [Experimentos](31-experimentos.md). **Sueño** quedó dentro de Salud, en la 0.33.0 ([40](40-el-sueno.md)). Las recetas y el menú de la semana, que eran lo único anotado aquí, ya están
programados dentro de Alimentación: [la Cocina](25-la-cocina.md).

### Finanzas
- **Ya existe** ✅ ([13](13-finanzas-completa.md)): gastos e ingresos, cuentas, pagos fijos (ahí van
  las suscripciones), tope del mes, límites, metas, deudas, categorías propias y tabla para Excel.
- **Se agrega en la etapa 2:** «Tu ahorro» (abajo).
- No pide claves del banco.

### Alimentación
- **Es Avocado** ✅ ([12](12-recuperar-avocado.md)): diario de comidas, meta de calorías que sale
  sola, agua, peso, suplementos, progreso y alimentos propios.
- **Y la Cocina** ✅ ([25](25-la-cocina.md)), que Avocado no tiene: recetas paso a paso, el menú de la semana y lo que falta
  comprar. Se puede usar sin poner los datos del cuerpo.
- **Ya cumple** ✅: avisa que no reemplaza a un profesional, y anota suplementos sin
  recomendarlos.
- **Falta antes de que la use otra persona:** el permiso para los datos de salud, que sirva sin
  dar el peso (la ley no deja obligar a dar datos sensibles, ver
  [05](05-privacidad-y-seguridad.md)) y que sea solo desde los 18.
- **Antes de venderlo:** cambiar la lista de alimentos por la nuestra, y que la revise un
  nutricionista (abajo).

### Mercado
- **Ya existe** ✅ ([18](18-mercado.md)): la lista por pasillos, cuánto voy a gastar, lo que se debe estar acabando,
  las compras guardadas y mandar la lista por WhatsApp.
- **Se ayuda de los otros dos:** mira cuánto queda para mercado y anota el gasto en Finanzas, y propone lo que más como
  según Alimentación. Sin ellos sirve igual.
- Los precios son los que escribo yo. No salen de internet.

## De dónde salen los alimentos

**Decidido el 22 de diciembre:** para vender hace falta una base propia, sin datos del ICBF. Ya
está hecha: 507 alimentos y platos, con la fuente de cada uno.

**Hoy la app usa la lista de Avocado**, de 113 alimentos, porque Alimentación es la misma app y
solo la uso yo. La nuestra está guardada en [`alimentos/`](../alimentos/LEEME.md) y vuelve antes de
vender.

| Fuente | ¿Sirve para vender? | ¿Está en nuestra base? |
|---|---|---|
| **USDA FoodData Central** | Sí. Es de dominio público; piden citarla ✅ | Sí. La app tiene que citarla |
| **Recetas propias** (platos de aquí) | Sí, son nuestras. Suman ingredientes del USDA | Sí |
| **Tabla del ICBF** | **No, sin permiso escrito.** Sus condiciones prohíben el uso comercial ✅ | No |
| **Lista de Avocado** | No: mezcla datos del USDA, del ICBF y estimaciones, sin decir cuál es cuál ✅ | No |
| **Open Food Facts** (código de barras) | Sí, pero hay que citarla y compartir la base que salga de mezclarla 🔎 | Todavía no. Después, y aparte |

**Lo que falta antes de vender:** las cantidades de las recetas y varias porciones son un
cálculo de Claude 🧮. Hay que pesarlas y pedirle a un nutricionista que revise
[la tabla](../alimentos/tabla-para-revisar.csv).

## Tu ahorro: cuentas honestas

1. Solo con los datos de la persona. Sin 3 meses completos para comparar, la app
   dice «todavía no hay datos suficientes».
2. Se muestra la cuenta, no solo el resultado.
3. Si gastó más, también lo dice.
4. Se resta lo que pagó por la app.
5. Dice «gastaste menos», no «la app te ahorró»: la app no sabe por qué bajó el gasto.
6. Lo que ya se contó en una categoría no se suma otra vez.

**Ejemplo** (números inventados):

| Cuenta del mes | Valor |
|---|---|
| Domicilios: promedio de mis 3 primeros meses | $280.000 |
| Domicilios: este mes | $190.000 |
| Gasté menos | $90.000 |
| Suscripción que cancelé | + $25.000 |
| Lo que pagué por la app | − $15.000 |
| **Diferencia del mes** | **$100.000** |

Lo que se aparta para una meta se muestra aparte: es plata guardada, no gasto que bajó.

**En la publicidad**, todo caso inventado lleva la palabra «Ejemplo». Lo que se
anuncia obliga, y la publicidad engañosa está prohibida (Ley 1480, artículos 29 y 30) ✅.

## Fuentes
- Alimentos: [USDA FoodData Central](https://fdc.nal.usda.gov/) y sus [condiciones de uso](https://fdc.nal.usda.gov/api-guide) · [Open Food Facts, condiciones](https://world.openfoodfacts.org/terms-of-use) · [ICBF, tabla de composición](https://www.icbf.gov.co/nutricion/tabla-de-composicion-de-alimentos-colombianos) y sus [condiciones de uso](https://www.icbf.gov.co/instituto/politicas-portal)
- Íconos en iPhone: [firt.dev](https://firt.dev/ios-14/)
- Cobro de Apple dentro de las apps: [Apple](https://developer.apple.com/in-app-purchase/)
- Publicidad: [Ley 1480 de 2011](https://www.sic.gov.co/sites/default/files/files/Nuestra_Entidad/Publicaciones/DO%2048220%20Ley%201480%2012%2010%2011%20Estatuto%20del%20Consumidor.pdf)
