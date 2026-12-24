# pagina

Una app para el celular con una **tienda de módulos** adentro: cada persona agrega solo los
que necesita. Funciona sin internet y guarda los datos en el celular. Todavía no tiene nombre
definitivo.

- Notas y decisiones del proyecto: [`notas/`](notas/README.md)
- Estado: programados la Tienda, [Finanzas](notas/13-finanzas-completa.md) y Alimentación, que
  [es Avocado tal cual](notas/12-recuperar-avocado.md), con [un mismo estilo](notas/14-mismo-estilo.md).
- Cómo se publica: [`notas/08-publicar.md`](notas/08-publicar.md)

## Probarla en el computador

Hace falta [Node.js](https://nodejs.org) 22 o más reciente.

```bash
npm install            # instala lo necesario (solo la primera vez)
npm run dev            # abre la app en http://localhost:5173
npm test               # prueba las cuentas y el guardado
npm run test:celular   # prueba la app en celulares simulados
npm run build          # arma la versión final en dist/
npm run muestra        # arma una muestra con datos inventados en dist-muestra/
npm run alimentos      # vuelve a armar nuestra lista de alimentos
npm run avocado -- ../fitness-   # vuelve a copiar Avocado en Alimentación
```

`npm run test:celular` usa [Playwright](https://playwright.dev) instalado aparte
(`npm install -g playwright`). Algunas de sus pruebas usan las apps viejas: comparan los
números y revisan que vivan juntas en la misma dirección. Necesitan esos repositorios en
`../somoselcosmo/app-financiera` y `../somoselcosmo/fitness-`, o sus rutas en `MIS_FINANZAS`
y `AVOCADO`. Si no están, se saltan. Con `SITIO=github` todo se prueba como en GitHub Pages.

## Dónde está cada cosa

| Carpeta | Qué hay |
|---|---|
| `src/base/` | Lo que usan todos los módulos: guardado, copia, fechas, tema, teclado |
| `src/piezas/` | Botones, hojas, avisos y otras piezas de pantalla |
| `src/pantallas/` | Inicio, Tienda, Ajustes y Traer datos |
| `src/modulos/` | El catálogo de la Tienda y una carpeta por módulo |
| `src/modulos/alimentacion/avocado/` | El código de Avocado, copiado. **No se edita aquí:** se cambia en Avocado y se copia otra vez |
| `alimentos/` | La base propia de alimentos y [cómo se hizo](alimentos/LEEME.md). Hoy la app no la usa |
| `src/nombre.ts` | El nombre de la app: se cambia solo ahí |
| `public/_headers` | Reglas de seguridad de la página |
| `.github/workflows/` | Publica en GitHub Pages lo que llega a `main` |
| `wrangler.jsonc` | Cómo se publicará en Cloudflare |
| `pruebas/` | Las pruebas y los datos inventados que usan |

**Para agregar un módulo:** ponerlo en `src/modulos/catalogo.ts`, hacer su dibujo en
`src/modulos/dibujos/`, escoger sus colores en `src/modulos/colores.css`, decir qué se baja en
su `paquete-….ts`, anotarlo en `src/modulos/paquetes.ts` y conectarlo en `src/App.tsx`. Lo que usen varios módulos va en la
base: si uno usa algo de otro, la app no se arma y dice cuál.
