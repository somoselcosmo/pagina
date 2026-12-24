# Proteger mis datos

**La opción A está hecha** en la versión 0.9.0, en la rama ([16](16-un-modulo-nuevo.md)). **La B está por
decidir** ([decisión 23](07-decisiones-abiertas.md)). Pregunté si es fácil o difícil guardar los datos en
Google Drive.

**Respuesta corta:** ni muy fácil ni muy difícil. Guardar en Drive **con un toque** se puede hacer sin
servidor. Que se guarde **solo, sin tocar nada**, necesita un servidor.

## Cómo estaba en la 0.8.2

- Todo vive en mi celular. Si se pierde, se pierde lo que no esté en una copia.
- En Ajustes ya hay un botón, **Mandar la copia a Drive o al correo**. Abre el menú de compartir del
  celular y ahí escojo Drive.
- **Lo que está flojo:** el aviso de Inicio espera 30 días entre una copia y otra, y su botón guarda el
  archivo en Descargas, o sea **en el mismo celular**. Si se pierde, la copia se va con él.

Marcas: ✅ dicho por Google · 🧮 cálculo o conclusión de Claude.

## Las opciones

| Opción | Lo bueno | Lo malo | Qué tan difícil 🧮 |
|---|---|---|---|
| **A. Mejorar lo que ya hay** ⭐ hecha | El aviso sale cada semana y su botón manda la copia a Drive. Sin cuentas ni permisos nuevos | Escojo Drive cada vez, y se van juntando archivos | Fácil |
| **B. Conectar con Google Drive** ⭐ después | Un toque en «Guardar en Drive», y se actualiza el mismo archivo. En un celular nuevo, los datos se traen de ahí | Hay que tocar el botón: sin servidor, Google pide un toque para renovar el permiso ✅. Yo tengo que registrar la app en Google | Mediano |
| **C. Que se guarde solo** | No hay que acordarse de nada | Necesita un servidor que cuide el permiso de cada persona ✅. Más código, más cuidado y más ley | Difícil. Va con las cuentas, en la etapa 3 |

**Recomendación:** con la A basta por ahora. La B, después, si escoger Drive cada vez me cansa.

## Si hacemos la B

- **La app no vería el resto de mi Drive.** Se pide el permiso `drive.file`: solo los archivos que la app
  crea o que yo abro con ella ✅. Google no lo cuenta entre los permisos delicados ✅.
- **Cuesta $0** ✅: el uso normal de la conexión con Drive no se cobra. El archivo ocupa muy poco del
  espacio de mi cuenta 🧮.
- **Lo que me toca a mí:** crear un proyecto en Google con mi cuenta y pasar un código a la app. Ese
  código no es una clave: puede estar a la vista 🧮. Claude me da los pasos, pero no crea nada a mi nombre.
- **Si el proyecto queda «en prueba»,** el permiso se vence cada 7 días ✅. Por eso habría que
  publicarlo.
- La app tendría que poder hablar con Google. Hoy no se conecta con nadie, y así seguiría para quien no
  prenda esta opción.
- **En la copia van datos de salud** (peso y comidas). Quedarían en mi propia cuenta.

**Sin confirmar** ❓: cuánto dura cada permiso, y cómo se porta la ventana de Google en la app instalada
en Brave. Eso se prueba antes de hacerla completa.

## Fuentes

Consultadas el 24 de diciembre de 2026 por medio de un buscador, no abriendo cada página:
- Google: [con servidor o sin él](https://developers.google.com/identity/oauth2/web/guides/choose-authorization-model) ·
  [cómo se renueva el permiso](https://developers.google.com/identity/oauth2/web/guides/how-user-authz-works) ·
  [permisos](https://developers.google.com/identity/protocols/oauth2/scopes) ·
  [en prueba o publicada](https://support.google.com/cloud/answer/15549945) ·
  [límites y precio](https://developers.google.com/workspace/drive/api/guides/quotas)
