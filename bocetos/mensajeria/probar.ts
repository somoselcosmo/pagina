/* Mira cada frase de frases.mjs y dice cuáles no quedaron donde iban. Se corre con probar.mjs. */
import * as F from './frases.mjs';
import { modulo, type IdModulo } from '../../src/modulos/catalogo';
import { losDatos } from './datos';
import { comoQueda, entregar } from './entregar';
import { EJEMPLOS, ejemplosDe } from './ejemplos';
import { claveDe, faltaDe, juntar, repartir as repartirlo, type Contexto, type Encargo, type Ensenado } from './repartir';
const hoy = '2026-12-27';
const d: any = losDatos(hoy);
d.habitos.huecos.push({ id: 'hu-fumar', nombre: 'Fumar', desde: '2026-12-01', caidas: [], tapa: null, lugar: 2, dejado: '' });
export const c = { hoy, ahora: '19:30', aprendido: new Map(), modulos: Object.keys(d), ...d } as Contexto;
const corto = (e: Encargo) => {
  const x = e.dato as any;
  const antes = e.fecha !== hoy && !['nota', 'cita'].includes(x.que) ? ` @${e.fecha.slice(5)}` : '';
  const de: Record<string, () => string> = {
    gasto: () => `gasto ${x.monto}`, ingreso: () => `ingreso ${x.monto}`, deuda: () => `deuda ${x.tipo} ${x.monto}`, abono: () => `abono ${x.monto}`, ahorro: () => `ahorro ${x.monto}`, retiro: () => `retiro ${x.monto}`,
    agua: () => `agua ${x.vasos}`, comida: () => `comida${x.platos.length ? '' : ' ?'}`, peso: () => `peso ${x.kg}`, mover: () => `mover ${x.cual} ${x.min}`, senti: () => 'senti', medida: () => `medida ${x.cual} ${x.valor}`,
    cita: () => `fecha ${e.fecha}${x.hora ? ` ${x.hora}` : ''}`, remedio: () => 'remedio', cielo: () => `animo ${x.clima}`, diario: () => 'diario', hecho: () => (e.a === 'casa' ? 'casa' : `hecho ${e.a}`), cai: () => 'cai',
    falta: () => `mercado ${x.cosas.length}`, llevo: () => `llevo ${x.ids.length}`, nota: () => `fecha ${e.fecha}${x.hora ? ` ${x.hora}` : ''}`, libro: () => `libro ${x.paso}`,
  };
  return de[x.que]() + antes + (e.sinAgregar ? ' *' : '');
};
const repartir = (f: string, con: Contexto) => {
  const r = repartirlo(f, con);
  return { ...r, sueltos: juntar(f.normalize('NFC'), r) };
};
/** La misma persona, sin algunos módulos o con cosas que ya enseñó. */
const con = ({ sin = [], sabe = [] }: { sin?: string[]; sabe?: Ensenado[] }): Contexto => {
  return { ...c, ...Object.fromEntries(sin.map((k) => [k, modulo(k as IdModulo).cajon.valor()])), modulos: c.modulos.filter((a) => !sin.includes(a)), aprendido: new Map(sabe.map((x) => [claveDe(x.dicho), x])) };
};
const ver = (e: Encargo) => { const { que: _q, punto: _p, ...x } = e.dato as any; return `${corto(e)} ${JSON.stringify(x).slice(0, 170)}${faltaDe(e.dato) ? ` FALTA ${faltaDe(e.dato)!.dice}` : ''}${e.supuse ? ` (${e.supuse})` : ''}`; };
const [, , ...args] = process.argv;
if (args[0] === 'tarda') {
  for (const f of args.slice(1)) {
    const v: number[] = [];
    for (let k = 0; k < 60; k++) { const t0 = performance.now(); repartir(`${f} ${k}`, c); v.push(performance.now() - t0); }
    console.log(`${f.length} letras: la primera ${v[0].toFixed(1)} ms, después ${v.slice(10).toSorted((a, b) => a - b)[25].toFixed(1)} ms`);
  }
} else if (args[0] === 'queda') {
  for (const f of args.slice(1)) {
    const r = repartir(f, c);
    for (const e of r.encargos) { const q = comoQueda(e, c); const s = entregar(e, c); console.log(`${e.a.padEnd(12)} ${q.titulo}  |  ${q.detalle}  |  ${q.corto}${faltaDe(e.dato) ? `  FALTA: ${faltaDe(e.dato)!.dice}` : ''}${e.supuse ? `  (${e.supuse})` : ''}  → ${Object.keys(s)}`); }
    for (const s of r.sueltos) console.log(`SUELTO       «${s.texto}»`);
  }
} else if (args[0] === 'di') {
  for (const f of args.slice(1)) {
    const r = repartir(f, c);
    console.log(`«${f}»`);
    for (const e of r.encargos) console.log(`   ${ver(e)}  ← «${f.slice(e.i, e.f)}»`);
    for (const s of r.sueltos) console.log(`   SUELTO «${s.texto}»`);
  }
} else if (args[0] === 'ejemplos') {
  for (const a of c.modulos) {
    const sirven = ejemplosDe(a, c);
    const no = EJEMPLOS[a].slice(0, 3).filter((t) => !sirven.includes(t));
    console.log(`${a}: ${sirven.length} de 3${no.length ? `. No sirven con estos datos: ${no.map((t) => `«${t}» ${repartir(t, c).encargos.map(ver).join(' / ')}`).join('; ')}` : ''}`);
  }
} else {
  for (const cual of args) {
    let bien = 0;
    const l = (F as any)[cual] as [string, string[], Parameters<typeof con>[0]?][];
    for (const [frase, debe, otra] of l) {
      let da: string[]; let r: any;
      try { r = repartir(frase, otra ? con(otra) : c); da = [...r.encargos.map(corto), ...r.sueltos.map(() => 'suelto')]; } catch (e: any) { da = [`ERROR ${e.stack.split('\n').slice(0, 3).join(' ')}`]; }
      const si = JSON.stringify(da.toSorted()) === JSON.stringify(debe.toSorted());
      bien += +si;
      if (!si) console.log(`  MAL  «${frase}»\n       debe ${debe.join(' + ')}\n       da   ${r ? [...r.encargos.map(ver), ...r.sueltos.map((s: any) => `SUELTO «${s.texto}»`)].join('\n            ') : da.join(' + ')}`);
    }
    console.log(`${cual}: ${bien} de ${l.length}`);
  }
}
// La app deja canales abiertos entre pestañas: sin esto, Node no termina.
process.exit(0);
