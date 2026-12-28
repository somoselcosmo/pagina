import { useState } from 'react';
import { diasDelMes, diasEntre, fechaCorta, mayuscula, mesDe, mesEnFrase, MESES, sumarMeses } from '../../../base/fechas';
import { cuantos, limpiar } from '../../../base/formato';
import { useGiro } from '../../../base/movimiento';
import { useAviso, vibrar } from '../../../piezas/avisos';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import Pie from '../../../piezas/Pie';
import Flor from '../../dibujos/Flor';
import { caer, corregirHueco, quitarHueco, volverADejar, yaLoDeje } from '../cambios';
import { useHabitos } from '../contexto';
import { diaDeLaSemana } from '../cuentas';
import { Aro } from '../Huecos';
import { activos, cayoEl, elMasLargo, enMes, SELLA, sellado, sinCaer, TOPE } from '../losHuecos';
import { IconoDeHueco } from '../iconos';
import { LETRAS } from '../textos';
import { LARGO, type Hueco } from '../tipos';
import ConQue, { enLimpio } from './ConQue';

interface Props {
  h: Hueco;
  alCerrar: () => void;
}

/** Cómo va algo que se está dejando: los días sin caer, cuánto lleva sellado y el mes. Se toca un día para corregirlo. */
export default function HojaHueco({ h, alCerrar }: Props) {
  const { datos, hoy, abrir, cambiar } = useHabitos();
  const avisar = useAviso();
  const [cayo, sello, van] = [cayoEl(h, hoy), sellado(h, hoy), sinCaer(h, hoy)];
  const listo = sello === 1;
  const alCaer = () => {
    cambiar((d) => caer(d, h.id, hoy, !cayo));
    vibrar();
  };
  const dejarlo = async () => {
    if (await cambiar((d) => yaLoDeje(d, h.id, hoy), 'Quedó en tu Jardín, en lo que ya dejaste')) alCerrar();
  };
  const volver = async () => {
    if (activos(datos.huecos).length >= TOPE) return avisar({ texto: `Ya estás dejando ${TOPE} cosas a la vez` });
    if (await cambiar((d) => volverADejar(d, h.id), `${h.nombre} vuelve a la lista`)) alCerrar();
  };
  const cambiarlo = (
    <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'cambiarHueco', id: h.id })}>
      Cambiar
    </button>
  );
  return (
    <Hoja
      titulo={h.nombre}
      clase="modulo-habitos h-hoja-habito hu-hoja"
      alCerrar={alCerrar}
      cabeza={
        <div className="cabeza-detalle">
          <Aro nombre={h.nombre} sello={sello} abierto={cayo && !h.dejado} />
          <div>
            <h2>{h.nombre}</h2>
            <p className="suave">{h.dejado ? `Lo dejaste el ${fechaCorta(h.dejado, hoy)}` : h.desde === hoy ? 'Desde hoy' : `Desde el ${fechaCorta(h.desde, hoy)}`}</p>
          </div>
        </div>
      }
      pie={
        h.dejado ? (
          <div className="h-dos">
            <button type="button" className="boton boton-suave" onClick={volver}>
              Volvió a pasar
            </button>
            {cambiarlo}
          </div>
        ) : listo ? (
          <>
            <button type="button" className="boton" onClick={dejarlo}>
              Ya lo dejé
            </button>
            <div className="h-dos">
              <button type="button" className="boton boton-suave" onClick={alCaer}>
                Hoy caí
              </button>
              {cambiarlo}
            </div>
          </>
        ) : (
          <>
            <button type="button" className={`boton ${cayo ? 'hu-ya' : 'hu-boton'}`} aria-pressed={cayo} onClick={alCaer}>
              Hoy caí
            </button>
            <div className="h-dos">{cambiarlo}</div>
          </>
        )
      }
    >
      <div className="h-dos h-rachas">
        {h.dejado ? (
          <>
            <Cuenta n={diasEntre(h.desde, h.dejado)} uno="día te tomó" varios="días te tomó" />
            <Cuenta n={h.caidas.length} uno="día caíste" varios="días caíste" />
          </>
        ) : (
          <>
            <Cuenta n={van} uno="día sin caer" varios="días sin caer" />
            <Cuenta n={elMasLargo(h, hoy)} uno="lo más largo" varios="lo más largo" />
          </>
        )}
      </div>
      {!h.dejado && (
        <>
          <div className="hu-sellando">
            <GrietaLarga sello={sello} />
            <p>
              {listo ? (
                <b>Quedó sellado: {SELLA} días seguidos sin caer.</b>
              ) : (
                <>
                  <b>
                    {Math.round(sello * SELLA)} de {SELLA} días sellados.
                  </b>{' '}
                  Si caes, pierde ese día, no los demás.
                </>
              )}
            </p>
          </div>
          <Tapa h={h} />
        </>
      )}
      <ElMes h={h} />
      <Comparado h={h} />
    </Hoja>
  );
}

const Cuenta = ({ n, uno, varios }: { n: number; uno: string; varios: string }) => (
  <p>
    <b key={n}>{n}</b>
    <span>{n === 1 ? uno : varios}</span>
  </p>
);

