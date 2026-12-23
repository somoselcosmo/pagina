# La app por piezas

**La pregunta:** ¿la app base puede ser liviana, y cada módulo descargarse de verdad adentro
cuando lo agrego?

**Respuesta: sí, y de forma muy confiable.** Claude la armó así en una copia aparte y le hizo
la vida difícil. Mi app no ha cambiado. Falta verla en un celular de verdad. Me toca decidir
si se hace: es la decisión 18 de [07](07-decisiones-abiertas.md).

## Cómo funciona

No es una app dentro de otra. Sigue siendo **una sola app, hecha de piezas**: la base trae
Inicio, Tienda y Ajustes, y cada módulo es una pieza aparte.

1. Instalo la app y baja solo la base.
2. Toco **Agregar** y el celular baja ese módulo. Revisa que llegó completo, y solo entonces
   lo pone en Inicio.
3. Desde ahí funciona sin internet, como ahora.
4. Cuando sale una versión nueva, baja solo lo que cambió. Si algo no llega, sigo con la que
   tenía, completa.
5. Si quito un módulo, se borra lo que pesaba. Mis datos se quedan.

Partir una app y bajar cada parte cuando hace falta es una práctica conocida ✅. Lo que hubo que
cuidar es que nada quede a medias.

## Cuánto pesa (medido)

| | Hoy | Por piezas |
|---|---|---|
| La base | 655 KB, con todo adentro | 438 KB |
| Agregar Finanzas | 0 | 41 KB |
| Agregar Alimentación | 0 | 179 KB |
| **Con los dos módulos** | **655 KB** | **659 KB** |

- **Hoy el ahorro es pequeño:** la app completa pesa menos que una foto del celular 🧮. El
  ahorro crece con cada módulo nuevo, sobre todo si trae fotos o sonidos.
- **Abre casi igual:** 0,39 segundos hoy y 0,42 por piezas, en un celular lento simulado.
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

## Dos fallas de la app de hoy

Salieron buscando lo peor. Son de Chrome, necesitan un instante exacto y no borran datos. Por
piezas quedaron resueltas:

| Qué pasa | Hoy | Por piezas |
|---|---|---|
| Abro la app justo cuando termina de entrar una versión nueva, y la pantalla queda en blanco | 3 de 138 | 0 de 326 |
| El celular cierra la app a la fuerza mientras guarda una versión nueva, y después no abre | 4 de 158 | 0 de 254 |

Esos números son buscando el instante a propósito: en el uso normal es muy raro. **Si me llega
a pasar:** reinicio el celular y la abro otra vez. No borro los datos ni la desinstalo.

Hay otra pequeña, que pasa hoy y también por piezas: el aviso «Hay una versión nueva» empuja la
pantalla hacia abajo. Si justo estoy tocando un botón, puedo tocar otro. Queda por arreglar.

## Qué cuesta

- **Agregar un módulo necesita internet, una sola vez.** Hoy no.
- La parte que trabaja sin internet pasa a ser código nuestro, unas 500 líneas, en vez de una
  librería conocida. Por eso tantas pruebas.
- Mientras se actualiza un módulo que cambió, ocupa el doble por un rato.

## Reglas para los módulos que vengan (propuesta de Claude)

- Un módulo no usa código de otro. Lo que compartan va en la base.
- Las fotos y los sonidos van en archivos de máximo 1 MB: si se corta la señal, sigue donde
  iba.
- Si un módulo pesa más de 5 MB, la Tienda lo dice antes de bajarlo.
- Que uno de pago se entregue solo a quien lo compró se programa junto con los cobros.

## Qué falta comprobar

- **Un celular de verdad, y un iPhone.** Todo se probó en Chrome, simulando celulares.
- **En iPhone, siempre instalada**, con piezas o sin ellas: Safari borra lo guardado si lo uso
  siete días sin tocar la página ✅. La app instalada no entra en esa regla 🔎.

## Si digo «hazlo por piezas»

1. Claude pasa el ensayo a la rama y repite todas las pruebas.
2. Digo «pásalo a main» y se publica.
3. En el celular sale **«Hay una versión nueva»** y toco **Actualizar**. No reinstalo nada y
   mis datos siguen ahí.

El ensayo quedó en [ensayos/por-piezas.patch](ensayos/por-piezas.patch). Para quien programe:
`git apply` sobre la versión 0.2.0, subir la versión a 0.3.0 y poner al día las notas 02 y 04.

## Fuentes
- MDN: [partir una app](https://developer.mozilla.org/en-US/docs/Glossary/Code_splitting) · [bajar una parte cuando hace falta](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) · [espacio y borrado](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- WebKit (Safari): [qué se borra a los siete días](https://webkit.org/tracking-prevention/)
