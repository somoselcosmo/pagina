import { useState } from 'react';
import Icono from '../../src/piezas/Icono';
import Segmento from '../../src/piezas/Segmento';
import Corazon, { Figura, PUNTA, type Cara } from './Corazon';
import Cuerpo, { type Sitio } from './Cuerpo';
import { COMO, elDia, FUERZA, horas, HOY, QUE, sumarDias, type Como, type Dolor, type Fuerza, type Mov, type Que } from './datos';
import { HACE, Luna } from './dibujos';
import { Caras, Hoja, useSubir } from './piezas';
import { latido } from './Tira';

export type Pestana = 'movi' | 'dormi' | 'duele';
export type Anotado =
  | { que: 'movi'; mov: Omit<Mov, 'id'> }
  | { que: 'descanse'; fecha: string }
  | { que: 'dormi'; fecha: string; horas: number }
  | { que: 'duele'; dolor: Omit<Dolor, 'id'> };

const COMOS = [
  { id: 'suave', dice: COMO.suave, dibujo: <Corazon cara="bien" piernas={false} /> },
  { id: 'ganas', dice: COMO.ganas, dibujo: <Corazon cara="ganas" piernas={false} /> },
  { id: 'aire', dice: COMO.aire, dibujo: <Corazon cara="aire" piernas={false} /> },
] as const;
const DE_COMO: Record<Como, Cara> = { suave: 'bien', ganas: 'ganas', aire: 'aire' };
const FUERZAS = [
  { id: 'poco', dice: FUERZA.poco, dibujo: <Corazon cara="bien" piernas={false} curita /> },
  { id: 'molesta', dice: FUERZA.molesta, dibujo: <Corazon cara="duele" piernas={false} curita /> },
  { id: 'duele', dice: FUERZA.duele, dibujo: <Corazon cara="aire" piernas={false} curita /> },
] as const;
const SIN_SITIO = ['Gripa', 'Fiebre', 'Tos', 'Mareo', 'Cansancio'];

// ---------- Estirar el pico ----------

