/* Las frases de Ánimo: cómo se siente la persona. */
import { mayuscula as mayusculaDe } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import type { Que as QueTrae } from '../../modulos/animo/tipos';
import type { Clima } from '../../modulos/dibujos/Cometa';
import { EMOCIONES, ME_DIO, ME_SIENTO, QUE_DIA, UNA_EMOCION } from '../cortar';
import { con, dice } from '../frase';
import type { Sale, Trozo } from '../tipos';

export const PUNTO: Record<Clima, { viento: number; altura: number }> = {
  despejado: { viento: 0.05, altura: 0.95 }, sol: { viento: 0.95, altura: 0.95 }, neblina: { viento: 0.05, altura: 0.5 }, nublado: { viento: 0.5, altura: 0.5 },
  ventarron: { viento: 0.95, altura: 0.5 }, lluvia: { viento: 0.05, altura: 0.05 }, tormenta: { viento: 0.95, altura: 0.05 },
};
export const TRAE: readonly (readonly [QueTrae, string])[] = [
  ['trabajo', 'trabajo|jefe|jefa|oficina|camello|reunion(?:es)?|clientes?|turno'], ['familia', 'familia|mama|papa|herman\\p{L}*|hij\\p{L}*|espos\\p{L}*|novi\\p{L}*|pareja|abuel\\p{L}*'],
  ['plata', 'plata|deudas?|cuentas|dinero'], ['descanso', 'dormi\\p{L}*|sueno|descans\\p{L}*|desvelad\\p{L}*|trasnoch\\p{L}*'], ['salud', 'enferm\\p{L}*|gripa|dolor'], ['amistades', 'amig\\p{L}*|parceros?|parche'],
];
/** El que queda más cerca de ese punto. */
const climaDelPunto = (q: { viento: number; altura: number }) => (Object.keys(PUNTO) as Clima[]).sort((a, b) => Math.hypot(PUNTO[a].viento - q.viento, PUNTO[a].altura - q.altura) - Math.hypot(PUNTO[b].viento - q.viento, PUNTO[b].altura - q.altura))[0];

export function delCielo(x: Trozo, fecha: string): Sale | null {
  const { p } = x;
  const siente = con(`${ME_SIENTO} (?:[\\p{L}]+ ){0,3}?(?:${UNA_EMOCION})`).test(p) || dice(p, QUE_DIA);
  if (!siente || /^(?:.* )?(?:estoy|ando) (?:sol[oa] )?(?:en|donde)(?! paz| calma)/.test(p)) return null;
  const no = /(?<![a-z])no (?:estoy|me siento|ando|amaneci|dormi|me fue|tengo|me dio|me da)/.test(p);
  const van: Clima[] = [];
  for (const m of p.matchAll(con(UNA_EMOCION, 'gu'))) van.push(EMOCIONES.find(([, y]) => con(`^(?:${y})$`).test(m[0]) || new RegExp(`^(?:${y})$`, 'u').test(m[0]))![0]);
  const deDia: [string, Clima][] = [['(?:dormi|descanse) (?:super |muy |re )?mal|mala noche|no dormi nada|casi no dormi|dormi (?:muy )?poquit?[oa]|no tengo (?:ganas de nada|fuerzas|energia)', 'neblina'], ['(?:dormi|descanse) (?:super |muy |re )?bien', 'despejado'], ['mal dia|dia\\p{L}* (?:tan |muy )?(?:dur|dificil|mal|horrible|fe)\\p{L}*|' + ME_DIO + ' tristeza', 'lluvia'], [`${ME_DIO} (?:rabia|estres)`, 'tormenta'], [`${ME_DIO} (?:miedo|susto|ansiedad|nervios)`, 'ventarron'], [ME_DIO + ' (?:pereza|cansancio|sueno)|dia\\p{L}* (?:tan |muy )?(?:pesad|larg)\\p{L}*', 'neblina'], ['buen dia|' + ME_DIO + ' (?:felicidad|alegria|dicha)|dia\\p{L}* (?:tan |muy )?(?:buen|bonit|lind|chever)\\p{L}*', 'sol'], ['que susto', 'ventarron'], ['ahi vamos|ahi voy', 'nublado']];
  const suyo = deDia.find(([y]) => dice(p, y))?.[1];
  if (suyo) van.unshift(suyo);
  if (!van.length) return null;
  // «No estoy bien» es estar mal, y «no estoy cansado» no dice cómo está.
  if (no) return van.some((y) => y === 'despejado' || y === 'sol') ? cielo('lluvia') : null;
  // «Cansado, pero feliz»: pesa más lo último.
  if (van.length > 1 && /(?<![a-z])(?:pero|aunque)(?![a-z])/.test(p)) {
    const [a, b] = [PUNTO[van[0]], PUNTO[van.at(-1)!]];
    const punto = { viento: a.viento * 0.3 + b.viento * 0.7, altura: a.altura * 0.3 + b.altura * 0.7 };
    return cielo(climaDelPunto(punto), punto);
  }
  return cielo(van[0]);
  function cielo(clima: Clima, punto = PUNTO[clima]): Sale {
    return { a: 'animo', fecha, dato: { que: 'cielo', clima, punto, trae: TRAE.filter(([, y]) => dice(p, y)).map(([y]) => y), texto: mayusculaDe(limpiar(x.t).replace(/ (?:porque|ya que|que|por|con|cuando|y|pero)$/i, '')) } };
  }
}
