import { mayuscula } from '../../src/base/fechas';
import { cuantos } from '../../src/base/formato';
import Icono from '../../src/piezas/Icono';
import Corazon from './Corazon';
import { COMO, delAl, elDia, minutosDe, movidos, QUE, type Dia, type Mov } from './datos';
import { HACE } from './dibujos';
import { MiniPulso } from './Tira';

interface Props {
  semanas: readonly (readonly Dia[])[];
  movs: readonly Mov[];
  meta: number;
  veces: number;
  curita: boolean;
  alRepetir: (m: Pick<Mov, 'que' | 'min' | 'como'>) => void;
  alMeta: () => void;
  alComida: () => void;
}

/** Lo que más se repite, para anotarlo de un toque. */
const SIEMPRE = [
  { que: 'caminar', min: 35, como: 'suave' },
  { que: 'futbol', min: 60, como: 'aire' },
  { que: 'gimnasio', min: 40, como: 'ganas' },
] as const;

export default function Moverme({ semanas, movs, meta, veces, curita, alRepetir, alMeta, alComida }: Props) {
  const esta = semanas[semanas.length - 1];
  const llevo = minutosDe(esta);
  const suyos = movs.filter((m) => m.fecha >= esta[0].fecha).toSorted((a, b) => b.fecha.localeCompare(a.fecha));
  const dias = semanas.map(movidos);
  return (
    <>
      <section className="s-frente">
        <Corazon parte={llevo / meta} cara={llevo >= meta ? 'feliz' : 'bien'} curita={curita} veces={veces} late />
        <p className="s-llevo"><b>{llevo}</b> de {meta} minutos</p>
        <button type="button" className="enlace" onClick={alMeta}>{llevo >= meta ? '¡Cumpliste tu meta de la semana!' : `Te faltan ${meta - llevo}. Cambiar mi meta`}</button>
      </section>

      <section className="seccion">
        <div className="seccion-cabeza"><h2>Lo de siempre, hoy</h2></div>
        <div className="s-siempre">
          {SIEMPRE.map((s) => (
            <button type="button" key={s.que} onClick={() => alRepetir(s)}>
              <Icono tamano={28} grosor={2}>{HACE[s.que]}</Icono>
              <b>{QUE[s.que]}</b>
              <span>{s.min} min</span>
            </button>
          ))}
        </div>
      </section>

      <section className="seccion">
        <div className="seccion-cabeza"><h2>Esta semana</h2></div>
        <div className="tarjeta">
          <ul className="filas">
            {suyos.map((m) => (
              <li key={m.id} className={m.id.startsWith('n') ? 'fila-nueva' : undefined}>
                <div className="fila">
                  <span className="ficha"><Icono>{HACE[m.que]}</Icono></span>
                  <span className="fila-texto">
                    <span className="fila-titulo">{QUE[m.que]}</span>
                    <span className="fila-nota">{mayuscula(elDia(m.fecha).replace(/^el /, ''))}, {COMO[m.como].toLowerCase()}</span>
                  </span>
                  <span className="fila-monto">{m.min} min</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="seccion">
        <div className="seccion-cabeza"><h2>Tus últimas cuatro semanas</h2></div>
        <ul className="tarjeta s-semanas">
          {semanas.toReversed().map((s, i) => (
            <li key={s[0].fecha}>
              <span>{i ? delAl(s[0].fecha, s[6].fecha) : 'Esta semana'}</span>
              <MiniPulso dias={s} />
              <p><b>{minutosDe(s)} min</b>{cuantos(movidos(s), 'día', 'días')}</p>
            </li>
          ))}
        </ul>
        <button type="button" className="s-vecino modulo-alimentacion" onClick={alComida}>
          <Icono nombre="aguacate" tamano={28} />
          <span><b>Alimentación mira estas semanas</b>Dijiste que harías ejercicio de 3 a 5 días. Van {dias.slice(0, -1).join(', ')} y {dias.at(-1)}.</span>
          <Icono nombre="adelante" tamano={18} grosor={2.6} />
        </button>
      </section>
    </>
  );
}
