# Instrucciones de cada módulo (boceto)

El 1 de enero de 2027 pedí: «Vamos a empezar a crear las instrucciones de cada módulo, por ejemplo alimentación ya lo tiene. Algunos tendrán
incluso información importante, así que empecemos». El boceto, con **Salud** de ejemplo, está en `bocetos/instrucciones/` y no está conectado a la
app. **No está programado:** falta que lo vea y diga «dale, prográmalo» (decisión 70).

Todo lo de esta nota es propuesta de Claude, menos lo que está entre comillas.

## Qué falta hoy

Antes de descargar un módulo se ve una lista de lo que hace ([34](34-presentacion-de-cada-modulo.md)). Al abrirlo, casi todos salen vacíos y nadie
enseña a usarlos. Alimentación sí lleva de la mano: un paso por pantalla, y al final ya hay algo puesto. Eso es lo que se copia.

## Cómo son

1. **Salen solas la primera vez** que se abre un módulo que no tiene nada anotado. Si ya tengo datos, no me interrumpen.
2. **Un paso por pantalla, cinco a lo más.** Cada paso enseña una sola cosa, y casi siempre se prueba ahí mismo con el dedo.
3. **Si el módulo necesita un dato, lo pide ahí,** y al terminar ya no empieza en blanco.
4. **Lo importante va en su propia pantalla.** «Saltar» brinca todo lo demás, pero esa no. Si no cabe, el botón dice «Seguir leyendo».
   Solo la tienen los módulos que la necesitan.
5. **Se pueden ver otra vez** en Ajustes, Mis módulos. Repetirlas no borra nada.
6. **Un solo molde para todos,** con el color y la letra de cada módulo. Alimentación se queda con la suya.

## Qué diría cada uno

| Módulo | Qué enseña | Qué pide | Lo importante |
|---|---|---|---|
| **Salud** (el boceto) | Escribir como se habla, la luna, y dónde está cada cosa | La meta de la semana y a qué hora me levanto | Cuándo parar y llamar al 123, que no reemplaza al médico, y que los datos están solo en el celular |
| **Finanzas** | Anotar un gasto, y qué dice el marranito | Cuánta plata tengo hoy, y un tope para el mes si quiero | No se conecta con el banco ni pide claves: si no lo anoto, no cuenta |
| **Hábitos** | Sembrar escribiendo, marcar con un toque, y qué pasa si fallo un día | El primer hábito | Ninguno. Que los malos hábitos no los ve otro módulo se dice en su paso |
| **Ánimo** | Mover la cometa, y para qué son el diario, la ruana y el paraguas | Cómo está mi cielo hoy | No reemplaza hablar con alguien, y a dónde llamar si la estoy pasando muy mal. También quién ve mi cielo y cómo taparlo |
| **Mercado** | Escribir varias cosas de una vez, y tocar cada una al echarla a la bolsa | Lo que falta hoy en la casa | Ninguno |
| **Casa** | Tocar lo que hay, y pasar el trapo cuando se hace | Qué hay en mi casa y cuándo se hizo por última vez | Ninguno |
| **Almanaque** | Escribir algo para un día, y arrancar la hoja | Si quiero el aviso | El aviso no tiene hora exacta y puede no llegar: no sirve para remedios ni citas que no se pueden perder |
| **Estantería** | Bajar la cinta hasta donde voy, y qué va en la pila | Qué estoy leyendo o viendo | Ninguno |
| **Alimentación** | Ya las tiene | Ya lo pide | Falta avisar que no es para guiarse en embarazo ni con un trastorno de la alimentación. Ese texto ya está escrito en `Permiso.tsx`, pero hoy no sale ([05](05-privacidad-y-seguridad.md)) |

## El boceto de Salud, paso a paso

1. **Escribe como hablas.** Toco un ejemplo o escribo, y sale cómo queda. Es una prueba: no se guarda.
2. **¿Cuánto te quieres mover?** 60, 100, 150 o 300 minutos por semana. Empieza en 150, como hoy.
3. **Cada noche es una luna.** Digo a qué hora me levanto, y me dice a qué hora dormirme para completar 7 horas.
4. **Antes de empezar.** Lo importante. Esta no se salta.
5. **Dónde está cada cosa.** La barra de abajo, para tocar cada parte y ver para qué es.

## Lo que falta para programarlo

- Guardar que ya las vi. Si salgo a la mitad, vuelven a salir.
- Que el «atrás» del celular devuelva un paso.
- Escribir las de los otros módulos. Propongo programar primero el molde con Salud, y después ir de a uno o dos.
- **En Ánimo, confirmar a qué línea se llama.** El 1 de enero de 2027 no encontré una página oficial al día que lo diga para todo el país ❓.
  No se escribe ningún número hasta confirmarlo.

## Qué se probó

El boceto, en un celular simulado de 320, 360 y 390 de ancho, claro y oscuro, y con la letra grande: avanzar, devolverse, escribir, saltar y terminar.
También escribir
con la pantalla encogida, como cuando sale el teclado. No se ha probado en un celular de verdad.

## Qué reviso yo

1. ¿Me gusta que sean así, un paso por pantalla y probando?
2. ¿Cinco pasos están bien, o son muchos?
3. En la tabla, ¿falta algo importante en algún módulo?

## Fuentes

- Cuándo detenerse: [MedlinePlus, ejercicio al aire libre](https://medlineplus.gov/spanish/ency/patientinstructions/000891.htm) y
  [en interiores](https://medlineplus.gov/spanish/ency/patientinstructions/000890.htm) 🔎. Antes de programarlo, conviene que lo lea alguien de salud.
- El 123: la CRC lo llama [número único nacional](https://www.crcom.gov.co/sites/default/files/normatividad/2025507436.pdf) 🔎.
- Los 150 minutos y las 7 horas: las mismas fuentes de Info ([43](43-salud-en-cuatro.md#fuentes)).
