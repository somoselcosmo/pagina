/* Tu cuerpo: las zonas que escogí, cada una con su metro, y cuánto ha crecido. */
import { useRef } from 'react';
import { cifra } from '../../src/modulos/salud/cuentas';
import { useAncho } from '../../src/modulos/salud/Dibujo';
import { Grande } from '../../src/modulos/salud/piezas';
import Segmento from '../../src/piezas/Segmento';
import { useSueno } from './contexto';
import { Partes } from './LaNoche';
import { banda, crecio, cuenta, FIGURA, KILOS, seNota, ZONA, type Quiere } from './zonas';

export const signo = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${cifra(Math.abs(n))}`;
const CADA = 58;
const QUIERE: Record<Quiere, string> = { subir: 'subir de peso', mantener: 'mantener tu peso', bajar: 'bajar de peso' };
export default function Cuerpo() {
  const { medidas, zonas, quiere, probar, mostrar } = useSueno();
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const { pregunta, dice, ojo } = cuenta(quiere, medidas, zonas);
  const kg = KILOS[quiere];
  const alto = Math.max(330, zonas.length * CADA);
  const [H, x, piso] = [Math.min(alto - 24, w * 1.02), Math.min(w * 0.13, 60), (alto + Math.min(alto - 24, w * 1.02)) / 2];
  const sale = w * 0.48;
  const primero = (alto - zonas.length * CADA) / 2;
  return (
    <>
      <h2 className="sa-pregunta">{pregunta}</h2>
      <Grande en={dice} abre key={dice.join()} />
      <p className="sa-bajo">En tres meses. Tu meta en Alimentación es {QUIERE[quiere]}, y {Math.abs(kg) < 1 ? 'sigues casi igual' : `${kg > 0 ? 'subiste' : 'bajaste'} ${cifra(Math.abs(kg))}\u00a0kg`}. <button type="button" className="enlace" onClick={() => mostrar({ que: 'zonas' })}>Escoger zonas</button></p>
      <div ref={caja} className="so-cuerpo" style={{ height: alto }}>
        {w > 0 && (
          <svg width={w} height={alto} aria-hidden="true">
            <g className="sa-cuerpo"><Partes ps={FIGURA.lejos} alto={H} x={x} piso={piso} lejos /><Partes ps={[FIGURA.cuerpo, FIGURA.brazo]} alto={H} x={x} piso={piso} /></g>
            {zonas.map((z, i) => {
              const [a, b] = banda(z).map((p) => ({ x: x + p.x * H, y: piso + p.y * H }));
              const y = primero + (i + 0.5) * CADA;
              return (
                <g key={z} style={{ animationDelay: `${200 + i * 90}ms` }} className="so-metro">
                  <path className="guia" d={`M${b.x + 3} ${b.y}L${sale - 26} ${y}H${sale - 6}`} />
                  <path className="cinta" pathLength="1" d={`M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 4} ${b.x} ${b.y}`} />
                </g>
              );
            })}
          </svg>
        )}
        <ul style={{ top: primero }}>
          {zonas.map((z) => {
            const [l, d] = [medidas[z], crecio(medidas[z])];
            return (
              <li key={z} style={{ height: CADA }}>
                <button type="button" onClick={() => mostrar({ que: 'zona', z })} aria-label={l ? `${ZONA[z].titulo}: ${cifra(l.at(-1)!)} centímetros. ${seNota(z, l) ? `${d > 0 ? 'Creció' : 'Bajó'} ${cifra(Math.abs(d))}` : 'Casi igual'}` : `Medir ${ZONA[z].titulo}`}>
                  <span><strong>{ZONA[z].titulo}</strong>{l ? `${cifra(l.at(-1)!)} cm` : 'Sin medir'}</span>
                  <b className={seNota(z, l) ? '' : 'casi'}>{!l ? 'Medir' : seNota(z, l) ? signo(d) : 'Casi igual'}</b>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="sa-dato">{ojo}</p>
      <p className="so-pie">El metro no distingue músculo de grasa: es una pista, no una prueba.</p>
      <div className="so-prueba">
        <p>Solo en el boceto: mira cómo cambia</p>
        <Segmento etiqueta="Meta de peso" valor={quiere} alCambiar={probar} opciones={[{ valor: 'subir', texto: 'Subir' }, { valor: 'mantener', texto: 'Mantener' }, { valor: 'bajar', texto: 'Bajar' }]} />
      </div>
    </>
  );
}
