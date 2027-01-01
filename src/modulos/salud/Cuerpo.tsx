/* Tu cuerpo: las zonas que se siguen, cada una con su metro, y cuánto ha cambiado. */
import { useRef } from 'react';
import { fechaCorta } from '../../base/fechas';
import { useCartelera } from '../cartelera';
import { conQuiere } from './cambios';
import { useSalud } from './contexto';
import { cifra, cuantoHace, enUnMes } from './cuentas';
import { useAncho } from './Dibujo';
import { Grande } from './piezas';
import { Partes } from './sueno/Acostado';
import type { Quiere, Zona } from './tipos';
import { banda, comoVan, cuenta, desdeCuando, FIGURA, lasZonas, ZONA, type Van } from './zonas';

/** Lo que ocupa cada zona. */
const CADA = 58;
export const QUIERE: Record<Quiere, string> = { subir: 'subir de peso', mantener: 'mantener tu peso', bajar: 'bajar de peso' };
const signo = (n: number) => `${n > 0 ? '+' : '−'}${cifra(Math.abs(n))}`;

/** Lo que quiere con su peso: lo dice otro módulo o, si ninguno lo sabe, lo que contestó aquí. */
export function useQuiere(): { quiere: Quiere | ''; deOtro: boolean } {
  const { datos } = useSalud();
  const suya = useCartelera('metaDePeso')?.[0]?.quiere;
  return { quiere: suya ?? datos.quiere, deOtro: !!suya };
}

/** Cuánto cambió el peso desde ese día, si se anotó por esos días y ahora. */
function useKilos(desde: string): number | undefined {
  const pesos = useCartelera('peso');
  if (!desde || !pesos?.length) return undefined;
  const lejos = (f: string) => Math.abs(new Date(f).getTime() - new Date(desde).getTime()) / 86_400_000;
  const orden = pesos.toSorted((a, b) => (a.fecha < b.fecha ? -1 : 1));
  const [era, ahora] = [orden.reduce((a, b) => (lejos(b.fecha) < lejos(a.fecha) ? b : a)), orden.at(-1)!];
  return lejos(era.fecha) <= 15 && lejos(ahora.fecha) >= 20 ? Math.round((ahora.kg - era.kg) * 10) / 10 : undefined;
}

export default function Cuerpo() {
  const { datos, hoy, abrir, cambiar } = useSalud();
  const { quiere, deOtro } = useQuiere();
  const van = comoVan(datos.cuerpo);
  const zonas = lasZonas(datos.zonas, quiere, datos.cuerpo);
  const { pregunta, dice, ojo } = cuenta(quiere || 'mantener', van, zonas);
  const desde = desdeCuando(van, zonas);
  const kg = useKilos(desde);
  const ultima = datos.cuerpo.at(-1)?.fecha;
  const escoger = (
    <button type="button" className="enlace" onClick={() => abrir({ que: 'zonas' })}>
      Escoger zonas
    </button>
  );
  if (!quiere)
    return (
      <>
        <h2 className="sa-pregunta">Antes de medir</h2>
        <Grande en={['¿Qué quieres', 'con tu peso?']} abre />
        <p className="sa-bajo">Así te digo en qué fijarte. Lo puedes cambiar después.</p>
        <div className="so-quiere">
          {(['subir', 'mantener', 'bajar'] as const).map((q) => (
            <button type="button" key={q} className="boton boton-suave" onClick={() => cambiar((d) => conQuiere(d, q))}>
              {{ subir: 'Subir', mantener: 'Mantenerlo', bajar: 'Bajar' }[q]}
            </button>
          ))}
        </div>
      </>
    );
  const peso = kg === undefined ? '' : `, y ${Math.abs(kg) < 1 ? 'sigues casi igual' : `${kg > 0 ? 'subiste' : 'bajaste'} ${cifra(Math.abs(kg))}\u00a0kg`}`;
  return (
    <>
      <h2 className="sa-pregunta">{pregunta}</h2>
      <Grande en={dice} abre key={dice.join()} />
      <p className="sa-bajo">
        {desde && `En ${cuantoHace(desde, ultima!)}. `}
        Tu meta {deOtro && 'en Alimentación '}es {QUIERE[quiere]}
        {peso}.{' '}
        {!deOtro && (
          <button type="button" className="enlace" onClick={() => cambiar((d) => conQuiere(d, ''))}>
            Cambiarla
          </button>
        )}
        {!deOtro && <br />}
        {escoger}
      </p>
      <Figura van={van} zonas={zonas} alTocar={(zona) => abrir({ que: 'zona', zona })} />
      <p className="sa-dato">{ojo}</p>
      <p className="so-pie">
        El metro no distingue músculo de grasa: es una pista, no una prueba. Con una vez al mes basta
        {ultima && enUnMes(ultima) > hoy ? `: la próxima, el ${fechaCorta(enUnMes(ultima), hoy)}` : ''}.
      </p>
    </>
  );
}

function Figura({ van, zonas, alTocar }: { van: Van; zonas: readonly Zona[]; alTocar: (z: Zona) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const alto = Math.max(330, zonas.length * CADA);
  const [x, sale] = [Math.min(w * 0.13, 60), w * 0.48];
  // La mano llega a poco más de un tercio de la estatura: que no toque las letras.
  const H = Math.min(alto - 24, (sale - 10 - x) / 0.35);
  const piso = (alto + H) / 2;
  const primero = (alto - zonas.length * CADA) / 2;
  return (
    <div ref={caja} className="so-cuerpo" style={{ height: alto }}>
      {w > 0 && (
        <svg width={w} height={alto} aria-hidden="true">
          <g className="sa-cuerpo">
            <Partes ps={FIGURA.lejos} alto={H} x={x} piso={piso} lejos />
            <Partes ps={[FIGURA.cuerpo, FIGURA.brazo]} alto={H} x={x} piso={piso} />
          </g>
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
          const v = van[z];
          const [mide, titulo] = [v && cifra(v.ahora.cm), ZONA[z].titulo];
          const [queda, lee] = !v
            ? ['Medir', '']
            : !v.antes
              ? ['', '']
              : v.seNota
                ? [signo(v.cambio), `${v.cambio > 0 ? 'Creció' : 'Bajó'} ${cifra(Math.abs(v.cambio))}`]
                : ['Casi igual', 'Casi igual'];
          return (
            <li key={z} style={{ height: CADA }}>
              <button type="button" onClick={() => alTocar(z)} aria-label={v ? `${titulo}: ${mide} centímetros. ${lee}` : `Medir ${titulo}`}>
                <span>
                  <strong>{titulo}</strong>
                  {v ? `${mide} cm` : 'Sin medir'}
                </span>
                <b className={v?.seNota ? '' : 'casi'}>{queda}</b>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
