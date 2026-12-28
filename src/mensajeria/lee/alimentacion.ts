/* Las frases de Alimentación: lo que se comió y el agua. */
import { limpiar } from '../../base/formato';
import { ALIMENTOS } from '../../modulos/alimentacion/avocado/datos/alimentos';
import { raices } from '../cortar';
import { con, dice, numeros, plano } from '../frase';
import type { Contexto, Sale, Trozo } from '../tipos';

const PLATOS: readonly (readonly [string, string])[] = [
  ['cafe-leche', 'cafe con leche|perico'], ['tinto', 'tinto|cafe'], ['arroz-pollo', 'arroz con pollo'], ['arroz-leche', 'arroz con leche'], ['arroz-blanco', 'arroz'], ['arepa-queso', 'arepas? (?:con|de) queso'], ['arepa-chocolo', 'arepas? de choclo|arepas? de chocolo'],
  ['arepa-blanca', 'arepas?'], ['pan-tajado', 'pan tajado|tajadas? de pan|tostadas?'], ['pan-sal', 'pan(?:es)?'], ['pericos', 'huevos? (?:pericos|revueltos)'], ['huevo-frito', 'huevos? fritos?'], ['huevo', 'huevos?'], ['frijoles', 'frijoles'], ['papa-frita', 'papas? (?:fritas?|a la francesa)'],
  ['papa', 'papas?'], ['maduro-frito', 'tajadas?(?: de (?:maduro|platano))?|platano|maduro'], ['pollo-pechuga', 'pechuga|pollo'], ['res-asada', 'carne|bistec|res'], ['mojarra-frita', 'pescado|mojarra'], ['jugo-leche', 'jugo (?:de \\p{L}+ )?en leche'], ['jugo-agua', 'jugo'],
  ['queso-campesino', 'queso'], ['leche-entera', 'leche'], ['ensalada-repollo', 'ensalada'], ['avena-hojuelas', 'avena'], ['yogur', 'yogurt?'], ['empanada', 'empanadas?'], ['chocolate', 'chocolate'],
];
const COMIDAS: readonly (readonly ['desayuno' | 'almuerzo' | 'cena', string])[] = [['desayuno', 'desayune|desayuno'], ['almuerzo', 'almorce|almuerzo'], ['cena', 'cene|cena']];

function buscarPlato(que: string) {
  const p = plano(que);
  const directo = PLATOS.find(([, y]) => con(`(?:${y})`).test(p));
  const r = raices(p);
  const exacto = ALIMENTOS.map((a) => ({ a, w: raices(plano(a.nombre).replace(/\(.*?\)/g, '')) })).filter(({ w }) => r.length && r.every((y) => w.includes(y))).sort((a, b) => a.w.length - b.w.length)[0]?.a;
  if (exacto && !directo) return /^(?:asad|frit|cocid|natural|integral|caser)[oa]?s?$/.test(r.join(' ')) ? undefined : exacto;
  // «Sancocho de gallina» es sancocho, y «sopa de guineo» no es cualquier sopa.
  const base = raices(p.replace(/ (?:de|con|en|a la) .*/, ''));
  return ALIMENTOS.find((a) => a.id === directo?.[0]) ?? exacto ?? (base.length === 1 ? ALIMENTOS.find((a) => raices(plano(a.nombre)).join(' ') === base[0]) : undefined);
}
/** Los que se le parecen, del que más al que menos. */
export function platosComo(que: string, cuantos: number) {
  const r = raices(plano(que));
  const vale = (nombre: string) => {
    const w = raices(plano(nombre));
    return r.reduce((t, y) => t + (w.includes(y) ? 3 : w.some((z) => z.startsWith(y) || (y.length > 3 && y.startsWith(z))) ? 1.5 : 0), 0) - w.length / 20;
  };
  return ALIMENTOS.map((a) => ({ a, n: vale(a.nombre) })).filter((y) => y.n > 0.5).sort((a, b) => b.n - a.n).slice(0, cuantos).map((y) => y.a);
}
/** Lo que se comió, plato por plato, y lo que no está en la lista. */
export function platosDe(resto: string) {
  const platos: { id: string; cantidad: number }[] = [];
  const sinEncontrar: string[] = [];
  const partes = resto.split(/,| y | e | m[aá]s /i).flatMap((y) => (buscarPlato(y) && / con /i.test(y) && raices(plano(y)).length > 1 && !/(?:arroz|caf[eé]|arepa) con/i.test(y) ? y.split(/ con /i) : [y]));
  for (const y of partes) {
    const que = limpiar(y).replace(/^(?:con|unos?|unas?)(?= )/i, (z) => (/^con/i.test(z) ? '' : '1'));
    if (!limpiar(que)) continue;
    const n = numeros(plano(que))[0];
    const a = buscarPlato(que);
    if (a) platos.push({ id: a.id, cantidad: /^\s*(?:media?|medio)(?!\p{L})/iu.test(que) ? 0.5 : n && n.v <= 12 ? n.v : 1 });
    else sinEncontrar.push(limpiar(que.replace(/^\d+ /, '')));
  }
  return { platos, sinEncontrar };
}
export function queComida(p: string, c: Contexto) {
  const h = Number(c.ahora.slice(0, 2));
  return COMIDAS.find(([, y]) => dice(p, y))?.[0] ?? (h < 10 ? 'desayuno' : h >= 11 && h < 15 ? 'almuerzo' : h >= 18 ? 'cena' : 'snacks');
}

export function deComer(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const m = con('(?:me )?(?:desayune|almorce|cene|comi|merende)|de (?:desayuno|almuerzo|cena)(?: comi)?').exec(x.p);
  if (!m || x.nums.some((n) => n.plata)) return null;
  const resto = x.t.slice(m.index + m[0].length);
  if (/^\s*(?:con (?:mi|mis|la familia|\p{Lu})|en |donde |afuera|muy |tarde|temprano|rico)/u.test(resto) || !limpiar(resto)) return null;
  return { a: 'alimentacion', fecha, dato: { que: 'comida', comida: queComida(x.p, c), ...platosDe(resto) } };
}

export function deAgua(x: Trozo, fecha: string): Sale | null {
  const { p } = x;
  if (!dice(p, 'agua') || dice(p, 'pague|recibo|filtro|gaste|compre|comprar|falta|se fue|cambie') || !dice(p, 'tome|bebi|llevo|van|vasos?|botellas?|litros?|termos?|agua')) return null;
  if (!dice(p, 'tome|bebi|llevo|van|vasos?|botellas?|litros?|termos?')) return null;
  const n = x.nums.find((y) => !y.plata)?.v ?? (dice(p, 'medio') ? 0.5 : 1);
  const otros = p.match(/(?:(?<![a-z])(?:y|luego|despues|mas)|,) otr[oa](?! (?:vez|dia|cosa))(?![a-z])/g)?.length ?? 0;
  const vasos = Math.round((n + otros) * (dice(p, 'litros?') ? 4 : dice(p, 'botellas?|termos?') ? 2 : 1));
  return vasos >= 1 && vasos <= 24 ? { a: 'alimentacion', fecha, dato: { que: 'agua', vasos } } : null;
}
