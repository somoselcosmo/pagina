# 39. Un solo plan de ejercicio (0.32.0)

**2026-12-29.** Puse «hacer más ejercicio» cuatro días en Hábitos y después, en Alimentación, el nivel más alto. Nada me
avisó de que no cuadraban. Pedí que los días que marco en Hábitos se tengan en cuenta, y que si empiezo por Alimentación
el hábito se cree solo, o quede guardado para cuando agregue Hábitos. Está en la rama, no en `main`: falta probarla en el
celular y que yo diga «pásalo a main».

## Cómo funciona

| Empiezo por | Qué pasa |
|---|---|
| Hábitos | Al crear mi perfil en Alimentación, la respuesta que va con mis días lo dice: «Va con los 4 días que pusiste en Hábitos» |
| Hábitos, y contesto otra cosa | Me pregunta cuál es mi plan: los días de Hábitos, cambiar el hábito, o dejar los dos como están |
| Alimentación | Se siembra «Hacer ejercicio» en Hábitos, y se puede deshacer |
| Alimentación, sin Hábitos | Queda guardado, y se siembra el día en que agregue Hábitos |

- **Trabajo físico:** si escojo «Todos los días y trabajo físico», pregunta si mi trabajo de verdad es así. Es lo que más
  sube la meta.
- **Si después cambio uno de los dos,** Inicio dice «Tu plan de ejercicio no cuadra», y ahí se arregla.
- **Lo real sigue mandando:** Salud compara con lo que hice en cuatro semanas ([28](28-salud.md#el-ejercicio-y-la-comida)).
  Si contesto por eso, no vuelve a preguntar por el plan. Con trabajo físico, Salud no propone otra meta.
- **En Salud** sale cuántos días van de los que me propuse.
- **En Almanaque** salen los días que me toca, con «Hacer ejercicio». Cuando lo marco en Hábitos, se va de la hoja. Si un día no lo
  hago, no pasa al siguiente. Si prendo el aviso de Almanaque, también lo dice. Los hábitos de «unas veces por semana» no salen,
  porque no tienen día.
- **Al marcar el ejercicio** puedo decir cuánto duré. Antes el día contaba, pero sumaba 0 minutos.

## Las reglas (propuestas de Claude)

- Los días que se siembran son 2, 4, 6 o todos, según la respuesta. Se cambian en Hábitos.
- Si tengo varios hábitos de ejercicio, se cuentan los días distintos. Los de «unas veces por semana» se suman.
- Uno que dice menos de 20 minutos no cuenta, igual que en Salud. Uno en pausa tampoco.
- Al cambiar un hábito con días escogidos se respetan los que ya tenía, hasta donde alcance.
- Si la meta de comida está puesta a mano, no pregunta nada.
- Si ya tenía mi perfil de antes y no tengo un hábito de ejercicio, no se siembra solo: se siembra cuando cambie esa respuesta.
- Alimentación solo sabe cuántos días son y con cuántos hábitos, no cuáles.

## Lo que tomo, en Inicio

Va en la misma versión. Antes, lo que tomo todos los días solo se veía entrando a Médico. Ahora «Lo de hoy» dice «Lo que tomas hoy.
Va 1 de 2», y «Marcar» lleva derecho a la lista. Cuando ya está todo, se quita.

- No dice qué es: Inicio lo puede ver cualquiera que esté al lado.
- Lo que tiene escrito «si me duele» o «cuando…» no se recuerda: no es de todos los días.
- No suena a una hora: para eso sigue siendo mejor la alarma del celular.

## Qué debo revisar

1. Abrir la app: como ya tengo los dos distintos, Inicio tiene que decirlo.
2. Si las preguntas se entienden y los números de la meta me parecen bien.
3. Marcar el ejercicio y tocar «¿Cuánto duraste?».
4. Si en Almanaque los días de ejercicio ayudan o estorban. Se apagan en el botón de los sellos.
5. Si el renglón de lo que tomo sirve o cansa.

Dónde está: `src/modulos/alimentacion/plan.ts`, `HojaPlan.tsx` y `src/modulos/habitos/deEjercicio.ts`. Las pruebas:
`pruebas/plan-de-ejercicio.test.ts` y `pruebas/navegador/plan.mjs`.
