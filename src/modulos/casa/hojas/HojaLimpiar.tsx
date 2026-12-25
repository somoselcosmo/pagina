import { useRef, useState } from 'react';
import { sumarDias } from '../../../base/fechas';
import { dinero, nuevoId } from '../../../base/formato';
import { useGuardar } from '../../../piezas/avisos';
import { CampoFecha } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useConQuePagar } from '../../gastos';
import { ponerVez } from '../cambios';
import { guardarVez, useCategoria } from '../conFinanzas';
import { useCasa, type Borrador, type Pago } from '../contexto';
import { faltan, nombreDe, polvoDe, SE_NOTA, tocaEl, ultimaVez } from '../cuentas';
import Quien from '../Quien';
import { cadaCuanto, cuando, enFrase, laUltima } from '../textos';
import type { Tarea, Vez } from '../tipos';
import Trapo, { type ControlTrapo } from '../Trapo';

interface Props {
  tarea: Tarea;
  borrador?: Borrador;
  alCerrar: () => void;
}

/** Ya se hizo: se le pasa el trapo, y después se dice quién lo hizo y cuánto costó. */
export default function HojaLimpiar({ tarea, borrador, alCerrar }: Props) {
  const { datos, hoy, noche, abrir, dejar } = useCasa();
  const guardar = useGuardar();
  // Al guardar, la hoja se cierra como estaba: no se vuelve a acomodar con la fecha nueva.
  const [quieta, setQuieta] = useState<Tarea | null>(null);
  const t = quieta ?? tarea;
  const ultima = ultimaVez(t);
  const categoria = useCategoria(t.cosa);
  const conQue = useConQuePagar(categoria);

  const [id] = useState(nuevoId);
  const [lista, setLista] = useState(!!borrador);
  const [otroDia, setOtroDia] = useState(false);
  const [fecha, setFecha] = useState(borrador?.fecha ?? hoy);
  const [quien, setQuien] = useState(borrador?.quien ?? (ultima?.quien || 'yo'));
  const [pago, setPago] = useState<Pago>(borrador ?? { costo: 0, cuenta: conQue && conQue.ultima });
  const enFinanzas = conQue && pago.cuenta !== null;

  const trapo = useRef<ControlTrapo>(null);
  const polvo = polvoDe(t, hoy);
  const conPolvo = !borrador && polvo >= SE_NOTA;

  const vez: Vez = { id, fecha, quien, costo: pago.costo };
  const sigue = tocaEl(ponerVez({ ...datos, tareas: [t] }, t.id, vez).tareas[0]);
  const terminar = async () => {
    let deshacer: () => Promise<unknown> = async () => {};
    const conGasto = enFinanzas && pago.costo > 0;
    setQuieta(t);
    const ok = await guardar(async () => void (deshacer = await guardarVez(t, vez, categoria, conGasto ? pago.cuenta : null)), {
      texto: conGasto ? 'Guardado. El gasto quedó en Finanzas' : 'Guardado',
      deshacer: () => deshacer(),
    });
    if (ok) alCerrar();
    else setQuieta(null);
  };
  const cerrar = () => {
    if (lista) dejar({ que: 'limpiar', tarea: t.id, borrador: { fecha, quien, costo: pago.costo, cuenta: pago.cuenta } });
    alCerrar();
  };

  const vino = ultima && nombreDe(datos, ultima);
  return (
    <Hoja
      titulo={t.nombre}
      clase="modulo-casa"
      alCerrar={cerrar}
      aMedias={lista}
      cabeza={
        <div className="v-cabeza">
          <div>
            <h2>{t.nombre}</h2>
            <p className="suave" aria-live="polite">
              {!lista ? `${cuando(t, hoy)}. Le toca ${cadaCuanto(t.cada)}.` : sigue > hoy ? `Te vuelve a tocar ${enFrase(sigue, hoy)}.` : 'Con esa fecha, ya le toca otra vez.'}
            </p>
          </div>
          <button type="button" className="boton-icono" onClick={() => abrir({ que: 'cambiar', tarea: t.id })} aria-label="Cambiar qué se hace y cada cuánto">
            <Icono nombre="lapiz" />
          </button>
        </div>
      }
      pie={
        lista ? (
          <button type="button" className="boton" onClick={terminar}>
            Guardar
          </button>
        ) : (
          <div className="fila-botones">
            <button
              type="button"
              className="boton boton-suave"
              onClick={() => {
                setOtroDia(!otroDia);
                setFecha(otroDia ? hoy : sumarDias(hoy, -1));
              }}
            >
              {otroDia ? 'Fue hoy' : 'Fue otro día'}
            </button>
            <button type="button" className="boton" onClick={() => (conPolvo ? trapo.current?.solo() : setLista(true))}>
              Ya lo hice
            </button>
          </div>
        )
      }
    >
      <Trapo key={conPolvo ? 'con-polvo' : 'limpia'} id={t.cosa} noche={noche} polvo={conPolvo ? Math.max(0.35, polvo) : 0} tarde={faltan(t, hoy) < 0} control={trapo} alTerminar={() => setLista(true)} />
      {lista ? (
        <div className="v-despues">
          <div>
            <h3>¿Quién lo hizo?</h3>
            <Quien tarea={t} valor={quien} alEscoger={setQuien} />
          </div>
          <button
            type="button"
            className="v-costo"
            onClick={() => abrir({ que: 'costo', pago, laUltima: t.veces.findLast((v) => v.costo)?.costo ?? 0, categoria, alListo: setPago })}
          >
            <span>
              <b>{pago.costo ? dinero(pago.costo) : '¿Costó algo?'}</b>
              <small>{pago.costo ? (enFinanzas ? 'También queda en Finanzas' : 'Queda anotado aquí') : conQue ? 'Si quieres, queda en Finanzas' : 'Queda anotado para la próxima vez'}</small>
            </span>
            <Icono nombre={pago.costo ? 'lapiz' : 'mas'} />
          </button>
        </div>
      ) : otroDia ? (
        <div className="aparece">
          <CampoFecha etiqueta="¿Qué día fue?" valor={fecha} alCambiar={setFecha} hasta={hoy} obligatoria />
        </div>
      ) : (
        <div className="v-antes">
          {ultima ? (
            <p>
              La última vez fue <b>{laUltima(t, hoy)}</b>.{' '}
              {ultima.quien === 'yo' ? (
                <>
                  Lo hiciste tú{ultima.costo > 0 && <> y costó <b>{dinero(ultima.costo)}</b></>}.
                </>
              ) : vino ? (
                <>
                  Vino <b>{vino}</b>
                  {ultima.costo > 0 && <> y cobró <b>{dinero(ultima.costo)}</b></>}.
                </>
              ) : (
                ultima.costo > 0 && (
                  <>
                    Costó <b>{dinero(ultima.costo)}</b>.
                  </>
                )
              )}
            </p>
          ) : (
            <p>No se sabe cuándo fue la última vez: se cuenta desde que lo hagas.</p>
          )}
          {conPolvo && <p className="suave">Cuando lo hagas, pásale el trapo con el dedo.</p>}
        </div>
      )}
    </Hoja>
  );
}
