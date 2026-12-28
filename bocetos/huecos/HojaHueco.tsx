/* Cómo va algo que se está dejando, y cambiarlo. */
import { useState, type ReactNode } from 'react';
import { diasDelMes, fechaCorta, mayuscula, mesDe, mesEnFrase, MESES, sumarMeses } from '../../src/base/fechas';
import { cuantos, limpiar } from '../../src/base/formato';
import { useGiro } from '../../src/base/movimiento';
import { CampoTexto } from '../../src/piezas/Campo';
import Hoja from '../../src/piezas/Hoja';
import Icono from '../../src/piezas/Icono';
import Pie from '../../src/piezas/Pie';
import Flor from '../../src/modulos/dibujos/Flor';
import { useHabitos } from '../../src/modulos/habitos/contexto';
import { diaDeLaSemana } from '../../src/modulos/habitos/cuentas';
import { LETRAS } from '../../src/modulos/habitos/textos';
import { GrietaLarga } from './Grietas';
import { Aro, IconoDe, IconoHueco } from './Hueco';
import { cayoEl, elMasLargo, enMes, SELLA, sellado, sinCaer, type Hueco } from './huecos';

interface Props {
  h: Hueco;
  alCaer: (fecha: string) => void;
  alCambiar: () => void;
  alDejarlo: () => void;
  alCerrar: () => void;
}

export default function HojaHueco({ h, alCaer, alCambiar, alDejarlo, alCerrar }: Props) {
  const { hoy } = useHabitos();
  const [hoySi, va, dias] = [cayoEl(h, hoy), sellado(h, hoy), sinCaer(h, hoy)];
  const faltan = Math.round((1 - va) * SELLA);
  const listo = va === 1;
  return (
    <Hoja
      titulo={h.nombre}
      clase="modulo-habitos h-hoja-habito hu-hoja"
      alCerrar={alCerrar}
      cabeza={
        <div className="cabeza-detalle">
          <Aro nombre={h.nombre} va={va} abierto={hoySi} />
          <div>
            <h2>{h.nombre}</h2>
            <p className="suave">{h.desde === hoy ? 'Desde hoy' : `Desde el ${fechaCorta(h.desde, hoy)}`}</p>
          </div>
        </div>
      }
      pie={
        <>
          {listo ? (
            <button type="button" className="boton" onClick={alDejarlo}>
              Ya lo dejé
            </button>
          ) : (
            <button type="button" className={`boton${hoySi ? ' hu-ya' : ' hu-boton'}`} aria-pressed={hoySi} onClick={() => alCaer(hoy)}>
              {hoySi ? 'Caí hoy. Tocar para quitarlo' : 'Hoy caí'}
            </button>
          )}
          <div className={listo ? 'h-dos' : undefined}>
            {listo && (
              <button type="button" className="boton boton-suave" onClick={() => alCaer(hoy)}>
                Hoy caí
              </button>
            )}
            <button type="button" className="boton boton-suave" onClick={alCambiar}>
              Cambiar
            </button>
          </div>
        </>
      }
    >
      <div className="h-dos h-rachas">
        <p>
          <b key={dias}>{dias}</b>
          <span>{dias === 1 ? 'día sin caer' : 'días sin caer'}</span>
        </p>
        <p>
          <b>{elMasLargo(h, hoy)}</b>
          <span>lo más largo</span>
        </p>
      </div>
      <div className="hu-sellando">
        <GrietaLarga va={va} />
        <p>
          {listo ? (
            <b>Quedó sellada: {SELLA} días seguidos sin caer.</b>
          ) : (
            <>
              <b>{SELLA - faltan} de los últimos {SELLA} días sin caer.</b> Si caes, pierde ese día, no los demás.
            </>
          )}
        </p>
      </div>
      <Tapa h={h} alEscoger={alCambiar} />
      <ElMes h={h} alCaer={alCaer} />
      <Antes h={h} />
    </Hoja>
  );
}

/** Con qué se tapa: lo que se hace en vez de eso. */
function Tapa({ h, alEscoger }: { h: Hueco; alEscoger: () => void }) {
  const { datos } = useHabitos();
  const suyo = h.tapa && 'habito' in h.tapa ? datos.habitos.find((x) => x.id === (h.tapa as { habito: string }).habito) : null;
  const dice = suyo?.nombre ?? (h.tapa && 'texto' in h.tapa ? h.tapa.texto : '');
  return (
    <button type="button" className="hu-tapa" onClick={alEscoger}>
      {suyo ? <Flor forma={suyo.forma} color={suyo.color} /> : <span className="hu-tapa-icono">{dice ? <IconoDe nombre={dice} /> : <Icono nombre="mas" tamano={24} />}</span>}
      <span className="fila-texto">
        <span className="fila-nota">{dice ? 'Cuando te den ganas' : 'Cuando te den ganas, ¿qué harías?'}</span>
        <span className="fila-titulo">{dice || 'Escoger con qué lo tapas'}</span>
      </span>
      <Icono nombre="adelante" tamano={20} />
    </button>
  );
}

/** Este mes contra el pasado. */
function Antes({ h }: { h: Hueco }) {
  const { hoy } = useHabitos();
  const mes = mesDe(hoy);
  const pasado = sumarMeses(mes, -1);
  const [este, otro] = [enMes(h, mes, hoy), enMes(h, pasado, hoy)];
  if (!este || !otro) return null;
  const nombre = (m: string) => MESES[Number(m.slice(5)) - 1];
  return (
    <p className="h-nota-racha">
      <IconoHueco />
      <span>
        En {nombre(pasado)} caíste {otro.cayo ? cuantos(otro.cayo, 'día', 'días') : 'cero días'}. <b>En {nombre(mes)} {este.cayo === 1 ? 'va' : 'van'} {este.cayo || 'cero'}.</b>
      </span>
    </p>
  );
}

