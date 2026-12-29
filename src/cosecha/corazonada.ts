import { diaSemana, diasDelMes, mesDe, mesesEntre } from '../base/fechas';
import { asunto, cocino, completos, seMovio, type Fuente } from './cuentas';
import { PARES, type Corazonada, type DatosCosecha, type Lado, type Par } from './guardado';

/*
 * La corazonada: si los días en que pasa una cosa también pasa más la otra. Con tantas cosas anotadas, por pura casualidad casi siempre hay
 * dos que coinciden. Por eso:
 *
 * - Sale una sola, la más clara, y el primer mes es una pregunta. En los que siguen se mira esa misma, no otra.
 * - Entre semana se compara con entre semana, y el fin de semana con el fin de semana.
 * - Se cuenta de verdad qué tan raro sería que saliera así por azar (la prueba exacta de Fisher, por partes).
 *
 * Con meses inventados, de cada 100 que no son, se confirman unas 5 (pruebas/cosecha.test.ts).
 */

/** Un día: si pasó lo uno y si pasó lo otro. */
export interface Dia {
  fecha: string;
  hizo: boolean;
  paso: boolean;
}
/** De cada lado, por lo menos una semana. */
const CADA_LADO = 7;
/** Así de raro tiene que ser que salga por azar: una de cada 20 veces. */
const RARO = 0.05;
/** Las que ya se contestaron no se vuelven a preguntar en estos meses. */
const DESCANSA = 6;

/** De cuántas formas se escogen k entre n, en logaritmos */
const enLog: number[] = [0];
const logFactorial = (n: number): number => {
  while (enLog.length <= n) enLog.push(enLog[enLog.length - 1] + Math.log(enLog.length));
  return enLog[n];
};
const logDe = (n: number, k: number) => logFactorial(n) - logFactorial(k) - logFactorial(n - k);

/** Qué tan fácil sería que saliera así, o más, si no tuvieran nada que ver. */
export function azar(dias: readonly Dia[]): number {
  const partes = new Map<string, Dia[]>();
  for (const d of dias) {
    const cual = `${mesDe(d.fecha)} ${diaSemana(d.fecha) > 4}`;
    partes.set(cual, [...(partes.get(cual) ?? []), d]);
  }
  // Lo que puede dar cada parte, sumado a lo de las demás.
  let suma = [1];
  let salio = 0;
  for (const l of partes.values()) {
    const [n, hizo, paso] = [l.length, l.filter((d) => d.hizo).length, l.filter((d) => d.paso).length];
    salio += l.filter((d) => d.hizo && d.paso).length;
    const da = Array.from({ length: Math.min(hizo, paso) + 1 }, (_, k) => (paso - k > n - hizo ? 0 : Math.exp(logDe(hizo, k) + logDe(n - hizo, paso - k) - logDe(n, paso))));
    const nueva = Array<number>(suma.length + da.length - 1).fill(0);
    suma.forEach((x, i) => da.forEach((y, k) => (nueva[i + k] += x * y)));
    suma = nueva;
  }
  return Math.min(1, suma.slice(salio).reduce((s, x) => s + x, 0));
}

export const ladosDe = (dias: readonly Dia[]): { con: Lado; sin: Lado } => {
  const lado = (hizo: boolean): Lado => {
    const l = dias.filter((d) => d.hizo === hizo);
    return [l.length, l.filter((d) => d.paso).length];
  };
  return { con: lado(true), sin: lado(false) };
};
const alcanza = (dias: readonly Dia[]) => {
  const { con, sin } = ladosDe(dias);
  return con[0] >= CADA_LADO && sin[0] >= CADA_LADO;
};

/** Cada día en que se marcó el cielo, si estuvo más bien claro. */
export function cielosClaros(f: Fuente): Map<string, boolean> {
  const cuenta = new Map<string, number>();
  for (const { fecha, clima } of asunto(f, 'cielos')) cuenta.set(fecha, (cuenta.get(fecha) ?? 0) + (clima === 'despejado' || clima === 'sol' ? 1 : -1));
  return new Map([...cuenta].map(([fecha, n]) => [fecha, n > 0]));
}