const LARGA = 'M6 26l14-12 13 17 15-19 12 15 16-11 11 16 15-18 14 15 13-12 15 17 14-19 13 14 15-11 12 17 15-17 14 14 13-13 14 16 15-17 13 13 14-9';
/** Una grieta a lo ancho, con lo que ya se selló. */
function GrietaLarga({ sello }: { sello: number }) {
  const suyo = { d: LARGA, pathLength: 100, strokeDasharray: `${sello * 100} 200` };
  return (
    <svg className="hu-larga" viewBox="0 0 320 44" aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path className="hu-abierta" d={LARGA} />
      {sello > 0 && (
        <>
          <path className="hu-sello" {...suyo} />
          <path className="hu-sello hu-claro" {...suyo} />
        </>
      )}
    </svg>
  );
}

/** Con qué se tapa: lo que se hace en vez de eso. */
function Tapa({ h }: { h: Hueco }) {
  const { datos, abrir } = useHabitos();
  const { tapa } = h;
  const suyo = tapa && 'habito' in tapa ? datos.habitos.find((x) => x.id === tapa.habito && !x.hasta) : undefined;
  const dice = suyo?.nombre ?? (tapa && 'texto' in tapa ? tapa.texto : '');
  return (
    <button type="button" className="hu-tapa" onClick={() => abrir({ que: 'cambiarHueco', id: h.id })}>
      {suyo ? <Flor forma={suyo.forma} color={suyo.color} /> : <span className="hu-tapa-icono">{dice ? <IconoDeHueco nombre={dice} /> : <Icono nombre="mas" tamano={24} />}</span>}
      <span className="fila-texto">
        <span className="fila-nota">Cuando te den ganas</span>
        <span className="fila-titulo">{dice || 'Escoger con qué lo tapas'}</span>
      </span>
      <Icono nombre="adelante" tamano={20} />
    </button>
  );
}

const elMes = (mes: string) => MESES[Number(mes.slice(5)) - 1];

/** Este mes contra el pasado, si en los dos se estaba dejando. */
function Comparado({ h }: { h: Hueco }) {
  const { hoy } = useHabitos();
  const mes = mesDe(hoy);
  const pasado = sumarMeses(mes, -1);
  const [este, otro] = [enMes(h, mes, hoy), enMes(h, pasado, hoy)];
  if (!este || !otro || h.dejado) return null;
  return (
    <p className="h-nota-racha">
      <Icono nombre="hueco" tamano={22} />
      <span>
        En {elMes(pasado)} caíste {otro.cayo ? cuantos(otro.cayo, 'día', 'días') : 'cero días'}.{' '}
        <b>
          En {elMes(mes)} {este.cayo === 1 ? 'va uno' : `van ${este.cayo || 'cero'}`}.
        </b>
      </span>
    </p>
  );
}

function ElMes({ h }: { h: Hueco }) {
  const { hoy, cambiar } = useHabitos();
  const ultimo = h.dejado || hoy;
  const [mes, setMes] = useState(mesDe(ultimo));
  const giro = useGiro(mes);
  const dias = Array.from({ length: diasDelMes(mes) }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`);
  const veces = dias.filter((f) => cayoEl(h, f)).length;
  const tocarDia = (f: string) => {
    cambiar((d) => caer(d, h.id, f, !cayoEl(h, f)));
    vibrar();
  };
  return (
    <div>
      <div className="h-mes-cabeza">
        <button type="button" className="boton-icono" onClick={() => setMes(sumarMeses(mes, -1))} disabled={mes <= mesDe(h.desde)} aria-label="Mes anterior">
          <Icono nombre="atras" tamano={20} />
        </button>
        <h3 aria-live="polite">
          {mayuscula(mesEnFrase(mes, hoy))}: {veces ? `caí ${cuantos(veces, 'día', 'días')}` : 'sin caer'}
        </h3>
        <button type="button" className="boton-icono" onClick={() => setMes(sumarMeses(mes, 1))} disabled={mes >= mesDe(ultimo)} aria-label="Mes siguiente">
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
          if (f > ultimo || f < h.desde) {
            return (
              <span className="h-dia" key={f} style={columna}>
                {i + 1}
              </span>
            );
          }
          const cayo = cayoEl(h, f);
          return (
            <button type="button" className={`h-dia hu-dia${cayo ? ' cayo' : ''}${f === hoy ? ' es-hoy' : ''}`} key={f} style={columna} onClick={() => tocarDia(f)} aria-pressed={cayo} aria-label={`${fechaCorta(f, hoy)}: ${cayo ? 'caí' : 'sin caer'}`}>
              {cayo && (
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

/** Cambiarle el nombre o con qué se tapa, o quitarlo. */
export function HojaCambiarHueco({ h, alCerrar }: Props) {
  const { cambiar } = useHabitos();
  const [nombre, setNombre] = useState(h.nombre);
  const [tapa, setTapa] = useState(h.tapa);
  const guardar = async () => {
    if (await cambiar((d) => corregirHueco(d, h.id, { nombre: limpiar(nombre) || h.nombre, tapa: enLimpio(tapa) }))) alCerrar();
  };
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
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={{ etiqueta: 'Quitarlo de lo que dejo', accion: () => cambiar((d) => quitarHueco(d, h.id), `Quitaste ${h.nombre}`) }} />}
    >
      <CampoTexto etiqueta={h.dejado ? 'Lo que dejaste' : 'Lo que estás dejando'} valor={nombre} alCambiar={setNombre} maximo={LARGO.nombre} />
      <ConQue tapa={tapa} alCambiar={setTapa} />
    </Hoja>
  );
}
