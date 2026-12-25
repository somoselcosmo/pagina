# Boceto de Mercado

El código del boceto que explica [la nota 18](../../notas/18-mercado.md). Está guardado aquí para no perderlo.

**No es parte de la app:** no se arma ni se publica con ella. Cuando Mercado se programe de verdad, esta carpeta se
borra.

`boceto.patch` son los cambios sobre la versión 0.10.0. Para verlo otra vez, en una copia aparte:

```bash
git worktree add ../boceto-mercado c725284
cd ../boceto-mercado
git apply ../pagina/bocetos/mercado/boceto.patch
npm ci
npm run boceto   # arma dist-toque/mercado-para-tocar.html
```

Ese archivo se abre en cualquier navegador y se puede tocar. Trae datos inventados y no guarda nada.
