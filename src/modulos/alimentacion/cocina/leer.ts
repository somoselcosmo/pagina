import { lista, numero, objeto, repartidorDeIds, texto } from '../../../base/crudo';
import { esFecha } from '../../../base/fechas';
import { limpiar } from '../../../base/formato';
import { LARGO, TOPE, type DatosCocina, type EnMenu, type PasoMio, type RecetaMia } from './tipos';

/** Convierte lo guardado de la Cocina en datos seguros de usar. Lo dañado se deja por fuera; de las recetas se dice cuántas. */

const entre = (x: unknown, min: number, max: number) => Math.min(max, Math.max(min, Math.round(numero(x))));
const recortar = (x: unknown, largo: number) => limpiar(texto(x)).slice(0, largo).trim();
export const PERSONAS = 2;

function leerPlato(crudo: unknown): EnMenu[] {
  const x = objeto(crudo);
  const receta = texto(x.receta);
  if (!receta) return [];
  const pedido = Object.entries(objeto(x.pedido)).flatMap(([clave, n]) => (numero(n) > 0 ? [[clave, numero(n)]] : []));
  return [{
    receta,
    personas: entre(x.personas, 1, TOPE.personas),
    hecho: x.hecho === 'cocinado' || x.hecho === 'anotado' ? x.hecho : '',
    pedido: Object.fromEntries(pedido),
    ...(x.listo === true && { listo: true }),
  }];
}

function leerReceta(crudo: unknown, idDe: ReturnType<typeof repartidorDeIds>): RecetaMia | null {
  const x = objeto(crudo);
  const nombre = recortar(x.nombre, LARGO.nombre);
  if (!nombre) return null;
  const idDeRenglon = repartidorDeIds();
  const lleva = lista(x.lleva).slice(0, TOPE.renglones).flatMap((y, i) => {
    const suyo = recortar(objeto(y).texto, LARGO.renglon);
    return suyo ? [{ id: idDeRenglon(objeto(y).id, `r${i}`), texto: suyo }] : [];
  });
  const vistos = new Set<string>();
  const pasos = lista(x.pasos).slice(0, TOPE.pasos).flatMap((y): PasoMio[] => {
    const p = objeto(y);
    const suyo = recortar(p.texto, LARGO.paso);
    if (!suyo) return [];
    // Cada cosa se echa una sola vez.
    const echa = lista(p.echa).filter((id): id is string => typeof id === 'string' && lleva.some((l) => l.id === id) && !vistos.has(id) && !!vistos.add(id));
    return [{ texto: suyo, minutos: entre(p.minutos, 0, TOPE.minutos), echa }];
  });
  const kcal = numero(x.kcal);
  return {
    id: idDe(x.id, `mia-${nombre}`),
    nombre,
    personas: entre(numero(x.personas) || PERSONAS, 1, TOPE.personas),
    sarten: x.sarten === true,
    kcal: kcal > 0 ? Math.min(TOPE.kcal, Math.round(kcal)) : null,
    lleva,
    pasos,
  };
}

export function leerCocina(crudo: unknown, alDescartar: () => void = () => {}): DatosCocina {
  const x = objeto(crudo);
  const idDe = repartidorDeIds();
  return {
    menu: Object.fromEntries(
      Object.entries(objeto(x.menu)).flatMap(([fecha, platos]) => {
        const l = esFecha(fecha) ? lista(platos).flatMap(leerPlato) : [];
        return l.length ? [[fecha, l]] : [];
      }),
    ),
    recetas: lista(x.recetas).flatMap((y) => {
      const r = leerReceta(y, idDe);
      if (!r) alDescartar();
      return r ? [r] : [];
    }),
    casa: Object.fromEntries(Object.entries(objeto(x.casa)).filter((y): y is [string, string] => esFecha(y[1]))),
    acabado: Object.fromEntries(Object.entries(objeto(x.acabado)).filter((y): y is [string, string] => typeof y[1] === 'string' && !!y[1])),
    basico: x.basico === true,
    personas: entre(numero(x.personas) || PERSONAS, 1, TOPE.personas),
  };
}

export const cocinaVacia = (c: DatosCocina) => !c.recetas.length && !Object.keys(c.menu).length && !Object.keys(c.casa).length;
