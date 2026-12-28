# Lo que estoy dejando, dentro de Hábitos (0.26.0)

**Pedido el 27 de diciembre de 2026.** No es un módulo aparte: es una parte nueva de [Hábitos](19-habitos.md). Vi el boceto completo y dije
«dale, prográmalo». Está **en la rama, no en `main`**: falta que yo diga «pásalo a main».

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

## Qué cambió del boceto

| Qué | Por qué |
|---|---|
| Lo que ya dejé se puede abrir, y tiene «Volvió a pasar» | En el boceto no había cómo devolverlo a la lista |
| El dorado lleva un borde más oscuro | El del boceto no se distinguía bien sobre blanco |
| Las grietas van dentro del dibujo de la matera | Así brincan con ella cuando le cae una flor |
| No deja agregar dos veces lo mismo | Avisa que ya lo estoy dejando |
| Con el teclado abierto se esconde lo de «Para sembrar» y «Para dejar» | Tapaba cómo iba a quedar |

## Lo que quedó decidido

- **Un día sin anotar cuenta como un día sin caer.** Si se me olvidó, toco ese día y lo corrijo.
- **Se sella con 30 días seguidos.** Es un número escogido por Claude para que coincida con un mes; no sale de un estudio.
- **Hasta cuatro a la vez.**

## Cómo cuida mis datos

- **Las caídas se guardan aparte,** no donde van las marcas de lo bueno: caer no toca ninguna racha.
- **Ningún otro módulo lo ve.** El almanaque sigue viendo solo cuántos buenos cumplí. Va en la copia de seguridad, como todo.
- **Al juntar dos celulares** no se repite nada, y las caídas de los dos se suman.
- **Si vuelvo a una versión de antes de la 0.26.0** y estoy dejando algo, Hábitos no abre hasta actualizar. Es a propósito: esa versión no lo
  conoce y lo borraría al marcar un hábito. Si no estoy dejando nada, abre como siempre.
- **Si lo quito,** se va del todo, también de las materas de otros meses. Se puede deshacer en el momento.

## Cómo se probó

Solo en **celulares simulados** y con datos inventados, de 320 a 412 puntos de ancho y acostado, de día y de noche, con letra grande y con nombres
larguísimos: crear, caer, deshacer, corregir otro día, cambiar, quitar, sellar, devolver a la lista, y que el teclado no tape nada. También, que caer
no cambie las rachas, y que Inicio no diga qué estoy dejando. **Falta un celular de verdad.**

## Qué reviso yo

1. ¿Se entiende que solo marco si caigo, o me dan ganas de marcar los días buenos?
2. ¿Ver el agua me ayuda, o me desanima?
3. ¿Me sirve escoger con qué lo tapo?
4. ¿Alcanzo «Caí» con una mano?
