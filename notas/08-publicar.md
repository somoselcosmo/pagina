# Publicar la app, paso a paso

Se hace **una sola vez**, mejor desde un computador, y cuesta $0. La cuenta la creo yo:
Claude me guía, pero no entra en ella.

> Los pasos salen de la documentación de Cloudflare, leída el 22 de diciembre de 2026 ✅.
> Sus botones están en inglés. Si algo se ve distinto, le mando una foto a Claude.

## 1. Pasar la app a `main` ✔

Hecho el 22 de diciembre con la entrega 1. Cloudflare publica lo que haya en `main`, así que
para cada entrega nueva le escribo a Claude: **«pásalo a main»**. Sin esa frase no lo hace.

## 2. Crear la cuenta de Cloudflare

1. Entro a [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up), escribo mi
   correo y una contraseña, y toco **Create Account**.
2. Abro el correo que me llega y confirmo.
3. Prendo la verificación en dos pasos: **My Profile → Authentication → Add**. Los códigos
   de respaldo los guardo fuera del celular.

La cuenta empieza en el plan gratis ✅. **No hay que comprar nada:** si algo pide una
tarjeta, paro y pregunto.

## 3. Conectar el repositorio

1. Voy a **Workers & Pages → Create application → GitHub**.
2. Entro a GitHub con la cuenta `somoselcosmo`. Cuando pida permiso, escojo **Only select
   repositories** y marco solo `pagina`.
3. Escojo `pagina` y lleno las casillas así:

| Casilla | Qué va |
|---|---|
| Nombre del proyecto | `pagina` |
| Git branch | `main` |
| Build command | `npm run publicar` |
| Deploy command | `npx wrangler deploy` (ya viene escrito) |

4. Toco **Save and Deploy** y espero a que termine.

`npm run publicar` corre primero las pruebas de las cuentas. Si algo está mal, no publica y
se queda la versión anterior.

## 4. Revisar la dirección antes de anotar nada

Queda parecida a `https://pagina.ALGO.workers.dev`.

- **ALGO se ve en público.** Que no lleve mi nombre ni mi correo. Se cambia en **Workers &
  Pages**, donde dice **Your subdomain → Change**.
- **Se cambia ahora o no se cambia:** mis datos quedan atados a la dirección. Si después
  cambia, la app abre vacía y toca traer los datos con la copia.
- Cualquiera con la dirección puede abrir la app, pero la ve **vacía**. Mis datos no salen
  de mi celular.

## 5. Instalarla en el celular

- **Android:** abro la dirección en Chrome y toco **Instalar** en el aviso que sale en
  Inicio. Si no sale, la opción también está en los tres puntos de Chrome.
- **iPhone:** la abro en **Safari**, toco Compartir y luego «Agregar a inicio».

Desde aquí la abro **siempre con su ícono**. En iPhone, lo que anote en Safari no pasa a la
app instalada 🔎.

## 6. Traer mis datos de Mis Finanzas

1. En Mis Finanzas: Ajustes → **Descargar copia**. Guardo otra igual fuera del celular.
2. En la app nueva: Tienda → **Agregar** Finanzas → **Abrir** → **Traer mis datos de Mis
   Finanzas** → **Escoger el archivo**.
3. Antes de guardar muestra lo que encontró. Lo comparo con Mis Finanzas: el saldo está en
   su Inicio y el número de movimientos, al final de sus Ajustes.
4. Si coincide, toco **Traer estos datos**.
5. En Ajustes toco **Guardar una copia** y la mando a Drive.

**No borro Mis Finanzas.** Uso la nueva un mes y comparo de vez en cuando.

## 7. Traer mis datos de Avocado

Cuando Alimentación ya esté en `main`:

1. En Avocado: Ajustes → **Guardar una copia**. Guardo otra igual fuera del celular.
2. En la app nueva: Tienda → **Agregar** Alimentación → **Abrir** → **Ya uso Avocado: traer
   mis datos** → **Escoger el archivo**.
3. Marco los permisos que acepto. El del peso va aparte: si no lo marco, no llegan ni el peso
   ni los datos del cuerpo, y la meta queda con el mismo número.
4. Comparo los números con Avocado. Si coinciden, toco **Traer estos datos**.
5. En Ajustes toco **Guardar una copia** y la mando a Drive. Esa copia ya trae las dos cosas.

**Tampoco borro Avocado** hasta que pase el mes.

## Después, con cada cambio

1. Claude me deja ver lo nuevo en una muestra privada, con datos inventados. Si me gusta,
   digo «pásalo a main».
2. Cloudflare lo publica solo.
3. En el celular sale **«Hay una versión nueva»** y toco **Actualizar**. Lo anotado no se toca.

## Si algo sale mal

- **No publicó:** abro ese intento en Cloudflare, copio las últimas líneas y se las mando a
  Claude. Antes miro que no salga ninguna clave.
- **La versión nueva quedó mal:** vuelvo a la anterior en **Workers & Pages → pagina →
  Deployments**, con los tres puntos de la versión buena y **Rollback** ✅.
- **Hay otra dirección con algo antes de `pagina`:** es de prueba. Sirve para mirar, no para
  anotar, porque cada dirección guarda sus datos aparte.

## Antes de que la use otra persona

Las direcciones `workers.dev` son para proyectos personales, según Cloudflare ✅. Por eso el
**dominio propio** va antes de la etapa 3 (ver [04](04-tecnologia.md)).

## Fuentes
- Cuenta: [crearla](https://developers.cloudflare.com/fundamentals/account/create-account/) · [verificación en dos pasos](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/) · [plan gratis](https://developers.cloudflare.com/workers/platform/pricing/)
- Publicar: [conectar GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/) · [permisos en GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/) · [casillas](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- Después: [dirección workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) · [volver a una versión anterior](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) · [direcciones de prueba](https://developers.cloudflare.com/workers/previews/)
