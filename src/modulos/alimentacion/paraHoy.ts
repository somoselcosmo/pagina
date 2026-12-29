import { ajustes } from '../../base/ajustes';
import { mayuscula, sumarDias } from '../../base/fechas';
import { verCartelera } from '../cartelera';
import { otraMeta } from '../comidaYEjercicio';
import type { Pendiente, Puerta } from '../ficha';
import { dejarListo, loDeHoy, platosDe, sinCambio as sinCambioEnCocina } from './cocina/cambios';
import { laCoccion } from './cocina/coccion';
import { juntas } from './cocina/decir';
import { ANTES } from './cocina/nombres';
import { duracion } from './cocina/receta';
import { recetario } from './cocina/recetas';
import { alLlegar, enRango, preguntar } from './plan';
import type { DatosAlimentacion } from './tipos';

/** Lo que está al fuego, lo que toca cocinar, lo que hay que dejar listo para mañana y si el plan de ejercicio no cuadra. */
export function paraHoy(d: DatosAlimentacion, hoy: string): Pendiente<DatosAlimentacion>[] {
  const { cocina } = d;
  const recetas = recetario(cocina);
  const l: Pendiente<DatosAlimentacion>[] = [];

  const coccion = laCoccion();
  const alFuego = coccion && recetas.get(coccion.receta);
  const toca = loDeHoy(cocina, hoy, recetas);
  if (alFuego) {
    const { length } = alFuego.pasos;
    l.push({ id: 'al fuego', ya: true, que: `Estás cocinando ${alFuego.corto}`, dato: `Vas en el paso ${Math.min(coccion.paso + 1, length)} de ${length}`, boton: 'Seguir', ir: { vista: 'cocinar' } });
  } else if (toca) {
    const faltan = platosDe(cocina, hoy).flatMap((p) => (p.hecho ? [] : (recetas.get(p.receta) ?? [])));
    const { minutos } = recetas.get(toca.receta)!;
    l.push({
      id: 'cocinar', que: `Cocinar ${juntas(faltan)}`, dato: mayuscula([...(minutos && faltan.length === 1 ? [duracion(minutos)] : []), `para ${toca.personas}`].join(', ')),
      boton: 'Cocinar', ir: { vista: 'cocinar' },
    });
  }

  const manana = sumarDias(hoy, 1);
  for (const { receta, hecho, listo } of platosDe(cocina, manana)) {
    const antes = ANTES[receta];
    if (!antes || hecho || listo || l.some((x) => x.id === `antes ${receta}`)) continue;
    l.push({ id: `antes ${receta}`, que: `Dejar ${antes}`, dato: 'Esta noche, para mañana', boton: 'Listo', hacer: (d) => ({ ...d, cocina: dejarListo(d.cocina, manana, receta) }), aviso: `Dejaste ${antes}` });
  }

  // Si lo que de verdad hace tampoco cuadra, Salud ya lo dice: manda eso.
  const p = preguntar(d, verCartelera('planDeEjercicio'));
  const dias = verCartelera('planDeEjercicio')?.[0]?.dias ?? 0;
  if (p && dias && dias < 7 && !otraMeta(verCartelera('metasDeComida'), verCartelera('movidos'), hoy)) {
    l.push({ id: 'plan', que: 'Tu plan de ejercicio no cuadra', dato: `En Hábitos, ${dias === 1 ? '1 día' : `${dias} días`}. En tu comida, ${p.de.actividad === 'sedentario' ? 'ninguno' : enRango(p.de.actividad)}`, boton: 'Ver', ir: { antes: () => (alLlegar.aPreguntar = true) } });
  }
  return l;
}

export const sinCambio = (ahora: DatosAlimentacion, antes: DatosAlimentacion, despues: DatosAlimentacion): DatosAlimentacion => ({
  ...ahora,
  cocina: sinCambioEnCocina(ahora.cocina, antes.cocina, despues.cocina),
});

/** Avocado empieza pidiendo los datos del cuerpo, y Cocina no los necesita. Sin ellos, se pregunta a cuál de las dos se va. */
export const puertas = (d: DatosAlimentacion): Puerta[] =>
  d.cuerpo && ajustes.valor().nombre
    ? []
    : [
        { texto: 'Recetas y el menú de la semana', dice: 'Sin poner tus datos', vista: 'cocina' },
        { texto: 'Lo que como cada día', dice: 'Las calorías y el agua. Primero te pide unos datos' },
      ];
