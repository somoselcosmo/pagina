import { useEffect, type ReactNode } from 'react';
import { useCajon } from '../base/cajon';
import { diasDelMes, mayuscula, mesCorto, mesDe, mesesEntre, sumarMeses } from '../base/fechas';
import { useGuardar } from '../piezas/avisos';
import { cargarCosecha, desde, type PorAbrir } from './cargar';
import { capasDe, diasAnotados, mesesConFrasco, mesSolo, nombreDe, type Fuente } from './cuentas';
import { ALTO, Frasco, Matera, Puesto } from './Frasco';
import { cosecha, frascoDe, miraElCielo, ponerCielo, semillaPara, type DatosCosecha } from './guardado';
import { avanceDe, CLASE } from './semillas';
import { useFuente } from './useFuente';

const POR_FILA = 3;
const conAno = (mes: string) => `${mesSolo(mes)} de ${mes.slice(0, 4)}`;

/** Los meses de cada tabla, la más nueva arriba. Una tabla sin nada no se pone. */
export function filasDe(f: Fuente, d: DatosCosecha, abiertos: readonly string[]): string[][] {
  const hoy = mesDe(f.hoy);
  const primero = abiertos[0] && abiertos[0] < hoy ? abiertos[0] : hoy;
  const filas = Array.from({ length: Math.floor(mesesEntre(primero, hoy) / POR_FILA) + 1 }, (_, i) => Array.from({ length: POR_FILA }, (_, k) => sumarMeses(primero, i * POR_FILA + k)));
  return filas.filter((l) => l.some((m) => abiertos.includes(m) || m === hoy || !!semillaPara(d, m))).toReversed();
}

/** Mis cosechas, en Mi panal: un frasco por mes. */
export default function Repisa({ alAbrir }: { alAbrir: (que: PorAbrir) => void }) {
  const [f, d, guardar] = [useFuente(), useCajon(cosecha), useGuardar()];
  const abiertos = mesesConFrasco(f, d);
  const hoy = mesDe(f.hoy);
  useEffect(() => {
    const t = setTimeout(cargarCosecha, 600);
    return () => clearTimeout(t);
  }, []);

  const sitio = (mes: string) => {
    const x = frascoDe(d, mes);
    const suyo = mayuscula(mesCorto(mes));
    const ano = mes.slice(0, 4) === hoy.slice(0, 4) ? '' : mes.slice(0, 4);
    if (abiertos.includes(mes)) {
      const listo = !!x?.guardado;
      return (
        <button type="button" aria-label={listo ? `Ver ${conAno(mes)}: ${nombreDe(x)}` : `Abrir la cosecha de ${conAno(mes)}`} onClick={(e) => alAbrir({ mes, ...desde(e.currentTarget) })}>
          <Dibujo clase={listo ? '' : 'por-abrir'}>
            <Frasco capas={listo && x.foto ? x.foto.capas : capasDe(f, mes)} tapa={suyo} papel={(listo && x.frase) || undefined} />
          </Dibujo>
          <span className={listo ? undefined : 'cs-por-abrir'}>
            {listo ? nombreDe(x) : 'Ábrelo'}
            {ano && <small>{ano}</small>}
          </span>
        </button>
      );
    }
    const s = semillaPara(d, mes);
    if (s && mes >= hoy) {
      const { lleva, va } = avanceDe(s, f, mes);
      return (
        <div>
          <Dibujo>
            <g transform={`translate(-14 ${ALTO - 6}) scale(2.72)`}>
              <Matera con={va === 'flor' ? 'flor' : lleva ? 'planta' : 'brote'} />
            </g>
          </Dibujo>
          <span>
            {mayuscula(mesSolo(mes))}: {s.id ? CLASE[s.id].texto.toLocaleLowerCase('es') : s.texto}
            {s.id && <small>{lleva >= s.meta ? '¡Ya floreció!' : `Van ${lleva} de ${s.meta} ${CLASE[s.id].unidad[1]}`}</small>}
          </span>
        </div>
      );
    }
    return (
      <div>
        <Dibujo>
          <Puesto mes={suyo} lleno={mes === hoy ? diasAnotados(f, mes) / diasDelMes(mes) : 0} />
        </Dibujo>
        <span>{mes === hoy && <small>Este mes</small>}</span>
      </div>
    );
  };

  return (
    <section className="mis-cosechas" aria-labelledby="mis-cosechas">
      <h2 id="mis-cosechas">Mis cosechas</h2>
      {!abiertos.length && <p>Al terminar cada mes, un frasco cuenta qué lo hizo distinto. El primero sale en {mesSolo(sumarMeses(hoy, 1))}.</p>}
      {filasDe(f, d, abiertos).map((l) => (
        <ul className="repisa" key={l[0]}>
          {l.map((mes) => (
            <li key={mes}>{sitio(mes)}</li>
          ))}
        </ul>
      ))}
      {f.modulos.includes('animo') && (
        <label className="interruptor">
          <span>
            Mirar también mi cielo
            <small>Para las corazonadas. Solo si estuvo claro o gris: el diario no se lee.</small>
          </span>
          <input type="checkbox" role="switch" checked={miraElCielo(d)} onChange={({ target: { checked: si } }) => void guardar(() => cosecha.cambiar((x) => ponerCielo(x, si)))} />
        </label>
      )}
    </section>
  );
}

const Dibujo = ({ clase = '', children }: { clase?: string; children: ReactNode }) => (
  <svg className={clase} viewBox={`0 0 300 ${ALTO}`} aria-hidden="true" focusable="false">
    {children}
  </svg>
);
