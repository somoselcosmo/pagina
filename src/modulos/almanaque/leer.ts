import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha, sumarDias } from '../../base/fechas';
import { diaSemana } from './calendario';
import { REPITE_IDS, type DatosAlmanaque, type Nota, type Sellos } from './tipos';

export type Descartados = Record<'notas', number>;

/** Un día que existe: «2026-02-31» no. */
const esDia = (f: unknown): f is string => esFecha(f) && sumarDias(f, 0) === f;
const diasDe = (x: unknown): string[] => [...new Set(lista(x).filter(esDia))].sort();

export function leerAlmanaque(crudo: unknown): { datos: DatosAlmanaque; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 1) throw new DatosMasNuevos();
  const descartados: Descartados = { notas: 0 };
  const deNota = repartidorDeIds();
  const notas: Nota[] = [];
  for (const x of lista(d.notas)) {
    const n = objeto(x);
    const que = texto(n.que).trim();
    if (!que || !esDia(n.fecha)) {
      descartados.notas++;
      continue;
    }
    const repite = REPITE_IDS.find((r) => r === n.repite) ?? '';
    const dias = [...new Set(lista(n.dias).map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < 7))].sort();
    const hora = /^([01]\d|2[0-3]):[0-5]\d$/.test(texto(n.hora)) ? texto(n.hora) : '';
    const hechas = diasDe(n.hechas);
    notas.push({
      id: deNota(n.id, `sin-id-${n.fecha}-${que}`),
      que,
      fecha: n.fecha,
      hora,
      repite,
      dias: repite === 'semana' ? (dias.length ? dias : [diaSemana(n.fecha)]) : [],
      hechas: repite ? hechas : hechas.slice(0, 1),
      menos: repite ? diasDe(n.menos) : [],
      hasta: repite && esDia(n.hasta) ? n.hasta : '',
    });
  }
  const sellos = Object.fromEntries(Object.entries(objeto(d.sellos)).filter(([, v]) => typeof v === 'boolean')) as Sellos;
  return { datos: { version: 1, notas, pegada: esDia(d.pegada) ? d.pegada : '', sellos }, descartados };
}

export const estaVacio = (d: DatosAlmanaque) => !d.notas.length;
