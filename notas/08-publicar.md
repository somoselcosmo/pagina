# Publicar la app, paso a paso

| Cuándo | Dónde | Por qué |
|---|---|---|
| **Ahora**, mientras solo la pruebo yo | **GitHub Pages**, como Avocado | Cuesta $0 y no hay que crear otra cuenta |
| **Antes de que la use otra persona** | **Cloudflare**, con dominio propio | GitHub Pages no deja vender ✅ |

La misma app sirve en los dos sitios, sin cambiarle nada. Quien tenga la dirección puede
abrirla, pero la ve **vacía**: mis datos no salen de mi celular.

**¿GitHub deja probarla ahí?** Sí, mientras no venda. No permite usar Pages para un negocio,
una tienda ni un programa que se cobra ✅. Esta versión no cobra nada y la uso solo yo, así
que cabe 🧮.

> Los pasos salen de la documentación de GitHub y de Cloudflare, leída el 22 de diciembre de
> 2026 ✅. Los botones están en inglés. Si algo se ve distinto, le mando una foto a Claude.

## 1. Prender GitHub Pages

Se hace una sola vez, en el navegador:

1. En GitHub abro el repositorio `pagina` y voy a **Settings → Pages**.
2. En **Build and deployment**, donde dice **Source**, escojo **GitHub Actions**.

Este paso va primero. Si la app llega a `main` antes, esa publicación falla; se arregla como
dice en «Si algo sale mal».

## 2. Pasar la app a `main`

Le escribo a Claude: **«pásalo a main»**. Sin mi permiso no lo hace. Van juntas Finanzas y
Alimentación.

Desde ahí, lo que llega a `main` se publica solo. Primero corren las pruebas de las cuentas:
si algo está mal, no se publica y queda la versión anterior.

## 3. Instalarla en el celular

En unos minutos queda en **<https://somoselcosmo.github.io/pagina/>**.

- **Android:** la abro en Chrome y toco **Instalar** en el aviso que sale en Inicio. Si no
  sale, la opción también está en los tres puntos de Chrome.
- **iPhone:** la abro en **Safari**, toco Compartir y luego «Agregar a inicio».

Desde aquí la abro **siempre con su ícono**. En iPhone, lo que anote en Safari no pasa a la
app instalada 🔎.

## 4. Traer mis datos de Mis Finanzas

1. En Mis Finanzas: Ajustes → **Descargar copia**. Guardo otra igual fuera del celular.
2. En la app nueva: Tienda → **Agregar** Finanzas → **Abrir** → **Traer mis datos de Mis
   Finanzas** → **Escoger el archivo**. Para agregar un módulo hace falta internet, solo esa vez.
3. Antes de guardar muestra lo que encontró. Lo comparo con Mis Finanzas: el saldo está en
   su Inicio y el número de movimientos, al final de sus Ajustes.
4. Si coincide, toco **Traer estos datos**.

**No borro Mis Finanzas.** Uso la nueva un mes y comparo de vez en cuando.

## 5. Traer mis datos de Avocado

1. En Avocado: Ajustes → **Guardar una copia**. Guardo otra igual fuera del celular.
2. En la app nueva: Tienda → **Agregar** Alimentación → **Abrir** → **Traer mis datos de
   Avocado** → **Escoger el archivo**. Si ya la estoy usando, ese botón está en sus Ajustes.
3. Marco los permisos que acepto. El del peso va aparte: si no lo marco, no llegan ni el peso
   ni los datos del cuerpo, y la meta queda con el mismo número.
4. Comparo los números con Avocado. Si coinciden, toco **Traer estos datos**.
5. En Ajustes toco **Guardar una copia** y la mando a Drive. Esa copia ya trae las dos cosas.

**Tampoco borro Avocado** hasta que pase el mes.

## Cuidados mientras esté en GitHub Pages

- **Comparte dirección con Avocado y Mis Finanzas.** Si en el navegador borro los datos de
  `somoselcosmo.github.io`, se borran los de **las tres**. No lo hago, y guardo mis copias
  fuera del celular.
