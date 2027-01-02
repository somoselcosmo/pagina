# Entrar con cuenta

El 2 de enero de 2027 dije: «vamos a trabajar en la opción de ingresar con cuenta, usaremos supabase». Esto es el plan. **No hay nada programado.** El boceto
está en `bocetos/cuenta/`, sin conectar: falta que diga si me gusta.
Todo es propuesta de Claude, menos lo que está entre comillas.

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

## Lo que me toca a mí

Claude no crea cuentas a mi nombre ni pide claves por el chat.

1. Crear la cuenta en supabase.com, con verificación en dos pasos.
2. Crear un proyecto, en la región que diga la decisión 74. La contraseña de la base la guardo yo y **no se la paso a nadie**.
3. Pasar dos datos que sí pueden estar a la vista: **la dirección del proyecto** y **la clave publicable** (*publishable key*).
   **Nunca** la clave secreta (*secret* o *service_role*): esa abre los datos de todos.
4. Para Google: crear un acceso en Google Cloud y copiar sus dos datos **en la página de Supabase**, no en el chat ni en el repositorio. Uno de los dos es secreto.

## Cuidados

- **Cada persona solo lee lo suyo.** Se hace con las reglas por fila de Supabase ✅, y se prueba intentando leer lo de otra cuenta: tiene que fallar.
- **Hoy la app no puede hablar con nadie** por una regla propia (`public/_headers`). Solo se abriría para ese proyecto.
- **El texto del permiso de salud dice que nada sale del celular.** Al llegar la cuenta hay que cambiarlo y subir `TEXTO_PERMISO`, para preguntar otra vez.
- **La dirección de la app:** si después se pasa a un dominio propio, hay que entrar de nuevo. Con la cuenta, los datos llegan solos 🧮.

## En qué orden

1. ~~Cerrar las decisiones de arriba.~~
2. Un boceto de las pantallas: entrar, el código, la llave de respaldo y el celular nuevo. **Hecho, falta verlo.**
3. Yo creo el proyecto y paso los dos datos.
4. Programarlo, primero solo para mí.
5. Conectar el correo, y que lo use mi hermana.

## Fuentes

Supabase: [precios](https://supabase.com/pricing) · [códigos por correo](https://supabase.com/docs/guides/auth/auth-email-passwordless) ·
[envío de correos](https://supabase.com/docs/guides/auth/auth-smtp) · [regiones](https://supabase.com/docs/guides/platform/regions) ·
[reglas por fila](https://supabase.com/docs/guides/database/postgres/row-level-security) · [antes de usarlo en serio](https://supabase.com/docs/guides/platform/going-into-prod) ·
[entrar con Google](https://supabase.com/docs/guides/auth/social-login/auth-google) · [textos de los correos](https://supabase.com/docs/guides/auth/auth-email-templates) · [unir cuentas](https://supabase.com/docs/guides/auth/auth-identity-linking)