/** Los días del mes en que se sabe lo uno y lo otro. */
export function diasDelPar(f: Fuente, par: Par, mes: string): Dia[] {
  const [uno, otro] = par.split('-');
  const hizo = uno === 'mover' ? seMovio(f) : uno === 'cocina' ? cocino(f) : new Set([...completos(f)].filter(([, si]) => si).map(([d]) => d));
  // Antes de empezar a anotarlo no se sabe si pasó. Los hábitos y el cielo dicen de qué días se sabe.
  const sabeUno = uno === 'habitos' ? (d: string) => completos(f).has(d) : ((desde) => (d: string) => !!desde && d >= desde)([...hizo].sort()[0]);
  let paso: (d: string) => boolean | undefined;
  if (otro === 'restaurantes') {
    const gastos = asunto(f, 'movimientos').filter((m) => m.tipo === 'gasto');
    const [desde, fue] = [gastos.map((m) => m.fecha).sort()[0], new Set(gastos.filter((m) => m.categoria === 'Restaurantes').map((m) => m.fecha))];
    // Si nunca sale a comer, o no lo anota así, no hay nada que mirar. Aquí lo que pasa es no ir.
    paso = (d) => (desde && d >= desde && fue.size ? !fue.has(d) : undefined);
  } else {
    const hay = otro === 'cielo' ? cielosClaros(f) : completos(f);
    paso = (d) => hay.get(d);
  }
  return Array.from({ length: diasDelMes(mes) }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`).flatMap((fecha) => {
    const si = paso(fecha);
    return si === undefined || !sabeUno(fecha) ? [] : [{ fecha, hizo: hizo.has(fecha), paso: si }];
  });
}

/** Con el cielo marcado bastantes días, y algo con qué compararlo: vale la pena pedir permiso. */
export const hayCieloQueMirar = (f: Fuente, mes: string) =>
  PARES.some((p) => p.endsWith('-cielo') && alcanza(diasDelPar(f, p, mes)));

/** Lo que dice la corazonada de un mes, según lo que dijo en los anteriores. */
export function corazonadaDe(f: Fuente, d: DatosCosecha, mes: string): Corazonada | null {
  const antes = d.frascos.filter((x) => x.guardado && x.mes < mes && x.foto?.cora).toReversed();
  const pendiente = antes.find((x) => mesesEntre(x.mes, mes) <= 2);
  const ultima = pendiente?.foto?.cora;
  const puede = (p: Par) => !p.endsWith('-cielo') || d.cielo === 'si';
  if (ultima && (ultima.es === 'pregunta' || ultima.es === 'espera') && puede(ultima.par)) {
    const { par } = ultima;
    const dias = diasDelPar(f, par, mes);
    if (ultima.es === 'pregunta') return { par, ...ladosDe(dias), es: alcanza(dias) && azar(dias) < RARO ? 'confirmada' : 'espera' };
    // La última vez: con los dos meses juntos.
    const juntos = [...diasDelPar(f, par, pendiente!.mes), ...dias];
    if (alcanza(juntos)) return { par, ...ladosDe(juntos), es: azar(juntos) < RARO ? 'confirmada' : 'casualidad' };
  }
  const contestadas = new Set(antes.filter((x) => mesesEntre(x.mes, mes) <= DESCANSA).map((x) => x.foto!.cora!.par));
  const [mejor] = PARES.filter((p) => puede(p) && !contestadas.has(p))
    .map((par) => ({ par, dias: diasDelPar(f, par, mes) }))
    .filter((x) => alcanza(x.dias))
    .map((x) => ({ ...x, p: azar(x.dias) }))
    .sort((a, b) => a.p - b.p);
  return mejor && mejor.p < RARO ? { par: mejor.par, es: 'pregunta', ...ladosDe(mejor.dias) } : null;
}

/** Cómo se dice cada una. `causa`: «eso no prueba que sea…» */
export const DICE: Record<Par, { con: string; sin: string; si: string; dice: string; otra: string; causa: string; eran: string }> = {
  'mover-cielo': { con: 'Te moviste', sin: 'Los otros días', si: 'claros', dice: 'Los días que te moviste, tu cielo estuvo más claro', otra: 'Otra vez, más claro los días que te moviste', causa: 'por moverte', eran: 'Moverte y tener el cielo claro' },
  'cocina-cielo': { con: 'Cocinaste', sin: 'Los otros días', si: 'claros', dice: 'Los días que cocinaste, tu cielo estuvo más claro', otra: 'Otra vez, más claro los días que cocinaste', causa: 'por cocinar', eran: 'Cocinar y tener el cielo claro' },
  'habitos-cielo': { con: 'Con todo al día', sin: 'Los otros días', si: 'claros', dice: 'Los días que cumpliste todos tus hábitos, tu cielo estuvo más claro', otra: 'Otra vez, más claro los días de todos tus hábitos', causa: 'por los hábitos', eran: 'Cumplir los hábitos y tener el cielo claro' },
  'cocina-restaurantes': { con: 'Cocinaste', sin: 'Los otros días', si: 'sin restaurante', dice: 'Los días que cocinaste, casi no hubo restaurante', otra: 'Otra vez, menos restaurante los días que cocinaste', causa: 'por cocinar', eran: 'Cocinar y no ir a un restaurante' },
  'cocina-habitos': { con: 'Cocinaste', sin: 'Los otros días', si: 'con todo al día', dice: 'Los días que cocinaste, cumpliste más tus hábitos', otra: 'Otra vez, más hábitos los días que cocinaste', causa: 'por cocinar', eran: 'Cocinar y cumplir los hábitos' },
};
