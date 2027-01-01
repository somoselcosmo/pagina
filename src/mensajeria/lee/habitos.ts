/* Las frases de Hábitos: lo que se cumplió y en lo que se cayó. */
import { entender as entenderFecha } from '../../base/entender';
import { raiz } from '../../base/raiz';
import type { IdModulo } from '../../modulos/catalogo';
import { elMejor, parecido, VACIAS } from '../cortar';
import { alcanza, deDormir, loQuePide } from '../../modulos/dormir';
import { limiteDe } from '../../modulos/salud/sueno/cuentas';
import { dice, plano } from '../frase';
import { deDormida } from './dormir';
import type { Contexto, Sale, Trozo } from '../tipos';

/** Otras maneras de decir lo que se está dejando. */
const LO_MISMO: Record<string, string> = {
  cafe: 'cafe|cafes|tintos?|capuchino|perico', fumar: 'fume|fumar|cigarrillos?|vape|vapear', gaseosa: 'gaseosas?|coca ?cola|pepsi|colombiana', celular: 'celular|telefono|instagram|tiktok|redes', dulce: 'dulces?|postres?|chocolatinas?|bombones',
  trasnochar: 'trasnoche|trasnochar|me dormi (?:muy )?tarde|me acoste (?:muy )?tarde', domicilio: 'domicilios?|rappi', alarma: 'alarma', trago: 'tragos?|cervezas?|aguardiente|ron', comida: 'comida|domicilio|rappi',
};
export const CAYO = 'cai|recai|peque|volvi a|volvi con|otra vez|no aguante|me gano|falle|no pude';

export function deHabitos(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const { p } = x;
  const dejando = c.habitos.huecos.filter((h) => !h.dejado);
  const cayo = dice(p, CAYO);
  const hora = Number((entenderFecha(x.t, c.hoy).hora ?? (dice(p, 'anoche') ? '22' : dice(p, 'desayun\\p{L}*|(?:en|por|esta) (?:la )?manana') ? '08' : dice(p, 'almorce|almuerzo') ? '13' : c.ahora)).slice(0, 2));
  const h = elMejor(dejando, (y) => {
    const nombre = plano(y.nombre);
    const claves = nombre.replace(/(?:despues|antes) de las? \d+.*/, '').split(/[^a-zñ]+/).filter((w) => w && !VACIAS.has(w) && !/^(?:pedir|despues|antes|noche|no|entre)$/.test(w));
    const van = claves.filter((w) => dice(p, LO_MISMO[w] ?? LO_MISMO[w.replace(/s$/, '')] ?? `${w}|${raiz(w)}\\p{L}*`)).length;
    if (!van) return 0;
    if (cayo) return van;
    // Sin decir «caí» tiene que coincidir todo, y a la hora en que cuenta.
    const desde = /despues de las? (\d+)/.exec(nombre)?.[1];
    const aTiempo = desde ? hora >= Number(desde) + (Number(desde) < 7 ? 12 : 0) : !/de noche/.test(nombre) || hora >= 18;
    return x.verbos.length && van === claves.length && aTiempo && !dice(p, 'compre|comprar|gaste|pague') ? van : 0;
  });
  if (h) return { a: 'habitos', fecha, dato: { que: 'cai', id: h.id, nombre: h.nombre } };
  if (/^(?:hoy |ayer |ya |otra vez )*(?:cai|recai)$/.test(p) && dejando.length === 1) return { a: 'habitos', fecha, dato: { que: 'cai', id: dejando[0].id, nombre: dejando[0].nombre } };
  // «Dormí 5 horas» no cumple el de dormir 7.
  const noche = deDormida(x, c, fecha);
  const suyo = elMejor(porMarcar(c), (y) => {
    const suena = deDormir(y.nombre);
    if (!suena || !noche || noche.dato.que !== 'noche') return suena?.que === 'horas' ? 0 : parecido(x, y.nombre);
    const { dormi, desperto } = noche.dato;
    return alcanza({ min: desperto - dormi, dormi }, loQuePide(y.nombre, { min: c.salud.sueno.meta, antes: limiteDe(c.salud.sueno) })) ? 1 : 0;
  });
  return suyo ? { a: 'habitos', fecha: noche && deDormir(suyo.nombre) ? noche.fecha : fecha, dato: { que: 'hecho', id: suyo.id, nombre: suyo.nombre } } : null;
}

/** Los que se marcan solos con lo de otro módulo no se marcan aquí, si lo tiene. */
const LO_MARCA: Record<string, IdModulo> = { agua: 'alimentacion', ejercicio: 'salud', gastos: 'finanzas', sueno: 'salud' };
export const porMarcar = (c: Contexto) => c.habitos.habitos.filter((h) => !h.hasta && !(h.solo && c.modulos.includes(LO_MARCA[h.solo])));
