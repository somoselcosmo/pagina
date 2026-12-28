# La app por piezas

Versión 0.3.0, del 22 de diciembre de 2026. Está en `main` desde el 23, junto con la 0.4.0.

**Qué cambió:** la app base es liviana, y cada módulo se descarga cuando lo agrego en la
Tienda. Por lo demás se ve y se usa igual.

**Desde la 0.28.0 no hay Tienda:** cada módulo se descarga desde su presentación, en Inicio ([34](34-presentacion-de-cada-modulo.md)).

## Cómo funciona

No es una app dentro de otra. Sigue siendo **una sola app, hecha de piezas**: la base trae
Inicio, Tienda y Ajustes, y cada módulo es una pieza aparte.

1. Instalo la app y baja solo la base.
2. Toco **Agregar** y el celular baja ese módulo. Revisa que llegó completo, y solo entonces
   lo pone en Inicio.
3. Desde ahí funciona sin internet, como siempre.
4. Cuando sale una versión nueva, baja solo lo que cambió. Si algo no llega, sigo con la que
   tenía, completa.
5. Si quito un módulo, se borra lo que pesaba. Mis datos se quedan.

Partir una app y bajar cada parte cuando hace falta es una práctica conocida ✅. Lo que hubo que
cuidar es que nada quede a medias.

## Cuánto pesa (medido)

| | Antes (0.2.0) | Por piezas (0.3.0) |
|---|---|---|
| La base | 655 KB, con todo adentro | 438 KB |
| Agregar Finanzas | 0 | 41 KB |
| Agregar Alimentación | 0 | 179 KB |
| **Con los dos módulos** | **655 KB** | **659 KB** |

- **En la 0.7.0**, con Avocado tal cual y Finanzas completa: la base, 440 KB; Finanzas, 172; y
  Alimentación, 168.
- **En la 0.8.0**, con el mismo estilo en toda la app: la base, 396 KB; Finanzas, 124; y
  Alimentación, 166.
- **En la 0.11.0**, con Mercado: la base, 445 KB; Finanzas, 100; Alimentación, 166; y Mercado, 74. Lo
  que usan Finanzas y Mercado quedó en la base, para no bajarlo dos veces: por eso ella creció y
  Finanzas bajó.
- **Por ahora el ahorro es pequeño:** la app completa pesa menos que una foto del celular 🧮. El
  ahorro crece con cada módulo nuevo, sobre todo si trae fotos o sonidos.
- **Abre casi igual:** 0,39 segundos antes y 0,42 por piezas, en un celular lento simulado.
- **El espacio alcanza:** Chrome y Safari dejan que una página use hasta cerca del 60 % del
  disco ✅.
- **Sirve para vender:** por piezas, el servidor puede entregar un módulo de pago solo a quien
  lo compró. Con todo junto, el código le llega a todo el mundo.

## Cómo se probó

| Prueba | Resultado |
|---|---|
| Todo lo que ya hacía la app: 212 pruebas de cuentas y 148 en celulares simulados, como en Cloudflare y como en GitHub Pages | Pasa |
| De esas, 31 son casos difíciles: se corta la señal, llega un archivo dañado, el celular está lleno, sale otra versión a la mitad | Pasan |
| 269 celulares simulados con 8.070 sucesos al azar: sin señal, cierres, versiones nuevas, módulos que entran y salen | Ningún módulo agregado dejó de abrir y no se perdió ningún dato |
| Cerrar la app a la fuerza justo mientras guarda, 435 veces | Siempre volvió a abrir |
| Pasar de la versión publicada a esta, y devolverse | Los datos quedan idénticos |
| 34 pantallas, antes y después | Iguales, menos dos frases que se cambiaron |
| 15 errores puestos a propósito, para ver si las pruebas se dan cuenta | Descubrieron 14. El otro es un caso de milésimas de segundo que no se pudo repetir |

Los datos de prueba son inventados.

## Dos fallas que se resolvieron

Salieron buscando lo peor en la versión anterior. Son de Chrome, necesitan un instante exacto y
no borran datos:

| Qué pasaba | Antes | Por piezas |
|---|---|---|
| Abro la app justo cuando termina de entrar una versión nueva, y la pantalla queda en blanco | 3 de 138 | 0 de 326 |
| El celular cierra la app a la fuerza mientras guarda una versión nueva, y después no abre | 4 de 158 | 0 de 254 |

Esos números son buscando el instante a propósito: en el uso normal es muy raro. **Si me llega
a pasar al dejar la 0.2.0**, que es la que tengo: reinicio el celular y la abro otra vez. No
borro los datos ni la desinstalo.

**Había otra pequeña, ya arreglada en la 0.5.0:** el aviso «Hay una versión nueva» empujaba la
pantalla hacia abajo, y uno podía tocar otro botón. Ahora sale abajo, encima de los botones, y
nada se corre.

## Qué cuesta

- **Agregar un módulo necesita internet, una sola vez.** Antes no.
- La parte que trabaja sin internet pasa a ser código nuestro, unas 500 líneas, en vez de una
  librería conocida. Por eso tantas pruebas.
- Mientras se actualiza un módulo que cambió, ocupa el doble por un rato.

## Reglas para los módulos que vengan (propuesta de Claude)

- Un módulo no usa código de otro. Lo que compartan va en la base, y los datos, por la [cartelera](17-la-cartelera.md).
- Las fotos y los sonidos van en archivos de máximo 1 MB: si se corta la señal, sigue donde
  iba.
- Si un módulo pesa más de 5 MB, la Tienda lo dice antes de bajarlo.
- Que uno de pago se entregue solo a quien lo compró se programa junto con los cobros.

## Qué falta comprobar

- **Un celular de verdad, y un iPhone.** Todo se probó en Chrome, simulando celulares.
- **En iPhone, siempre instalada**, con piezas o sin ellas: Safari borra lo guardado si lo uso
  siete días sin tocar la página ✅. La app instalada no entra en esa regla 🔎.

## Qué reviso yo en el celular

No reinstalo nada:

1. Sale **«Hay una versión nueva»** y toco **Actualizar**. ¿Mis datos siguen ahí?
2. Pongo el celular en modo avión. ¿Abren los módulos que tengo?
3. Con internet otra vez, quito Finanzas y la agrego de nuevo. ¿Vuelve con mis datos?

## Fuentes
- MDN: [partir una app](https://developer.mozilla.org/en-US/docs/Glossary/Code_splitting) · [bajar una parte cuando hace falta](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) · [espacio y borrado](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- WebKit (Safari): [qué se borra a los siete días](https://webkit.org/tracking-prevention/)
