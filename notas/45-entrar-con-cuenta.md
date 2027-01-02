# Entrar con cuenta

El 2 de enero de 2027 dije: «vamos a trabajar en la opción de ingresar con cuenta, usaremos supabase», y después pedí «que esté la opción de ingresar con Google» y empezar a hacer
«que funcione desde el primer momento».

**Está programado en la rama, con Google, y apagado:** no se ve en la app hasta que `src/cuenta/proyecto.json` tenga los dos datos del proyecto. Falta que yo cree el proyecto
([pasos](#los-pasos-que-me-tocan)) y probarlo de verdad. El código al correo queda para después. El boceto se borró y sigue en el historial de Git.

Marcas: ✅ leído en la página oficial el 2 de enero de 2027 · 🧮 conclusión de Claude · ❓ por decidir.

## Para qué sirve

- **No perder los datos** si se pierde el celular, o al pasar a otro.
- Es la base para cobrar después ([03](03-cobros.md)).

**No cambia lo de hoy:** la app se sigue usando sin cuenta y sin internet. La cuenta es opcional.

## Cómo sería la primera versión

1. En Ajustes, **«Guardar en mi cuenta»**. Entro **con Google** (lo pedí yo) o con un código de seis cifras que llega al correo ✅. No hay contraseña.
   La pantalla avisa que ese correo llega a nombre de Supabase, para que no parezca un engaño (también lo pedí yo).
2. Otra pantalla pide **el permiso para la nube**. Es distinto del [permiso de salud](05-privacidad-y-seguridad.md), que solo vale para el celular.
3. La app sube **la misma copia que ya hace hoy**, sola, cuando hay internet y algo cambió. Así se aprovecha lo que ya está probado 🧮.
4. En un celular nuevo entro con el correo, y me pregunta si traigo mi copia.
5. **Un celular a la vez.** Si entro en otro, avisa. Usar dos al mismo tiempo sin que se crucen es mucho más difícil: queda para después.
6. Desde Ajustes: salir, borrar la copia de la nube o borrar la cuenta entera.

## Lo que quedó decidido

Dije «De acuerdo» a las cuatro, como las recomendó Claude.

| # | Qué | Decidido |
|---|---|---|
| 71 | **¿Quién puede leer la copia?** Sin más, quien maneja el proyecto de Supabase, o sea yo, podría leer lo de mi hermana, también su diario | **Solo su dueño: se cifra en el celular** antes de subirla. Yo no podría leerla, ni Supabase. A cambio, hay que guardar un código de respaldo: si se pierde el celular **y** el código, la copia no se puede abrir |
| 72 | **¿Cómo llegan los correos?** El correo de Supabase solo le escribe a la gente de mi equipo, y manda 2 por hora ✅ | Para probar yo solo, basta. Para mi hermana hay que conectar un servicio de correo. Funciona en el plan gratis ✅ |
| 73 | **¿Plan gratis?** Son US$0, pero el proyecto se pausa con una semana de poco uso ✅, y no hay copias de respaldo para descargar ✅ | Sí, para empezar. Los datos siguen en el celular, así que una pausa no los borra 🧮. El de pago vale US$25 al mes ✅ |
| 74 | **¿En qué país?** No se puede cambiar después ✅ | Estados Unidos, por lo que dice [la nota 05](05-privacidad-y-seguridad.md). São Paulo también existe ✅ |

## Lo que propone el boceto ❓

- **Dos casillas:** guardar la copia en la nube, y aparte, si también van los datos de salud. Sin la segunda, esos módulos se quedan solo en el celular.
- **La llave de respaldo** son 16 letras y números. Hay que escribir las últimas cuatro antes de seguir, para saber que sí se guardó.
- **No se guarda en el mismo correo con que se entra:** quien abra ese correo tendría las dos cosas.

## Entrar con Google, y el correo

- **Conviene empezar por Google** 🧮. En el plan gratis, los proyectos creados desde el 3 de junio de 2026 no pueden cambiar el texto de los correos si usan el servicio de
  Supabase ✅. El que trae de fábrica manda un enlace, no el código ✅, y el enlace abre el navegador y no la app instalada 🧮. El código necesita un servicio de correo aparte.
- **Con ese servicio aparte,** el correo llegaría a nombre de La Colmena. Entonces el aviso de Supabase cambia o se quita.
- **Google y el correo son la misma cuenta** si el correo es el mismo ✅: Supabase las une solo.
- **En la página de Google sale la dirección de Supabase,** no La Colmena, hasta que se verifique la marca o se use un dominio propio ✅.
- **Sin probar ❓:** que al volver de Google se regrese a la app instalada, sobre todo en iPhone.

## Los pasos que me tocan

Claude no crea cuentas a mi nombre ni pide claves por el chat. Los nombres de los botones pueden cambiar un poco ❓.

**1. El proyecto en Supabase**
1. Entrar a [supabase.com](https://supabase.com), crear la cuenta y prender la verificación en dos pasos.
2. «New project». Plan gratis, región **East US (North Virginia)**. La contraseña de la base la guardo yo: la app no la usa.
3. En «SQL Editor», pegar completo el archivo [`supabase/preparar.sql`](../supabase/preparar.sql) y tocar «Run».

**2. El acceso de Google**
1. En Supabase: «Authentication», «Sign In / Providers», «Google». Ahí sale una dirección que termina en `/auth/v1/callback`: copiarla.
2. En [console.cloud.google.com](https://console.cloud.google.com): crear un proyecto y abrir «Google Auth Platform». Nombre de la app: La Colmena. Público: externo. Permisos: solo `openid`, correo y perfil ✅.
3. «Clients», crear uno de tipo **Web application**. En «Authorized JavaScript origins»: `https://somoselcosmo.github.io`. En «Authorized redirect URIs»: la dirección del paso 1 ✅.
4. Da un **Client ID** y un **Client Secret**. Los dos se pegan en esa misma página de Google en Supabase, y se prende. **El secreto no se pone en ninguna otra parte.**

**3. A dónde se vuelve**
- En Supabase: «Authentication», «URL Configuration». En «Site URL» y también en «Redirect URLs»: `https://somoselcosmo.github.io/pagina/`

**4. Lo que le paso a Claude,** en «Project Settings», «API Keys»: la **dirección del proyecto** (`https://….supabase.co`) y la **clave publicable** (`sb_publishable_…`).
**Nunca** la secreta (`sb_secret_…` o `service_role`): esa abre los datos de todos. Por si acaso, la app no se arma con una que no sea publicable.

## Cómo quedó por dentro

- **El cifrado** (`src/cuenta/cifrar.ts`): AES-GCM de 256, con la clave sacada de la llave de respaldo. Lo hace el navegador, sin librerías. La llave solo está en el celular: no va en la nube ni en
  las copias en archivo.
- **La base** (`supabase/preparar.sql`): una fila por persona. Se probó en un Postgres de verdad: nadie ve, cambia ni borra lo de otro (`bash pruebas/supabase.sh`).
- **Sube sola** a los 15 segundos de un cambio, al volver el internet y al dejar la app. Si nada cambió, no sube.
- **Si la tiene otro celular,** este deja de subir y lo dice en Ajustes.
- **El recordatorio semanal de la copia** no sale si la de la cuenta está al día y va todo en ella.
- **Las pruebas** usan un Supabase de mentiras: `pruebas/cuenta.test.ts` y `pruebas/navegador/cuenta.mjs`.

**Por mirar ❓**
- Que al volver de Google se regrese a la app instalada, en Android y en iPhone.
- Mientras la app de Google esté «en prueba», solo entran los correos que yo agregue. Para mi hermana hay que agregarla o publicarla.
- **GitHub Pages comparte dirección** con otras páginas mías: lo que corra ahí podría leer lo guardado. Un dominio propio lo evita 🧮.

## Cuidados

- **Cada persona solo lee lo suyo.** Se hace con las reglas por fila de Supabase ✅, y se prueba intentando leer lo de otra cuenta: tiene que fallar.
- **Hoy la app no puede hablar con nadie** por una regla propia (`public/_headers`). Solo se abriría para ese proyecto.
- **El permiso de salud sigue valiendo solo para el celular.** Subir esos datos pide su propia casilla, y si se quita el de salud, dejan de subir.
- **La dirección de la app:** si después se pasa a un dominio propio, hay que entrar de nuevo. Con la cuenta, los datos llegan solos 🧮.

## Fuentes

Supabase: [precios](https://supabase.com/pricing) · [códigos por correo](https://supabase.com/docs/guides/auth/auth-email-passwordless) ·
[envío de correos](https://supabase.com/docs/guides/auth/auth-smtp) · [regiones](https://supabase.com/docs/guides/platform/regions) ·
[reglas por fila](https://supabase.com/docs/guides/database/postgres/row-level-security) · [antes de usarlo en serio](https://supabase.com/docs/guides/platform/going-into-prod) ·
[entrar con Google](https://supabase.com/docs/guides/auth/social-login/auth-google) · [textos de los correos](https://supabase.com/docs/guides/auth/auth-email-templates) · [unir cuentas](https://supabase.com/docs/guides/auth/auth-identity-linking)