- **La dirección cambia una vez**, al pasar a Cloudflare. Ese día llevo mis datos con el
  archivo de copia; los pasos están al final.
- **Desde ahí no se vende ni se cobra**, y no se la paso a clientes.

## Con cada cambio

1. Claude me muestra lo nuevo con datos inventados, en fotos, en video o en una muestra
   privada. Si me gusta, digo «pásalo a main».
2. Se publica solo.
3. En el celular sale **«Hay una versión nueva»** y toco **Actualizar**. Lo anotado no se toca.

## Si algo sale mal

- **No publicó:** en GitHub abro `pagina` → **Actions** y toco el intento con la equis roja.
  Copio las últimas líneas y se las mando a Claude. Antes miro que no salga ninguna clave.
- **Se me olvidó el paso 1:** lo hago ahora. Luego, en **Actions → Publicar en GitHub Pages**,
  toco **Run workflow** y confirmo con el otro botón que dice lo mismo.
- **La versión nueva quedó mal:** le escribo a Claude «vuelve a la versión anterior».

## Más adelante: pasar a Cloudflare

Se hace **antes de que la use otra persona** (etapa 3), mejor desde un computador. La cuenta
la creo yo: Claude me guía, pero no entra en ella.

**1. Crear la cuenta**
1. Entro a [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up), escribo mi
   correo y una contraseña, y toco **Create Account**.
2. Abro el correo que me llega y confirmo.
3. Prendo la verificación en dos pasos: **My Profile → Authentication → Add**. Los códigos
   de respaldo los guardo fuera del celular.

La cuenta empieza en el plan gratis ✅. Si algo pide una tarjeta, paro y pregunto.

**2. Conectar el repositorio**
1. Voy a **Workers & Pages → Create application → GitHub**.
2. Entro a GitHub con la cuenta `somoselcosmo`. Cuando pida permiso, escojo **Only select
   repositories** y marco solo `pagina`.
3. Escojo `pagina`, lleno las casillas así y toco **Save and Deploy**:

| Casilla | Qué va |
|---|---|
| Nombre del proyecto | `pagina` |
| Git branch | `main` |
| Build command | `npm run publicar` |
| Deploy command | `npx wrangler deploy` (ya viene escrito) |

**3. Ponerle mi dominio antes de anotar nada**
- Primero queda en una dirección como `https://pagina.ALGO.workers.dev`. Es para proyectos
  personales, según Cloudflare ✅: sirve para mirar, no para dársela a otros.
- **ALGO se ve en público.** Que no lleve mi nombre ni mi correo. Se cambia en **Workers &
  Pages**, donde dice **Your subdomain → Change**.
- El dominio se compra una vez y se renueva cada año ([04](04-tecnologia.md) y
  [06](06-costos.md)). Con él, la dirección ya no vuelve a cambiar.

**4. Llevar mis datos**
1. En la app de GitHub Pages: Ajustes → **Guardar una copia**.
2. Instalo la de la dirección nueva y voy a Ajustes → **Traer datos → Esta app** → **Escoger
   el archivo**.
3. Comparo los números. Si coinciden, quito del celular el ícono anterior.
4. Le pido a Claude que apague la publicación en GitHub Pages.

Si una versión sale mal allá, vuelvo a la anterior en **Workers & Pages → pagina →
Deployments**, con los tres puntos de la versión buena y **Rollback** ✅.

## Fuentes
- GitHub Pages: [qué no permite y sus límites](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [cómo queda la dirección](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [prenderlo](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [publicar otra vez a mano](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)
- Cuenta de Cloudflare: [crearla](https://developers.cloudflare.com/fundamentals/account/create-account/) · [verificación en dos pasos](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/) · [plan gratis](https://developers.cloudflare.com/workers/platform/pricing/)
- Publicar en Cloudflare: [conectar GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/) · [permisos en GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/) · [casillas](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [dirección workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) · [volver a una versión anterior](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
