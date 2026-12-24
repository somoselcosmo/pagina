# Entrega 1: base, Tienda y Finanzas ✅ programada

**Esta nota cuenta cómo era la 0.1.0**, del 22 de diciembre de 2026. Finanzas cambió mucho en la
0.7.0: lo de ahora está en [13](13-finanzas-completa.md).

## Qué trae

| Parte | Qué hace |
|---|---|
| **Inicio** | Mi saldo, los gastos del mes y el botón «Anotar». Avisa si falta instalarla o guardar una copia |
| **Tienda** | Finanzas se agrega, se abre y se quita. Alimentación sale como «Pronto». Sin precios |
| **Finanzas** | Lo de Mis Finanzas: gastos, ingresos, presupuestos, metas, deudas, categorías propias y tabla para Excel |
| **Ajustes** | Una sola copia para todo, traer datos, y modo claro, oscuro o automático |

**Nuevo frente a Mis Finanzas**
- Teclado propio para el monto, grande y al alcance del pulgar, con tecla de tres ceros.
- Lo que se borra se puede deshacer.
- Al traer un archivo escojo: agregar lo que falta o dejar solo lo del archivo. Y puedo
  volver a como estaba antes.
- El modo claro u oscuro se puede escoger.

## Cómo se ve

**Así se veía en la primera entrega.** Desde la 0.8.0 toda la app usa el estilo de Finanzas y
Alimentación ([14](14-mismo-estilo.md)).

- **Baldosas**, como las de los pisos de las casas viejas. Cada módulo tiene la suya. En la
  Tienda está solo dibujada; al agregar el módulo, se pinta.
- **Azul añil** en los botones y **amarillo mango** solo en «Anotar», que es lo que más uso.
- La letra es **Archivo**, libre para uso comercial. Va guardada dentro de la app.
- El nombre «Mis módulos» es **provisional**. Se cambia en un solo sitio cuando lo decida.

## Cómo se probó

Pasan las **126 pruebas** de cuentas y guardado y las **55 en celulares simulados**. Lo que
más importa:

| Prueba | Resultado |
|---|---|
| Pantallas de 320 a 412 de ancho, acostado, con letra grande, en claro y en oscuro | Nada se corta |
| Teclado abierto, en 5 celulares simulados | No tapa los botones |
| Sin internet, con el servidor apagado | Abre, anota y guarda la copia |
| Los mismos datos aquí y en Mis Finanzas | Números iguales: 6 meses, 173 movimientos, 49 totales por categoría, y 6 metas y deudas |
| Una descarga dañada, mala señal o un celular que no responde | No queda en blanco ni pierde lo anotado |
| La publicación, con la herramienta de Cloudflare y sin publicar | Funciona |

Los datos de prueba son inventados.

**Lo que no se ha probado:** un celular de verdad. El iPhone se imitó con Chrome, no con
Safari, así que ahí puede salir alguna sorpresa.

## Qué reviso yo en el celular

1. ¿Se instala y abre en modo avión?
2. ¿Anoto un gasto con una sola mano?
3. ¿El teclado tapa algún botón?
4. ¿Se lee bien de día y de noche?
5. ¿El saldo y el número de movimientos son los mismos de Mis Finanzas?
6. ¿Encuentro la copia en Drive?

Si algo sale mal, le mando a Claude una foto de la pantalla, sin mis números.

## Qué sigue

La [entrega 2: Alimentación](10-entrega-2.md), con lo que ya hace Avocado y mis datos de allá.
