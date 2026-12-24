# Tecnología

## En corto

| Pieza | Recomendación | Desde |
|---|---|---|
| App | Una sola página web que se instala (PWA), con React, Vite y TypeScript: lo mismo de Avocado | Etapa 1 |
| Módulos | Cada uno se descarga al agregarlo, para que la base sea liviana ([11](11-por-piezas.md)) | Etapa 1 |
| Datos | Primero en el celular | Etapa 1 |
| Publicación | GitHub Pages mientras solo la pruebo yo | Etapa 1 |
| | Cloudflare, con dominio propio | Etapa 3 |
| Cuentas y copia en la nube | Supabase: gratis al empezar, de pago con unos 30 clientes | Etapa 3 |
| Cobros | Wompi (ver [03-cobros.md](03-cobros.md)) | Etapa 5 |

## Qué hacer con Avocado y Mis Finanzas

| Opción | Lo bueno | Lo malo |
|---|---|---|
| **A. Juntarlas en una app nueva** ⭐ | Se aprovecha casi todo Avocado. Las viejas siguen funcionando mientras tanto | Mis Finanzas se escribe otra vez como módulo: son unas 900 líneas ✅ |
| **B. Dejarlas como están, con un menú que las abra** | Rápido | Siguen separadas: dos copias, sin Inicio común y sin forma buena de cobrar por módulo |
| **C. Empezar de cero** | Todo nuevo y ordenado | Se bota trabajo que ya funciona |

## Dónde vive el código

**Todo en este repositorio, `pagina`:** una carpeta por módulo, en `src/modulos/`. Alimentación
guarda aquí una copia del código de Avocado, así que la app funciona sin `fitness-` y sin
`app-financiera`, que se quedan quietos.

- Los módulos comparten cosas, como la copia y la forma de guardar, y se prueban juntos. Los datos se los
  cuentan por una cartelera interna ([17](17-la-cartelera.md)).
- Que el código esté junto no hace pesada la app: el celular descarga solo los módulos que
  agrego ([11](11-por-piezas.md)).
- Un módulo nuevo es otra carpeta al lado.

## Cómo paso mis datos sin perderlos

Cada app guarda los datos en su propio «cajón» del navegador, y la nueva no abre el de
las viejas. El puente es el archivo de copia, que las dos ya saben hacer ✅. Así, de paso,
me queda una copia guardada.

1. **En Avocado:** Ajustes → «Guardar una copia». Queda en Descargas
   `avocado-copia-AAAA-MM-DD.json`.
2. **En Mis Finanzas:** Ajustes → «Descargar copia». Queda
   `mis-finanzas-AAAA-MM-DD.json`.
3. Guardo los dos archivos también **fuera del celular** (en Drive o en el computador).
4. **En la app nueva:** «Traer mis datos» y escojo los archivos. Antes de guardar
   muestra lo que encontró: movimientos, metas, deudas, saldo, alimentos anotados,
   agua, pesos y suplementos.
5. Comparo esos números con las apps viejas. Solo si coinciden, acepto.
6. Uso la nueva un mes **sin borrar las viejas**.

**Cuidados**
- No borrar los datos del navegador ni desinstalar las viejas antes del paso 6.
- Avocado y Mis Finanzas comparten dirección (`somoselcosmo.github.io`), y la nueva también
  mientras esté en GitHub Pages. Borrar los datos de ese sitio borra los de **todas**.
- Traer el mismo archivo dos veces no puede duplicar nada.
- La copia de Mis Finanzas no dice de qué app es ✅: la app nueva la reconoce por lo
  que trae adentro.

## Con cuenta, con nube y sin internet

| Opción | Lo bueno | Lo malo |
|---|---|---|
| **A. Solo en el celular**, como hoy | Simple, privado y gratis | Sin copia, si se pierde el celular se pierde todo. No se puede comprobar una compra |
| **B. Primero en el celular, con copia en la nube opcional** ⭐ | Funciona sin internet. Se cambia de celular sin perder nada | Hay que pagar servidor y cumplir más ley |
| **C. Todo en la nube** | Siempre al día en varios equipos | Sin internet no sirve |

**Recomendación: B.** Funcionaría así:
- Todo se guarda primero en el celular y sube cuando hay internet.
- Finanzas gratis se usa **sin cuenta**. La cuenta se pide para comprar o para prender
  la copia en la nube.
