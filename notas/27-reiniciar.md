# Reiniciar la aplicación (0.20.0)

**Está en `main` desde el 26 de diciembre de 2026.**

## Qué es

Pedí un botón, en lo más abajo de Ajustes, que deje la app como si se instalara de nuevo. Está en **Empezar de cero**.

1. Al tocarlo, dice qué se va a borrar y ofrece **guardar una copia antes**.
2. Si digo que sí, se borran los datos de todos los módulos, los módulos agregados y lo que escogí en Ajustes, como el modo oscuro.
3. La app se abre otra vez en Inicio, vacía, como la primera vez.

## Para saber

- **No se puede deshacer.** Solo vuelve lo que esté en una copia, con «Traer datos».
- **No toca Avocado ni Mis Finanzas,** aunque estén en la misma dirección. Las copias guardadas en Descargas o en Drive se quedan.
- **No quita el ícono del celular,** ni los permisos que ya di, como el de los avisos: eso lo maneja el celular.
- Funciona sin internet, pero para agregar los módulos otra vez sí hace falta.

## Cómo está hecho

En `src/base/reiniciar.ts`. Lo pequeño que se recuerda en el celular aparte de los datos está en una lista ahí mismo: si algo nuevo se guarda así,
hay que agregarlo.

## Cómo se probó

En celulares simulados: 449 pruebas de pantalla y 1.552 de cuentas, todas bien. Una de ellas llena tres módulos, reinicia y revisa que no quede
nada de esta app y que lo de las otras siga ahí. Falta probarlo en un celular de verdad.
