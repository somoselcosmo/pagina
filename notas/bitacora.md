# Bitácora de decisiones

Aquí va lo que **yo** ya decidí y lo que se ha entregado. Las propuestas de Claude están en
las otras notas hasta que las apruebe.

| Fecha | Decisión |
|---|---|
| 2026-12-22 | Empieza el proyecto: una app para el celular donde cada persona usa solo los módulos que necesita. Primero las notas; no se programa hasta que yo diga que el plan está listo. |
| 2026-12-22 | Es un sitio web que se instala como aplicación (PWA), sin tiendas por ahora. |
| 2026-12-22 | Primero la uso yo; después se vende. |
| 2026-12-22 | Cada módulo se compra suelto, o se paga una mensualidad que los abre todos. |
| 2026-12-22 | **Finanzas va gratis**, de cortesía, para que la gente entre y coja confianza. |
| 2026-12-22 | El ahorro se muestra con **cuentas honestas**: con los datos de cada persona, o con ejemplos que digan que son ejemplos. |
| 2026-12-22 | Avocado será el módulo de Alimentación y, aquí, **sí es para vender**. Las notas de Avocado decían que no; eso cambia solo para esta app. |
| 2026-12-22 | Avocado y Mis Finanzas no se tocan. |
| 2026-12-22 | Las compras se comprueban en el servidor, no solo en el celular. |
| 2026-12-22 | Nombre y diseño originales. No se usa «Jarvis» para vender. |
| 2026-12-22 | GitHub Pages no sirve para vender: hay que publicarla en otro sitio. |
| 2026-12-22 | Cada persona debe poder descargar y borrar lo suyo. |
| 2026-12-22 | La inteligencia artificial queda como decisión abierta. |
| 2026-12-22 | El repositorio `pagina` **se queda público**, y las notas se suben así. |
| 2026-12-22 | Los módulos se compran y se agregan desde una **tienda dentro de la app**. Queda una sola app, no apps separadas. |
| 2026-12-22 | El nombre se decide después. |
| 2026-12-22 | Aprobadas las decisiones 2 a 5: primera versión solo para mí, juntar Avocado y Mis Finanzas sin borrar las viejas, datos en el celular con nube opcional después, y publicar en Cloudflare. |
| 2026-12-22 | **El plan está listo: empieza el código.** Primera entrega: base, Tienda y Finanzas. |
| 2026-12-22 | Entrega 1 programada (versión 0.1.0): base, Tienda y Finanzas. Falta publicarla y que yo la pruebe en mi celular ([09](09-entrega-1.md)). |
| 2026-12-22 | **La entrega 1 pasa a `main`**, con las notas. Cada entrega nueva necesita otra vez mi permiso. |
| 2026-12-22 | **Alimentación usa una base propia de alimentos**, porque el ICBF no deja vender con la suya. Sale del USDA y de recetas nuestras ([02](02-modulos.md)). |
| 2026-12-22 | Entrega 2 programada (versión 0.2.0): Alimentación con 507 alimentos, mis datos de Avocado y una sola copia para todo. Falta que yo la vea y la deje pasar a `main` ([10](10-entrega-2.md)). |
| 2026-12-22 | Pregunté si, mientras es de prueba, puede ir en **GitHub Pages**. Sí, mientras no se venda. Quedó lista en la rama y empieza cuando yo lo prenda y diga «pásalo a main» ([08](08-publicar.md)). Cloudflare sigue para cuando la use otra persona. |
| 2026-12-22 | **La entrega 2 pasa a `main`**, con la publicación en GitHub Pages. |
| 2026-12-22 | La app quedó publicada en <https://somoselcosmo.github.io/pagina/>. |
| 2026-12-22 | Pregunté si la app base puede ser liviana y descargar cada módulo adentro. **Sí se puede**: Claude lo probó en una copia aparte ([11](11-por-piezas.md)). |
| 2026-12-22 | Todo sigue por un solo chat, para que no se crucen los cambios. |
| 2026-12-22 | **Decidida la 18: la app va por piezas.** Quedó en la versión 0.3.0, en la rama. Falta que yo diga «pásalo a main». |
| 2026-12-22 | Quiero que **Alimentación recupere el diseño y el trabajo de Avocado**. Claude comparó las dos ([12](12-recuperar-avocado.md)). Falta que yo escoja qué se recupera; antes de eso no se programa. |
| 2026-12-22 | **Decidida la 19: Alimentación recupera las ocho cosas de Avocado** que están en la lista. Va por partes: primero la pantalla del diario ([12](12-recuperar-avocado.md)). |
| 2026-12-23 | El diario ya tiene el diseño de Avocado (versión 0.4.0), en la rama. Falta que yo lo vea y diga si siguen las demás pantallas. |
| 2026-12-23 | Todo el código vive en `pagina`, con una carpeta por módulo. No se toma nada de los repositorios viejos ([04](04-tecnologia.md)). |
| 2026-12-23 | **La app por piezas y el diario nuevo pasan a `main`** (versión 0.4.0). Las demás pantallas de Alimentación necesitan otra vez mi permiso. |
| 2026-12-23 | Vi la 0.4.0 y la sentí **muy diferente de Avocado y tosca**, con pocas animaciones. |
| 2026-12-23 | **Por ahora no se piensa en vender:** falta demasiado. Nos dedicamos a pulir las apps que se vayan haciendo. |
| 2026-12-23 | **Alimentación copia las pantallas de Avocado**, con sus movimientos. A Avocado no se le cambia nada ([12](12-recuperar-avocado.md)). |
| 2026-12-23 | Programada la versión 0.5.0, en la rama: las pantallas de Avocado en Alimentación, y movimiento en toda la app. Falta que yo diga «pásalo a main». |
| 2026-12-23 | Mientras solo la uso yo, se quita la pantalla que pide permiso para los datos de salud (propuesta de Claude). Vuelve antes de que la use otra persona ([05](05-privacidad-y-seguridad.md)). |
| 2026-12-23 | **La 0.5.0 pasa a `main`:** las pantallas de Avocado en Alimentación y movimiento en toda la app. Me toca probarla en mi celular. |
| 2026-12-23 | Probé la 0.5.0 en mi celular. El aguacate no se llenaba y **no era la misma aplicación**. |
| 2026-12-23 | **Decidida la 21: Alimentación es Avocado tal cual.** Se copia y se pega su código, sin agregarle funciones. Si no es lo mismo, no quiero nada ([12](12-recuperar-avocado.md)). |
| 2026-12-23 | Programada la versión 0.6.0, en la rama: el mismo código de Avocado en Alimentación. Nuestra lista de 507 alimentos queda guardada aparte. Falta que yo diga «pásalo a main». |
| 2026-12-23 | **Decidida la 22:** antes de pasar nada más a `main`, se revisa toda Finanzas y se mejora todo lo que haga falta, hasta que sea una app completa. |
| 2026-12-23 | Programada la versión 0.7.0, en la rama: Finanzas revisada completa, con cuentas, pagos fijos, tope del mes y otro diseño ([13](13-finanzas-completa.md)). Trae también lo de la 0.6.0. Falta que yo diga «pásalo a main». |
| 2026-12-23 | **La 0.7.0 pasa a `main`:** Alimentación es Avocado y Finanzas quedó revisada completa. Me toca probarla en mi celular. |
| 2026-12-23 | **Decidida la 20: Inicio y la Tienda toman el estilo de Finanzas y Alimentación** ([14](14-mismo-estilo.md)). |
| 2026-12-24 | Programada la versión 0.8.0, en la rama: el mismo estilo en toda la app, y los dibujos que van de la tarjeta al módulo. Falta que yo diga «pásalo a main». |
| 2026-12-24 | **La 0.8.0 pasa a `main`:** toda la app con el mismo estilo. Me toca probarla en mi celular. |
| 2026-12-24 | Encontré que «atrás» me sacaba de la app en vez de llevarme a los módulos. Arreglado en la 0.8.1, en la rama ([14](14-mismo-estilo.md)). |
| 2026-12-24 | Pedí quitar la franja clara de abajo en modo oscuro: hecho en la 0.8.2, en la rama ([14](14-mismo-estilo.md)). Pregunté por guardar los datos en Google Drive: las opciones están en la [15](15-proteger-mis-datos.md) y falta que yo decida (decisión 23). |
| 2026-12-24 | **Todavía no se pasa nada a `main`.** Primero se arreglan detalles, y después se crean módulos nuevos. |
| 2026-12-24 | Programada la versión 0.9.0, en la rama: el aviso de la copia sale cada semana y la manda a Drive, detalles arreglados, y cada módulo se conecta en un solo sitio ([16](16-un-modulo-nuevo.md)). |
| 2026-12-24 | Pedí una herramienta invisible para que los módulos convivan: que compartan datos y sepan que algo cambió en otro. Programada en la versión 0.10.0, en la rama: la cartelera ([17](17-la-cartelera.md)). Un módulo puede mirar lo de otro, no cambiarlo. |
| 2026-12-24 | **Decidida la 24: el próximo módulo es Mercado,** la lista de mercado. Primero veo cómo quedaría y después se programa. Claude hizo un boceto en una copia aparte ([18](18-mercado.md)): no está en la app. |
| 2026-12-24 | **La 0.10.0 pasa a `main`,** con la 0.8.1, la 0.8.2 y la 0.9.0: «atrás» lleva a los módulos, ya no sale la franja clara, el aviso de la copia manda a Drive, y está la cartelera. Me toca probarla en mi celular. |
| 2026-12-24 | **Decidida la 25: Mercado se programa como está en el boceto** ([18](18-mercado.md)). Lo vi, dije «pásalo a main» y no pedí cambios. |
| 2026-12-25 | Programada la versión 0.11.0: **Mercado**, como el boceto que vi ([18](18-mercado.md)). Al terminar la compra le encarga el gasto a Finanzas: se guardan los dos o ninguno ([17](17-la-cartelera.md)). |
| 2026-12-25 | **La 0.11.0 pasa a `main`,** con Mercado: es lo que pedí al ver el boceto. Me toca probarla en mi celular, haciendo mercado. |
| 2026-12-25 | **Decidida la 26: el próximo módulo es Hábitos.** Claude propuso tres, escogí ese, vi el boceto y dije «dale, prográmalo así» ([19](19-habitos.md)). |
| 2026-12-25 | Programada la versión 0.12.0, en la rama: **Hábitos**, como el boceto ([19](19-habitos.md)). Falta que yo diga «pásalo a main». |
| 2026-12-25 | **La 0.12.0 pasa a `main`,** con Hábitos. Me toca probarla en mi celular unos días. |
| 2026-12-25 | **Decidida la 27: primero muchos módulos, y después mejorarlos uno a uno.** Lo que quepa dentro de uno que ya existe se anota y espera ([02](02-modulos.md#el-orden-primero-muchos-módulos)). |
| 2026-12-25 | **Decidida la 28: las recetas y el menú de la semana van dentro de Alimentación,** no en un módulo aparte, y se hacen más adelante. Hasta entonces Alimentación sigue igual ([12](12-recuperar-avocado.md)). |
| 2026-12-25 | Me gustó la idea de **El pueblito**, un pueblo que crece solo con lo que hago en los otros módulos. Queda para el final, en [módulos finales](modulos-finales.md). |
| 2026-12-25 | **Decidida la 29: el próximo módulo es Ánimo,** cómo me siento como si fuera el clima. Vi el boceto y dije «dale, prográmalo así» ([20](20-animo.md)). |
| 2026-12-25 | Programada la versión 0.13.0, en la rama: **Ánimo**, como el boceto ([20](20-animo.md)). Falta que yo diga «pásalo a main». |
| 2026-12-25 | **La 0.13.0 pasa a `main`,** con Ánimo. Me toca probarla en mi celular. |
| 2026-12-25 | Propuse el nombre **Colmena** y mandé dos ideas de logo. Claude las revisó y dibujó otras dos ([21](21-nombre-y-logo.md)). Falta que yo escoja el logo. No está en la app. |
| 2026-12-25 | **Decidido el logo: la C,** cinco celdas y el espacio para la que sigue. Programado en la versión 0.13.1, en la rama: la app se llama **Colmena** y cambia de ícono ([21](21-nombre-y-logo.md)). Falta que yo diga «pásalo a main». |
| 2026-12-25 | **La 0.13.1 pasa a `main`:** la app se llama Colmena y tiene la C de ícono. Me toca mirar si el ícono cambia en mi celular ([21](21-nombre-y-logo.md)). |
| 2026-12-25 | **Decidida la 30: el próximo módulo es La casa,** lo que toca hacerle cada tanto. Primero veo cómo quedaría y después se programa. Claude hizo un boceto ([22](22-la-casa.md)): no está en la app. |
| 2026-12-25 | **Decidida la 31: La casa se programa como está en el boceto.** Lo vi, dije «dale, prográmalo así» y no pedí cambios ([22](22-la-casa.md)). |
| 2026-12-25 | Programada la versión 0.14.0, en la rama: **La casa**, como el boceto ([22](22-la-casa.md)). Falta que yo diga «pásalo a main». |
| 2026-12-25 | **La 0.14.0 pasa a `main`,** con La casa: lo que toca hacerle cada tanto ([22](22-la-casa.md)). Me toca probarla en mi celular. |
| 2026-12-25 | **Decidida la 33: el próximo módulo es El almanaque,** qué toca hoy, en hojas que se arrancan. Primero veo cómo quedaría y después se programa. Claude hizo un boceto ([23](23-el-almanaque.md)): no está en la app. |
| 2026-12-25 | **Decididas la 34, la 35 y la 36:** El almanaque se programa como el boceto, lo de Ánimo lo ve solo si yo lo prendo, y lleva un aviso al día, sin hora exacta. Lo vi y dije «dale, prográmalo así y lo pasas a main» ([23](23-el-almanaque.md)). |
| 2026-12-25 | **La 0.15.0 pasa a `main`,** con El almanaque: qué toca hoy, en hojas que se arrancan ([23](23-el-almanaque.md)). Me toca probarla en mi celular, y ver si el aviso llega. |
| 2026-12-26 | **Decidida la 37: el próximo módulo es La estantería,** los libros y otras cosas. Primero veo cómo quedaría y después se programa. Claude hizo un boceto ([24](24-la-estanteria.md)): no está en la app. |
| 2026-12-26 | **Decidida la 38: La estantería se programa como está en el boceto.** Lo vi, dije «dale, prográmalo así» y no pedí cambios ([24](24-la-estanteria.md)). |
| 2026-12-26 | Programada la versión 0.16.0, en la rama: **La estantería**, como el boceto ([24](24-la-estanteria.md)). Falta que yo diga «pásalo a main». |
| 2026-12-26 | **Inicio vacío se queda con ocho dibujos.** Aunque después haya más módulos, ahí no salen más ([16](16-un-modulo-nuevo.md)). |
| 2026-12-26 | Encontré que, al salir de un módulo, Inicio volvía arriba en vez de quedarse donde estaba. Arreglado en la 0.16.0, en la rama ([24](24-la-estanteria.md#qué-cambió-en-lo-demás)). |
| 2026-12-26 | **La 0.16.0 pasa a `main`,** con La estantería: lo que leo, veo y oigo, en su repisa ([24](24-la-estanteria.md)). Me toca probarla en mi celular. |
| 2026-12-26 | **Les llegó el turno a las recetas y el menú de la semana,** dentro de Alimentación, como se decidió en la 28. Primero veo cómo quedarían. Claude hizo un boceto ([25](25-la-cocina.md)): no está en la app. |
| 2026-12-26 | **Decidida la 40: las recetas se programan como están en el boceto.** Lo vi, dije «dale, prográmalo» y no pedí cambios ([25](25-la-cocina.md)). |
| 2026-12-26 | Programada la versión 0.17.0, en la rama: **la Cocina**, dentro de Alimentación ([25](25-la-cocina.md)). Falta que yo diga «pásalo a main». |
| 2026-12-26 | **Tres mejoras antes de publicarla.** Claude las propuso y dije «haz las tres»: el plato de hoy sale en Inicio y en El almanaque, la Cocina se puede usar sin dar mi peso, y una copia de Avocado ya no se lleva mis recetas. Están en la misma 0.17.0, en la rama. Quedaron para después: acomodar Inicio, que con ocho módulos ya es largo, y poner más recetas. |
| 2026-12-26 | **La 0.17.0 pasa a `main`,** con la Cocina y sus tres mejoras ([25](25-la-cocina.md)). Me toca probarla en mi celular. |
| 2026-12-26 | Pedí una campanita con las notas de cada actualización. Programada en la versión 0.18.0 ([26](26-la-campana.md)). |
| 2026-12-26 | **La 0.18.0 pasa a `main`,** con la campana: dije que la subiera ([26](26-la-campana.md)). Me toca mirarla en mi celular. |
| 2026-12-26 | Pedí que lo que falta de una receta pase a Mercado. Ya se podía, pero estaba escondido. Claude propuso ponerlo a la vista en el menú y en cada receta, y dije «dale, prográmalo». Después le sumé que lo comprado quede como «Hay en casa» y que lo básico se marque una sola vez. Es la versión 0.19.0, en la rama ([25](25-la-cocina.md#del-menú-y-de-la-receta-a-mercado-0190)). Falta que yo diga «pásalo a main». |
| 2026-12-26 | Pedí anotar para después tres mejoras: que «Lléname la semana» prefiera lo que ya hay en la casa, más recetas y acomodar Inicio ([módulos finales](modulos-finales.md#mejoras-a-lo-que-ya-existe)). |
| 2026-12-26 | **La 0.19.0 pasa a `main`,** con lo de la Cocina y Mercado ([25](25-la-cocina.md#del-menú-y-de-la-receta-a-mercado-0190)) y las mejoras anotadas para después. Me toca probarla en mi celular. |
| 2026-12-26 | Empecé la lista de **Easter eggs**, sorpresas escondidas en la app. La primera: la del que tiene el celular en automático ([módulos finales](modulos-finales.md#easter-eggs-sorpresas-escondidas)). |
| 2026-12-26 | Sumé tres Easter eggs que propuso Claude: el mensaje de madrugada, mi cumpleaños y la mojarra secreta ([módulos finales](modulos-finales.md#easter-eggs-sorpresas-escondidas)). |
| 2026-12-26 | Anoté para después: esconder la Tienda de la barra de abajo cuando ya tenga todos los módulos, y poner otro botón ([módulos finales](modulos-finales.md#mejoras-a-lo-que-ya-existe)). Falta escoger cuál. |
| 2026-12-26 | Anoté la idea de los **logros**. Claude propone un panal que se llena de miel ([módulos finales](modulos-finales.md#los-logros-mi-panal)). Falta que yo la decida. |
| 2026-12-26 | Pensé en llamar la app **Mi Panal**. Claude revisó: se confunde con «Mi Pañal», y propone dejarlo como nombre del lugar de los logros ([21](21-nombre-y-logo.md#y-si-se-llama-mi-panal)). Sin decidir: sigue siendo Colmena. |
| 2026-12-26 | **«Mi panal» es el nombre del lugar de los logros,** y la app sigue siendo Colmena ([módulos finales](modulos-finales.md#los-logros-mi-panal)). No está programado. |
| 2026-12-26 | Pedí un botón para reiniciar la aplicación y pasar todo a `main`. **La 0.20.0 pasa a `main`,** con ese botón ([27](27-reiniciar.md)) y las ideas anotadas en [módulos finales](modulos-finales.md). |
| 2026-12-26 | **Decidida la 39: el próximo módulo es Salud,** con el ejercicio adentro. Antes del boceto quiero definir bien qué lleva y cómo trabaja con los demás. Pedí que Alimentación tenga en cuenta el ejercicio que anote. La propuesta de Claude está en [28](28-salud.md), sin decidir. |
| 2026-12-26 | **Decididas la 41, la 42, la 43 y la 44,** las de Salud: junta lo que ya anoto y me cuenta cómo voy, la meta de Alimentación sigue los días que de verdad me moví, es solo para mí, y las pesas van después. Claude hizo un boceto ([28](28-salud.md)): no está en la app. |
| 2026-12-26 | **Decidida la 45: Salud no va como en el boceto.** El concepto completo no me terminó de gustar, y lo de poner dónde me duele parece una aplicación infantil. El ejercicio se queda. Claude propone otra idea ([28](28-salud.md)), sin decidir. |
| 2026-12-26 | **Decidida la 46: Salud contesta «¿Estoy en mejor forma que hace un mes?».** Claude dibujó una sola pantalla para ver el estilo: una carrera contra mí de hace un mes y cuatro medidas ([28](28-salud.md)). Falta que yo diga si me gusta. |
| 2026-12-26 | **Decidida la 47: el estilo de Salud sirve,** y con ese se hacen las otras pantallas. Claude hizo el boceto completo: Cómo voy, Moverme, Anotar, Medirme y Médico ([28](28-salud.md)). No está en la app: falta que yo diga «dale, prográmalo». |
| 2026-12-27 | Pedí que **tomar agua sea un hábito:** se crea en Hábitos, se marca ahí o en Alimentación, y en Alimentación sale solo si lo creé. Programado en la versión 0.21.0, en la rama ([19](19-habitos.md#el-agua-es-un-hábito-0210)). Falta que yo diga «pásalo a main». |
| 2026-12-27 | **Decidida la 48: Salud se programa como está en el boceto.** Lo vi, dije «dale, prográmalo así» y no pedí cambios. Se hizo en dos entregas: moverme y medirme, con Alimentación y Hábitos, y después lo del médico ([28](28-salud.md)). |
| 2026-12-27 | Programada la versión 0.23.0, en la rama: **Salud**, como el boceto ([28](28-salud.md)). Trae también la 0.21.0, el agua como hábito. Falta que yo diga «pásalo a main». |
| 2026-12-27 | **Salud (0.23.0) y el agua como hábito (0.21.0) ya están en `main`.** |
| 2026-12-27 | **Decidida la 49: Inicio se programa como está en el boceto,** con lo de hoy, el panal y el botón de anotar. Lo vi y dije «dale, prográmalo». «Mi panal», el de los logros, lo decido después. |
| 2026-12-27 | Programada la versión 0.24.0: **el nuevo Inicio** ([29](29-inicio.md)). Dije «si todo pasa, súbela a main»: todo pasó y se subió. |
| 2026-12-27 | Pedí que en Inicio, **si no caben todos los hábitos, salgan los que faltan en el puesto de los que ya cumplí.** Programado en la versión 0.24.1 ([29](29-inicio.md)), y en `main` con mi permiso. |
| 2026-12-27 | **Decidido qué sigue después de Salud: un diario dentro de Ánimo** ([30](30-el-diario.md)), no un módulo aparte. La vaca no va por ahora: yo la menciono si algún día la considero. |
| 2026-12-27 | **Decidida la 50: el estilo del diario me gustó.** Pedí las otras pantallas y ya está el boceto completo ([30](30-el-diario.md)). Falta decir si se programa así. |
| 2026-12-27 | Vi el boceto completo del diario y dije **«dale, prográmalo»** (52), sin clave (51). Programado en la versión 0.25.0, en la rama ([30](30-el-diario.md)). |
| 2026-12-27 | **Avocado y Mis Finanzas, como aplicaciones aparte, ya no van más:** solo se trabaja en este proyecto. Quité las pruebas que comparaban con ellas y las notas que decían que faltaba correrlas. |
| 2026-12-27 | Dije «dale, push a main»: **la 0.25.0, el diario de Ánimo, quedó en `main`** y publicada. |
| 2026-12-27 | Pedí **Experimentos**, probar un cambio por dos semanas y ver qué pasó, y enseguida lo dejé **para después** ([31](31-experimentos.md)). **Sueño** también va después: me interesa mucho. |
| 2026-12-27 | Pedí que Hábitos tenga también **los malos hábitos, los que se dejan:** son los huecos de la cubeta. Ya está el boceto de la primera pantalla ([32](32-habitos-que-se-dejan.md)). Falta decir si me gusta. |
| 2026-12-27 | **Decidida la 58: me gustó la primera pantalla de lo que estoy dejando.** Ya está el boceto completo ([32](32-habitos-que-se-dejan.md)). Falta decir si se programa así. |
| 2026-12-27 | Vi el boceto completo de lo que estoy dejando y dije **«dale, prográmalo»** (61), con sus tres reglas (59 y 60, y hasta cuatro a la vez). Programado en la versión 0.26.0, en la rama ([32](32-habitos-que-se-dejan.md)). |
| 2026-12-27 | Dije «pásalo a main»: **la 0.26.0, lo que estoy dejando, quedó en `main`** y publicada. |
| 2026-12-27 | Pedí pensar en otro módulo poderoso y escogí **La mensajería**: escribir o dictar todo junto en Anotar, y que cada cosa quede en su módulo, sin inteligencia artificial. Ya está el boceto de la primera pantalla, que funciona de verdad ([33](33-la-mensajeria.md)). Falta decir si me gusta (62). |
| 2026-12-27 | Vi la primera pantalla de La mensajería y dije «sigue con lo siguiente» (62). Quedó **el boceto completo**: corregir una tarjeta, mandarla a otra celda, agregar un módulo desde ahí, qué le puedo decir y lo que le enseñé ([33](33-la-mensajeria.md)). Falta decidir si se programa (63). |
| 2026-12-27 | Vi el boceto completo y dije **«dale, prográmalo»** (63), sin cambios. La mensajería quedó programada en la versión 0.27.0, en la rama ([33](33-la-mensajeria.md)). Falta que la pruebe con mis propias frases y diga «pásalo a main». |
| 2026-12-28 | Dije «pásalo a main»: **la 0.27.0, La mensajería, quedó en `main`**. Al usarla pedí arreglos: que no se quedara trabada, una X para borrar lo escrito, y que la pantalla no saltara con el teclado. |
| 2026-12-28 | Decidí que se quite la Tienda y que cada módulo se presente la primera vez que lo toco, y se descargue ahí ([34](34-presentacion-de-cada-modulo.md)). Sin programar. |
| 2026-12-28 | Un primer arreglo del teclado, solo en Anotar, salió mal. Se revisó toda la app y dije «dale, hazlo, y si todo sale bien, lo pasas directamente a main»: versión 0.27.1 ([35](35-el-teclado.md)). |
| 2026-12-28 | Pedí quitar la Tienda y presentar cada módulo. Programado en la versión 0.28.0 ([34](34-presentacion-de-cada-modulo.md)). Lo miré, dije «me gusta, haz push» y pasó a `main`. |
| 2026-12-28 | Dije «dale empecemos» a los cambios de nombres: la app se llama **La Colmena**, y los módulos van sin artículo. Programado en la versión 0.28.1 ([la lista](modulos-finales.md#cambios-de-nombres-anotados-y-programados-el-28-de-diciembre-de-2026)). Falta que yo diga «pásalo a main». |
| 2026-12-28 | Los nombres nuevos todavía no van a `main`. Pedí seguir, y quedó programado que «Lléname la semana» prefiera lo que hay en la casa, también en la 0.28.1 ([25](25-la-cocina.md#lléname-la-semana-con-lo-que-hay-0281)). |
| 2026-12-28 | Dije «Dale, las recetas»: la primera tanda, de 10, quedó en la versión 0.29.0 ([36](36-recetas-por-tandas.md)). La aprobé: «Sí, están bien». |
| 2026-12-28 | La segunda tanda, de otras 10, también quedó en la 0.29.0 ([36](36-recetas-por-tandas.md)), y la aprobé: «Sí, está bien». |
| 2026-12-28 | Dije «sigamos con algo más»: Claude hizo el boceto de «Mi panal» ([módulos finales](modulos-finales.md#los-logros-mi-panal)). |
| 2026-12-28 | Vi el boceto y dije «Dale, prográmalo»: **Mi panal** quedó en la versión 0.30.0 ([37](37-mi-panal.md)). Falta probarlo en el celular y que diga «pásalo a main». |
| 2026-12-28 | El PC en el que se programó de la 0.28.1 a la 0.30.0 se apagó antes de subirlas. Claude las rearmó con lo que quedó escrito en el chat. La primera tanda de recetas y el cambio de «Lléname la semana» se volvieron a escribir. |
| 2026-12-29 | Dije «Pásalo a main»: la 0.28.1, la 0.29.0 y la 0.30.0 pasan a `main`. |
| 2026-12-29 | Dije «dale, la cosecha»: Claude hizo el boceto de la primera pantalla de **la cosecha del mes** ([38](38-la-cosecha.md)). Falta decir si me gusta. |
| 2026-12-29 | Dije «dale, sigue con las otras pantallas»: el boceto de la cosecha quedó completo, con las seis y la repisa en Mi panal ([38](38-la-cosecha.md)). Falta decir «dale, prográmalo». |
| 2026-12-29 | Me gustó mucho el boceto de la cosecha y pregunté si se podía hacer mejor. Claude propuso que cada mes tenga nombre, una corazonada, mi frase y una semilla para el mes que sigue ([38](38-la-cosecha.md)). Falta que yo decida. |
| 2026-12-29 | Dije «dale, rehaz el boceto así»: la cosecha quedó en cinco pantallas, con el nombre del mes, la corazonada, mi frase y la semilla ([38](38-la-cosecha.md)). Falta decir «dale, prográmalo». |
| 2026-12-29 | Dije «Dale prográmalo y las haces al programar»: **la cosecha del mes** quedó en la versión 0.31.0, con las dos pantallas que faltaban ([38](38-la-cosecha.md)). Falta probarla en el celular y que diga «pásalo a main». |
| 2026-12-29 | Dije «pásalo a main»: la 0.31.0, con la cosecha del mes, pasa a `main`. |
| 2026-12-29 | Vi que mis días de ejercicio en Hábitos y mi respuesta en Alimentación no cuadraban, y dije «dale, prográmalo»: **un solo plan de ejercicio** quedó en la versión 0.32.0 ([39](39-un-solo-plan-de-ejercicio.md)). Después pedí mejorar algo más: los días de ejercicio salen en Almanaque, y lo que tomo, en Inicio. Pedí pasarla a `main`. Falta probarla en mi celular |
| 2026-12-29 | Pedí una rama para arreglar errores pequeños, `claude/arreglos-pequenos`. El primero: en el diario, la pregunta desaparecía y quedaba solo mi respuesta ([30](30-el-diario.md)). Van en la versión 0.32.1. Falta que diga «pásalo a main». |
| 2026-12-29 | El segundo arreglo: si la app no reconoce el hábito, siempre ponía una flor. Propuse poder escoger el dibujo, y dije «dale» ([19](19-habitos.md)). También en la 0.32.1, en la rama. |
| 2026-12-29 | El tercer arreglo: no entendía las cifras del marranito de Finanzas. Dije «dale, arregla lo del marranito»: ahora dice contra qué mide, qué hay aparte, y al tocarlo explica la cuenta ([13](13-finanzas-completa.md)). También en la 0.32.1, en la rama. |
| 2026-12-29 | Dije «pasa a main estos tres cambios»: la 0.32.1, con los tres arreglos pequeños, pasa a `main`. |
| 2026-12-30 | Pedí revisar todo Salud: qué falla, qué no se entiende, qué se queda y qué se va, y después los bocetos del sueño. Lo que fallaba y lo que no se entendía quedó arreglado en la 0.32.2, en la rama `claude/arreglos-pequenos` ([28](28-salud.md#la-revisión-0322)). Falta que diga «pásalo a main». |
| 2026-12-30 | Claude dibujó el **boceto del sueño** y propuso qué se queda y qué se va de Salud ([40](40-el-sueno.md)): Dormir entra en el puesto de Medirme, que pasa a Cómo voy; el pulso se toma al despertar, y se quita «¿Qué tan duro?». Falta que lo vea y diga si va así (decisiones 64 y 65). |
| 2026-12-30 | La cintura sola no me convenció: pedí medir **zonas del cuerpo** para ver cuánto crecen, y que tenga en cuenta mi meta de peso de Alimentación. Quedó en el boceto como «Tu cuerpo» ([40](40-el-sueno.md#tu-cuerpo-en-vez-de-solo-la-cintura), decisión 66). |
| 2026-12-30 | Vi el boceto y dije «Dale, prográmalo así»: **Dormir y Tu cuerpo** quedaron en la versión 0.33.0 ([40](40-el-sueno.md)). Con eso quedan en sí las decisiones 64, 65 y 66. Falta probarla en mi celular y que diga «pásalo a main»; con ella iría también la 0.32.2. |
| 2026-12-30 | No me gustó cómo se levantaba el cuerpo en Dormir: era antinatural. Ahora se sienta en la cama y después se para ([40](40-el-sueno.md#qué-cambió-del-boceto)). También en la 0.33.0. |
| 2026-12-30 | Saqué una copia, borré los datos y al traerla la app se cerró. Con datos inventados la copia vuelve completa y la falla no se repite. Lo más probable es que el celular cierre la app, por falta de memoria, mientras está abierto el selector de archivos. En la 0.33.1, al volver a abrir se sigue en «Traer datos», y la copia también se puede mandar con «Compartir» desde Archivos o Drive. Falta comprobarlo en mi celular. |
| 2026-12-30 | Con la 0.33.1 ya publicada, la app se me siguió cerrando al escoger la copia. No se sabe todavía por qué: en celulares simulados no pasa. La 0.33.2 agrega «Abrir de otra forma», que usa otro camino del navegador. Falta probarlo en mi celular. |
| 2026-12-30 | Probé la 0.33.2 en mi celular: en el navegador, la forma normal cierra la página y «Abrir de otra forma» sí abre los archivos; en la app instalada no sirve ninguna de las dos. En la 0.33.3, en Android ningún campo de archivos pide un tipo, y en el navegador se usa siempre el camino que sirvió. Además hay una página aparte y liviana, `rescate.html`, donde la copia se puede escoger o pegar, y que muestra qué celular es y qué alcanzó a pasar, sin datos míos. Falta probar en mi celular la app instalada. |
| 2026-12-30 | En el diario de Ánimo, «Dame una pregunta» daba siempre las mismas. En la 0.33.4 salen al azar y hay muchas más. También pregunté cómo marcar un día que se me pasó: se podía desde Ruana, pero no lo había encontrado. Ahora además hay un botón en Hoy, si fue ayer, y otro en la hoja del diario de ese día. Probado solo en celulares simulados. |
| 2026-12-30 | La vi en un iPhone: el ícono salió como una letra «L» y no se veían las animaciones. El ícono sí estaba bien puesto. En otros proyectos cuentan que algunos iPhone no lo toman así, y que escribirlo dentro de la página lo arregla: la 0.33.5 hace eso. Falta comprobarlo en un iPhone. Las animaciones, en WebKit (el motor de Safari) y en un computador, son las mismas que en Chrome en Inicio y ocho módulos. Lo más probable es que ese iPhone tenga prendido «Reducir movimiento», que la app respeta. Falta mirarlo ahí. |
| 2026-12-31 | De tres ideas me gustó cruzar el **ánimo con el sueño**. Dije que lo de Ánimo no se esconde: la app comparte entre todos sus módulos. Claude dibujó la pantalla ([41](41-dormir-y-mi-cielo.md)). Falta que la vea |
| 2026-12-31 | **Dormir y mi cielo se programa como está en el boceto, y pasa todo a `main`**, con el ícono de iPhone (decisiones 67 y 68). Es la 0.34.0 ([41](41-dormir-y-mi-cielo.md)). Almanaque y la cosecha ven el cielo sin pedir permiso, y se puede apagar. Falta que la pruebe en mi celular. |
| 2027-01-01 | **La base de datos en la nube queda para después:** quiero hacerla con calma. Mientras tanto se sigue mejorando lo que ya hay. |
| 2027-01-01 | Pedí que el sueño llegue a más partes de la app, y que si se crea el hábito de dormir, Dormir cuente con él. Quedó en la versión 0.35.0, en la rama ([42](42-dormir-es-un-habito.md)): el hábito se marca solo con las noches, en Dormir se crea con un toque, Anotar entiende «anoche dormí de 11 a 6» y la cosecha cuenta cómo dormí. Falta probarla en mi celular y que diga «pásalo a main». |
| 2027-01-01 | Pedí que Salud tenga cuatro partes: **Cómo voy, Registros, Sueño e Info**, con Registros para escribir a mano el ejercicio y las medidas, e Info tipo Wikipedia. Claude hizo el boceto ([43](43-salud-en-cuatro.md)). Falta que lo vea y diga «dale, prográmalo» (decisión 69). |
| 2027-01-01 | Vi el boceto de Salud: «Me gusta, pero no me convence la animación de sueño ni el historial». Claude los cambió en el boceto: la noche es una luna que cruza el cielo, y el historial, una barra por noche con semanas hacia atrás ([43](43-salud-en-cuatro.md#sueño)). Sigue sin programarse. |
| 2027-01-01 | Vi otra vez el boceto de Salud: «Dale, me gusta». **Salud en cuatro partes** quedó programada en la versión 0.36.0, en la rama ([43](43-salud-en-cuatro.md)): Registros entiende lo que escribo, la noche es una luna y hay tres artículos. Faltan los otros ocho, probarla en mi celular y que diga «pásalo a main». |
| 2027-01-01 | Pedí empezar las **instrucciones de cada módulo**, como las que ya tiene Alimentación, y que algunos lleven información importante. Claude hizo el boceto con Salud y propuso qué diría cada uno ([44](44-instrucciones-de-cada-modulo.md)). Falta que lo vea y diga «dale, prográmalo» (decisión 70). |
| 2027-01-01 | Vi el boceto de las instrucciones y me pareció bien todo. Solo pedí cambiar la última hoja: casi nadie entiende que «Toca cada una» quiere decir que se puede tocar ahí. Ahora **un dedo toca los botones solo**. Quedaron programadas las de Salud en la versión 0.37.0, en la rama ([44](44-instrucciones-de-cada-modulo.md)). Falta probarlas en mi celular y que diga «pásalo a main». |
| 2027-01-01 | Vi las instrucciones de Salud con el dedo: «a mí me gustó cómo quedó». Pedí seguir con los otros módulos **sin pasar nada a `main`**, para que todas queden en una sola versión. Quedaron las de los nueve módulos en la 0.37.0, en la rama ([44](44-instrucciones-de-cada-modulo.md)). Alimentación no se tocó por dentro: solo sale antes una hoja que dice para quién no es. Falta probarlas en mi celular y que diga «pásalo a main». |
| 2027-01-01 | «Deshabilita el módulo de la casa porque más adelante será algo completamente diferente». **Casa queda apagada** en la 0.37.0, en la rama ([22](22-la-casa.md)): no se ve en ninguna parte y no se puede agregar. Lo que se anotó sigue guardado y va en las copias. Mi panal queda de 17 celdas. |
| 2027-01-02 | «Dale, prográmalo»: queda programado **el permiso para los datos de salud** ([05](05-privacidad-y-seguridad.md)). Y sigue la cuenta: «vamos a trabajar en la opción de ingresar con cuenta, usaremos supabase». El plan está en la [45](45-entrar-con-cuenta.md). |
| 2027-01-02 | Pasa a `main` la 0.38.0, con el permiso. Y queda programado **entrar con Google** y guardar la copia cifrada ([45](45-entrar-con-cuenta.md)), en la rama y apagado hasta que yo cree el proyecto en Supabase. |