- Se entra con un código que llega al correo. No hay contraseñas que cuidar.
- La copia en la nube viene **apagada**; cada persona la prende.
- Para empezar, una cuenta se usa en un celular a la vez. Así no hay cambios cruzados.

### Qué servidor

| | Supabase ⭐ | Cloudflare D1 | Firebase |
|---|---|---|---|
| Entrar con cuenta | Ya viene hecho | Hay que armarlo | Ya viene hecho |
| Precio | Gratis al empezar; el de pago, US$25 al mes ✅ | Gratis hasta 5 GB y 100.000 cambios al día ✅ | Gratis para empezar; las funciones de servidor piden plan de pago 🔎 |
| Lo malo | El plan gratis no hace copias automáticas y se puede pausar si casi no se usa en 7 días ✅ | Más código propio en la parte más delicada | Cuesta más irse a otro lado después 🧮 |

**Recomendación: Supabase.** La entrada con cuenta y los permisos por persona ya vienen
probados. Se empieza con el plan gratis y se paga cuando haya unos 30 clientes (la cuenta
está en [06](06-costos.md)). Cloudflare D1 es el plan B. El país del servidor se escoge una
sola vez ✅: Estados Unidos (el porqué está en [05](05-privacidad-y-seguridad.md)).

### Dos detalles que hay que cuidar
- Las dos apps guardan en `localStorage` ✅, que llega a unos 5 MB por página 🔎. Quien
  anote mucho gastaría cerca de 1,7 MB al año 🧮. La nueva usa **IndexedDB**, que tiene
  más espacio, y le pide al celular que no borre los datos.
- En iPhone, Safari y la app instalada guardan por separado 🔎. Además, Safari borra lo
  guardado si se usa siete días sin tocar la página ✅; la app instalada no entra en esa regla
  🔎. La app debe decir: «instálala primero y anota después».

## Dónde publicarla

| Sitio | ¿Deja vender? | Plan gratis |
|---|---|---|
| **Cloudflare** ⭐ | **Sí.** Su contrato no lo prohíbe ✅ | Páginas sin límite y 100.000 consultas al servidor por día ✅ |
| **Netlify** | Sí 🔎 | 300 créditos al mes. Si se acaban, la página se pausa 🔎 |
| **Vercel** | En el plan gratis, no. En el de pago, sí: US$20 al mes ✅ | El gratis es solo para uso personal o no comercial ✅ |
| **Firebase Hosting** | Falta confirmarlo ❓ | 360 MB de descargas al día 🔎: se queda corto con muchas visitas |
| **GitHub Pages** | **No** ✅ | Sirve para probarla yo, como Avocado, no para vender |

**Recomendación: Cloudflare.** Si algún día no alcanza lo gratis, el plan de pago
empieza en US$5 al mes ✅.

**Mientras solo la pruebo yo, sirve GitHub Pages:** es gratis, ya lo uso con Avocado y no toca
crear otra cuenta. A cambio, el día que pase a Cloudflare llevo mis datos con el archivo de
copia. Los pasos de los dos están en [08-publicar.md](08-publicar.md).

**La única condición que nos toca:** en el plan gratis está prohibido recibir datos de
tarjetas en mi página ✅. Por eso se paga en la de Wompi. El contrato cambia el 15 de
enero de 2027, y la versión nueva dice lo mismo en estos puntos ✅.

**El dominio propio va antes de que entre otra persona (etapa 3).** Si la dirección
cambia después, cada celular deja de ver su cajón y toca pasar los datos con archivo.
Además, la dirección gratis (`workers.dev`) es para proyectos personales, según Cloudflare ✅.

## ¿Y una app para Android?

**Es muy factible, y casi todo lo hecho sirve.** Hay tres formas:

| Forma | Lo bueno | Lo malo |
|---|---|---|
| **A. Instalarla desde la página**, como hoy | $0. Se actualiza sola y se cobra con Wompi | No sale al buscar en Google Play |
| **B. La misma app, empacada para Google Play** ⭐ cuando ya venda | Es el mismo código 🔎. La gente la encuentra y le tiene más confianza | Revisión y reglas de Google. Los módulos se cobran con su sistema 🔎 |
| **C. Hacerla otra vez, solo para Android** | Permite cosas que una página no puede, como widgets | Dos apps que mantener. Hoy no hace falta 🧮 |