function ElMes({ h, alCaer }: { h: Hueco; alCaer: (fecha: string) => void }) {
  const { hoy } = useHabitos();
  const [mes, setMes] = useState(mesDe(hoy));
  const giro = useGiro(mes);
  const dias = Array.from({ length: diasDelMes(mes) }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`);
  const cayo = dias.filter((f) => cayoEl(h, f)).length;
  return (
    <div>
      <div className="h-mes-cabeza">
        <button type="button" className="boton-icono" onClick={() => setMes(sumarMeses(mes, -1))} disabled={mes <= mesDe(h.desde)} aria-label="Mes anterior">
          <Icono nombre="atras" tamano={20} />
        </button>
        <h3 aria-live="polite">
          {mayuscula(mesEnFrase(mes, hoy))}: {cayo ? `caí ${cuantos(cayo, 'día', 'días')}` : 'sin caer'}
        </h3>
        <button type="button" className="boton-icono" onClick={() => setMes(sumarMeses(mes, 1))} disabled={mes >= mesDe(hoy)} aria-label="Mes siguiente">
          <Icono nombre="adelante" tamano={20} />
        </button>
      </div>
      <div className="h-mes h-mes-letras" aria-hidden="true">
        {LETRAS.map((l, i) => (
          <small key={i}>{l}</small>
        ))}
      </div>
      <div className="h-mes" key={mes} data-giro={giro}>
        {dias.map((f, i) => {
          const columna = i === 0 ? { gridColumnStart: diaDeLaSemana(f) + 1 } : undefined;
          if (f > hoy || f < h.desde) {
            return (
              <span className="h-dia" key={f} style={columna}>
                {i + 1}
              </span>
            );
          }
          const si = cayoEl(h, f);
          return (
            <button type="button" className={`h-dia hu-mes-dia${si ? ' cayo' : ''}${f === hoy ? ' es-hoy' : ''}`} key={f} style={columna} onClick={() => alCaer(f)} aria-pressed={si} aria-label={`${fechaCorta(f, hoy)}: ${si ? 'caí' : 'sin caer'}`}>
              {si && (
                <svg viewBox="-20 -20 40 40" aria-hidden="true">
                  <path d="M0-18C8-8 14-2 14 5a14 14 0 0 1-28 0C-14-2-8-8 0-18Z" />
                </svg>
              )}
              <span>{i + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Escoger con qué se tapa: uno de los hábitos que ya están sembrados, u otra cosa. */
export function ConQue({ tapa, alCambiar }: { tapa: Hueco['tapa']; alCambiar: (t: Hueco['tapa']) => void }) {
  const { datos } = useHabitos();
  const [otra, setOtra] = useState(!!tapa && 'texto' in tapa);
  const habito = tapa && 'habito' in tapa ? tapa.habito : '';
  return (
    <div>
      <h3>¿Con qué lo tapas?</h3>
      <p className="ayuda">Lo que harías en vez de eso, cuando te den ganas. Puede ser uno de tus hábitos.</p>
      <div className="opciones hu-conque" role="group" aria-label="Con qué lo tapas">
        {datos.habitos.filter((x) => !x.hasta).map((x) => (
          <button type="button" key={x.id} className="opcion" aria-pressed={habito === x.id} onClick={() => { setOtra(false); alCambiar(habito === x.id ? null : { habito: x.id }); }}>
            <Flor forma={x.forma} color={x.color} />
            {x.nombre}
          </button>
        ))}
        <button type="button" className="opcion" aria-pressed={otra} onClick={() => { setOtra(!otra); alCambiar(null); }}>
          Otra cosa
        </button>
      </div>
      {otra && (
        <div className="hu-otra">
          <CampoTexto etiqueta="Qué harías" valor={tapa && 'texto' in tapa ? tapa.texto : ''} alCambiar={(texto) => alCambiar({ texto })} maximo={60} ejemplo="Un té de hierbabuena" />
        </div>
      )}
    </div>
  );
}

export const sinVacia = (t: Hueco['tapa']) => (t && 'texto' in t && !limpiar(t.texto) ? null : t);

export function HojaCambiarHueco({ h, alGuardar, alQuitar, alCerrar }: { h: Hueco; alGuardar: (x: Pick<Hueco, 'nombre' | 'tapa'>) => void; alQuitar: () => void; alCerrar: () => void }): ReactNode {
  const [nombre, setNombre] = useState(h.nombre);
  const [tapa, setTapa] = useState(h.tapa);
  return (
    <Hoja
      titulo={`Cambiar ${h.nombre}`}
      clase="modulo-habitos h-hoja-cambiar"
      alCerrar={alCerrar}
      cabeza={
        <div>
          <h2>Cambiar</h2>
        </div>
      }
      pie={<Pie texto="Guardar" alGuardar={() => alGuardar({ nombre: limpiar(nombre) || h.nombre, tapa: sinVacia(tapa) })} eliminar={{ etiqueta: 'Quitarlo', accion: alQuitar }} />}
    >
      <CampoTexto etiqueta="Lo que estás dejando" valor={nombre} alCambiar={setNombre} maximo={60} />
      <ConQue tapa={tapa} alCambiar={setTapa} />
    </Hoja>
  );
}
