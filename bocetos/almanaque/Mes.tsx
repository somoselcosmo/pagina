/* El mes completo: los días que ya se arrancaron, los que faltan y los puentes. */
import { DIAS, diaSemana, enRojo, festivo, mas, puente } from './dias';
import type { Cosa } from './HojaDia';

/** Un círculo a lápiz, como el que se le hace a un día en el almanaque de la cocina. */
const Circulo = () => (
  <svg className="m-circulo" viewBox="0 0 44 40" aria-hidden="true">
    <path pathLength="1" d="M30 5C18 1 5 7 4 20C3 32 15 38 25 36C37 34 42 24 39 15C36 6 24 3 15 6" />
  </svg>
);
const PuenteDibujo = ({ dias }: { dias: number }) => (
  <svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1 14C28 1 72 1 99 14" />
    <path d={Array.from({ length: dias * 3 - 1 }, (_, i) => { const t = (i + 1) / (dias * 3); return `M${(t * 100).toFixed(1)} 14V${(14 - 39 * t * (1 - t)).toFixed(1)}`; }).join('')} />
    <path d="M1 14H99" />
  </svg>
);

export default function Mes({ mes, hoy, cosas, alIr }: { mes: string; hoy: string; cosas: readonly Cosa[]; alIr: (fecha: string) => void }) {
  const uno = `${mes}-01`, lunes = mas(uno, -diaSemana(uno));
  const semanas = [0, 1, 2, 3, 4, 5].map((s) => Array.from({ length: 7 }, (_, d) => mas(lunes, s * 7 + d))).filter((s) => s.some((f) => f.startsWith(mes)));
  return (
    <div className="m-mes">
      <div className="m-dias" aria-hidden="true">
        {DIAS.map((d, i) => <span key={d} data-rojo={i === 6 || undefined}>{d[0].toUpperCase()}</span>)}
      </div>
      <div className="m-cuadros">
        {semanas.flatMap((s, fila) => [
          ...s.map((f, col) => {
            const hay = cosas.filter((c) => c.fecha === f), mia = hay.some((c) => c.de === 'yo');
            return (
              <button type="button" key={f} className="m-dia" style={{ gridColumn: col + 1, gridRow: fila + 1 }} data-paso={f < hoy || undefined} data-otro={!f.startsWith(mes) || undefined} data-rojo={enRojo(f) || undefined} data-mia={mia || undefined} onClick={() => alIr(f)} aria-label={`${DIAS[col]} ${+f.slice(8)}${festivo(f) ? `, ${festivo(f)}` : ''}${hay.length ? `, ${hay.length === 1 ? 'una cosa' : `${hay.length} cosas`}` : ''}`} aria-current={f === hoy ? 'date' : undefined}>
                <b>{+f.slice(8)}</b>
                {f === hoy && <Circulo />}
                <i>{[...new Set(hay.map((c) => c.de))].filter((de) => de !== 'yo').slice(0, 3).map((de) => <u key={de} data-de={de} />)}</i>
              </button>
            );
          }),
          ...s.flatMap((f, col) => {
            const p = puente(f);
            if (!p || (p[0] !== f && col)) return [];
            const hasta = Math.min(6, s.indexOf(p[1]) < 0 ? 6 : s.indexOf(p[1]));
            return [<span key={`p${f}`} className="m-puente" data-paso={p[1] < hoy || undefined} style={{ gridColumn: `${col + 1} / ${hasta + 2}`, gridRow: fila + 1 }}><PuenteDibujo dias={hasta - col + 1} /></span>];
          }),
        ])}
      </div>
    </div>
  );
}