/** En esta tira un cuadrito mide 12 y son diez minutos, como en la semana. */
const [ANCHO, PISO, POR_MIN] = [360, 216, 1.2];
function Estira({ min, alCambiar, cara, descansa }: { min: number; alCambiar: (m: number) => void; cara: Cara; descansa: boolean }) {
  // Si es muy largo se aleja, para que quepa.
  const k = Math.min(1, 110 / min);
  const h = descansa ? 0 : min * POR_MIN * k;
  const { mas, menos, dedo } = useSubir(min, alCambiar, { paso: 5, mide: 6 * k, min: 5, max: 240 });
  return (
    <div className="s-estira" {...(descansa ? {} : dedo)} data-quieto={descansa || undefined}>
      <svg viewBox={`0 0 ${ANCHO} 240`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g className="s-trazo">
          <path d={`M-200 ${PISO}H${ANCHO / 2 - 49}M${ANCHO / 2 + 49} ${PISO}H${ANCHO + 200}`} />
          <path d={latido(ANCHO / 2 - 50, h, PISO)} />
        </g>
        <g className="s-camina" data-va={descansa ? 'parado' : 'sentado'} transform={descansa ? `translate(${ANCHO / 2} ${PISO}) scale(.3) translate(-150 -312)` : `translate(${ANCHO / 2} ${PISO - h}) scale(.3) translate(-150 ${-PUNTA})`}>
          <Figura cara={descansa ? 'dormido' : cara} />
        </g>
      </svg>
      <p className="s-cuanto" aria-live="polite">{descansa ? <span>Hoy no toca.<br />También cuenta.</span> : <><b>{min}</b> <span>minutos</span></>}</p>
      {!descansa && (
        <>
          <button type="button" className="boton-icono" onClick={menos} aria-label="Cinco minutos menos"><Icono nombre="menos" grosor={2.6} /></button>
          <button type="button" className="boton-icono" onClick={mas} aria-label="Cinco minutos más"><Icono nombre="mas" grosor={2.6} /></button>
        </>
      )}
    </div>
  );
}

// ---------- La hoja ----------

interface Props {
  empieza?: Pestana;
  fecha?: string;
  dormidas?: number;
  sitio?: Sitio;
  alCerrar: () => void;
  alGuardar: (a: Anotado) => void;
}

export default function Anotar({ empieza = 'movi', fecha: suya = HOY, dormidas, sitio: puesto, alCerrar, alGuardar }: Props) {
  const [en, setEn] = useState<Pestana>(empieza);
  const [fecha, setFecha] = useState(suya);
  const [que, setQue] = useState<Que | 'descanso'>('caminar');
  const [min, setMin] = useState(45);
  const [como, setComo] = useState<Como>('ganas');
  const [h, setH] = useState(dormidas ?? 7);
  const [sitio, setSitio] = useState<Sitio | undefined>(puesto);
  const [otro, setOtro] = useState<string>();
  const [fuerza, setFuerza] = useState<Fuerza>('molesta');
  const luna = useSubir(h, setH, { paso: 0.5, mide: 13, min: 1, max: 12 });
  const ayer = sumarDias(HOY, -1);
  const siente = sitio?.que ?? otro;

  const guardar = () => {
    if (en === 'dormi') return alGuardar({ que: 'dormi', fecha, horas: h });
    if (en === 'duele') return siente && alGuardar({ que: 'duele', dolor: { sitio, que: siente, fuerza, desde: fecha } });
    alGuardar(que === 'descanso' ? { que: 'descanse', fecha } : { que: 'movi', mov: { fecha, que, min, como } });
  };
  const dice = en === 'dormi' ? `Anotar ${horas(h)}` : en === 'duele' ? 'Anotar' : que === 'descanso' ? 'Anotar el descanso' : `Anotar ${min} minutos`;

  return (
    <Hoja
      clase="s-anotar"
      titulo={en === 'dormi' ? '¿Cuánto dormiste?' : en === 'duele' ? '¿Dónde te duele?' : '¿Cómo te moviste?'}
      alCerrar={alCerrar}
      pie={<button type="button" className="boton" disabled={en === 'duele' && !siente} onClick={guardar}>{dice}</button>}
    >
      <Segmento etiqueta="Qué vas a anotar" valor={en} alCambiar={setEn} opciones={[{ valor: 'movi', texto: 'Me moví' }, { valor: 'dormi', texto: 'Dormí' }, { valor: 'duele', texto: 'Me duele' }]} />
      <div className="s-parte" key={en}>
        {en === 'movi' && (
          <>
            <div className="filtros s-quehaceres">
              {([...Object.keys(QUE), 'descanso'] as (Que | 'descanso')[]).map((q) => (
                <button type="button" key={q} aria-pressed={q === que} onClick={() => setQue(q)}>
                  <Icono tamano={26} grosor={2}>{HACE[q]}</Icono>
                  <span>{q === 'descanso' ? 'Descansé' : QUE[q]}</span>
                </button>
              ))}
            </div>
            <Estira min={min} alCambiar={setMin} cara={DE_COMO[como]} descansa={que === 'descanso'} />
            {que !== 'descanso' && (
              <>
                <h3>¿Cómo quedaste?</h3>
                <Caras titulo="Cómo quedaste" opciones={COMOS} valor={como} alCambiar={setComo} />
              </>
            )}
          </>
        )}
        {en === 'dormi' && (
          <div className="s-noche" {...luna.dedo}>
            <button type="button" className="boton-icono" onClick={luna.menos} aria-label="Media hora menos"><Icono nombre="menos" grosor={2.6} /></button>
            <Luna horas={h} cara />
            <button type="button" className="boton-icono" onClick={luna.mas} aria-label="Media hora más"><Icono nombre="mas" grosor={2.6} /></button>
            <p aria-live="polite"><b>{horas(h)}</b><span>{h >= 8 ? 'Luna llena' : 'Con 8 horas se llena'}</span></p>
          </div>
        )}
        {en === 'duele' && (
          <>
            <Cuerpo sitio={sitio} alPoner={(s) => { setSitio(s); setOtro(undefined); }} />
            <div className="filtros">
              {SIN_SITIO.map((s) => <button type="button" className="opcion" key={s} aria-pressed={otro === s} onClick={() => { setOtro(s); setSitio(undefined); }}>{s}</button>)}
            </div>
            {siente && (
              <div className="aparece">
                <h3>{siente}</h3>
                <Caras titulo="Qué tanto" opciones={FUERZAS} valor={fuerza} alCambiar={setFuerza} />
                {fuerza === 'duele' && siente === 'El pecho' && <p className="s-ojo"><Icono nombre="alerta" tamano={20} />Si es un dolor fuerte en el pecho o te cuesta respirar, no esperes: llama al 123.</p>}
              </div>
            )}
          </>
        )}
      </div>
      <div className="s-cuando">
        <span className="suave">{en === 'dormi' ? 'La noche que terminó' : 'Fue'}</span>
        {[...new Set([HOY, ayer, fecha])].map((f) => <button type="button" className="opcion" key={f} aria-pressed={f === fecha} onClick={() => setFecha(f)}>{elDia(f).replace(/^./, (l) => l.toUpperCase())}</button>)}
      </div>
    </Hoja>
  );
}
