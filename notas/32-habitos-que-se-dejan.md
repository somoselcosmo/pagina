# Lo que estoy dejando, dentro de Hábitos (boceto)

**Pedido el 27 de diciembre de 2026.** No es un módulo aparte: es una parte nueva de [Hábitos](19-habitos.md). **No está programado.**
El boceto completo está en `bocetos/huecos/`, con datos inventados y sin conectar a la app. Vi la primera pantalla y dije que siguiera con
las otras. Lo que sigue es propuesta de Claude.

## La idea: la cubeta con huecos

La conté yo: los buenos hábitos son el agua, y los malos, los huecos de la cubeta. Por más agua que le eche, si no tapo los huecos nunca
se llena. Hoy Hábitos solo sabe echar agua.

**En la app, la matera es la cubeta.**

1. **Cada cosa que quiero dejar es una grieta** en la matera. La escribo como es, «Café después de las 2», no «dejar el café».
2. **Marco solo si caigo.** Al lado hay un botón, «Caí». Si lo toco sin querer, lo toco otra vez o digo «Deshacer».
3. **Si hoy caigo, por esa grieta se riega el agua,** y arriba dice por cuántos huecos.
4. **Cada día sin caer la va sellando con dorado.** Con 30 días seguidos queda sellada del todo. El aro del renglón dice lo mismo: tiene un
   hueco que se va cerrando.
5. **Caer no me devuelve a cero.** Los «días sin caer» sí empiezan otra vez, pero el sello pierde solo ese día. Tampoco daña la racha ni las
   flores de lo bueno.
6. **En la semana,** una gota dice qué días se regó. Toco un día y lo corrijo.

**No regaña.** Nada en rojo ni con equis: el agua es azul y el sello, dorado.

## Las otras pantallas

- **La primera vez.** Al final de Hoy sale una invitación, que explica lo de la cubeta. Si digo «Ahora no», no vuelve a salir.
- **Crear uno.** En «Nuevo» escojo «Para sembrar» o «Para dejar». Si escribo «dejar de fumar», queda «Fumar». Y si en lo de sembrar escribo
  algo como «no comer dulces», la app ofrece pasarlo a lo de dejar.
- **¿Con qué lo tapo?** Escojo qué haría en vez de eso, cuando me den ganas: uno de mis hábitos, u otra cosa. Se puede dejar vacío.
- **Ver uno.** Los días sin caer, lo más largo que he aguantado, cuánto lleva sellado, con qué lo tapo y el mes, donde corrijo cualquier día.
  Abajo compara este mes con el pasado.
- **«Ya lo dejé».** Sale cuando la grieta queda sellada. Sale de la lista, y pasa al Jardín, a «Lo que ya dejé». La cicatriz dorada se queda en
  la matera.
- **El Jardín.** Cada matera de la repisa guarda sus grietas, y al abrir un mes se ve cuántos días caí con cada cosa.
- **Inicio.** La matera del panal muestra sus grietas, y se riega si caí. No dice con qué, y ahí no se puede marcar «Caí»: cualquiera ve esa
  pantalla, y un toque sin querer sería fácil.
- **Hasta cuatro a la vez,** que son las grietas que caben sin tapar la cara. Cuando selle una, sigo con otra.

## Por decidir

| N.º | Decisión | Recomendación |
|---|---|---|
| ~~58~~ | ~~¿Me gusta esta primera pantalla?~~ | **Decidido:** sí. Dije «sigue con las otras pantallas» |
| 61 | ¿Se programa como está en el boceto? | Sí. Sería la versión 0.26.0 |
| 59 | Un día en que no anoto nada, ¿cuenta como un día sin caer? | Sí. Si se me olvidó anotar, toco ese día y lo corrijo |
| 60 | ¿Con cuántos días queda sellada una grieta? | 30. Es un número escogido por Claude para que coincida con un mes, no sale de un estudio |

## Para programarlo

- **Las caídas se guardan aparte,** no donde van las marcas de lo bueno. Si se mezclan, lo mismo querría decir «lo cumplí» en unos y «caí» en
  otros, y las rachas, El almanaque y la copia lo contarían al revés.
- **Una versión de antes no lo conoce** y lo borraría al guardar. Se resuelve como en [el diario](30-el-diario.md#cómo-cuida-lo-que-escribo): si
  hay algo que esté dejando, esa versión no abre Hábitos hasta actualizar.
- **«Menos celular de noche»** está hoy en las sugerencias de lo bueno: pasaría a las de dejar. Si alguien ya lo sembró, se queda como está.
- **Si solo tengo cosas para dejar** y nada sembrado, la matera sale sin flores, pero sale.
- **Quién lo ve:** ningún otro módulo. El almanaque sigue viendo solo cuántos buenos cumplí.

## Cómo se probó el boceto

En celulares simulados de 360 y de 320 puntos de ancho, de día y de noche: crear, caer, deshacer, corregir otro día, cambiar, quitar, pasar uno a lo
que ya dejé y sembrar uno bueno. También con nombres larguísimos, con las cuatro grietas ocupadas y con poco alto, como cuando sale el teclado.
La foto de Inicio es de la app de verdad, con las grietas puestas encima: en el archivo que se toca, Inicio no está. **Falta un celular de
verdad.**