**Qué pide Google para la forma B** 🔎
- **Cuenta de desarrollador:** US$25, una sola vez.
- **Prueba previa:** con cuenta personal, 12 personas la usan 14 días seguidos antes de
  publicarla.
- **Cuenta de empresa** para apps de servicios financieros o de salud «como las médicas». Una
  que solo anota gastos y comidas quizás no entra ahí: hay que confirmarlo ❓.
- **Formularios** de finanzas y de salud. Llevar comidas y peso cuenta como salud.
- **Mi nombre y mi dirección quedan a la vista** si vendo con cuenta personal.
- **Comisión:** hoy, 15 % de cada venta. Google anunció una nueva, del 10 % más un cargo por
  usar su cobro, que llegaría aquí el 30 de septiembre de 2027. Ese cargo es del 5 % en
  Estados Unidos y Europa; el de Colombia no está publicado.

**En plata:** de una mensualidad de $15.000, Google se quedaría hoy con $2.250 y Wompi con
$1.306 🧮.

**Lo que conviene desde ahora:** el dominio propio. La app de Google Play queda amarrada a
esa dirección 🔎.

## ¿Vuelvo privados `fitness-` y `app-financiera`?

**Sí, antes de vender, pero no hoy.** Volverlos privados es gratis ✅.

- **La página de Avocado se apaga sola** ✅: GitHub Pages gratis solo funciona con
  repositorios públicos. El Avocado que ya tengo instalado quizás siga abriendo con lo
  que guardó el celular, pero sin actualizaciones y sin poder instalarse otra vez 🧮.
- **Orden seguro:** guardar las copias → tener la app nueva → comprobar mis datos →
  recién ahí, privados.
- **Qué protege:** el código de ahora en adelante. Las copias que otros ya hicieron en
  GitHub siguen públicas, y se borran las estrellas ✅. Hoy ninguno tiene licencia ✅, así
  que nadie tiene permiso de venderlo.
- **No es un candado total:** el código de una página web siempre llega al celular. Lo
  que de verdad cuida las ventas es comprobar la compra en el servidor.
- `pagina` se queda público (decidido el 22 de diciembre). El código del módulo de pago
  también se vería ahí: es la decisión 14 de [07](07-decisiones-abiertas.md).

## Fuentes
- GitHub: [límites de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [cambiar a privado](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility) · [precios](https://github.com/pricing)
- Cloudflare: [precios](https://developers.cloudflare.com/workers/platform/pricing/) · [límites de D1](https://developers.cloudflare.com/d1/platform/limits/) · [contrato de hoy](https://www.cloudflare.com/terms/) y [el de enero de 2027](https://www.cloudflare.com/terms-update/), punto 2.2.1
- Otros sitios: [Netlify](https://www.netlify.com/pricing/) · [Vercel, condiciones](https://vercel.com/legal/terms) y [precios](https://vercel.com/pricing) · [Firebase](https://firebase.google.com/pricing)
- Supabase: [precios](https://supabase.com/pricing) · [copias](https://supabase.com/docs/guides/platform/backups) · [países](https://supabase.com/docs/guides/platform/regions)
- Dirección gratis de Cloudflare: [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
- Android: [empacar una página](https://developer.chrome.com/docs/android/trusted-web-activity) · [cuenta](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) · [prueba con 12 personas](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) · [personal o empresa](https://support.google.com/googleplay/android-developer/answer/13634885?hl=en-EN) · [formulario de finanzas](https://support.google.com/googleplay/android-developer/answer/13849271?hl=en) y [de salud](https://support.google.com/googleplay/android-developer/answer/14738291?hl=en) · [datos a la vista](https://support.google.com/googleplay/android-developer/answer/139626?hl=en) · [reglas de cobro](https://support.google.com/googleplay/android-developer/answer/10281818?hl=en) · [comisión de hoy](https://support.google.com/googleplay/android-developer/answer/112622?hl=en) y [la nueva](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en)
- Guardar en el celular: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) · [WebKit](https://webkit.org/blog/14205/) y [los siete días](https://webkit.org/tracking-prevention/)
