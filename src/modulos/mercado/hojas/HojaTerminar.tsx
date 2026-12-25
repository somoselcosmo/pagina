import { useRef, useState } from 'react';
import { cuantos, dinero, limpiar, nuevoId } from '../../../base/formato';
import { useGuardar } from '../../../piezas/avisos';
import EscogerCuenta from '../../../piezas/EscogerCuenta';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { MontoGrande, TeclasMonto, useMonto } from '../../../piezas/Monto';
import { usePlata } from '../../../piezas/plata';
import { guardarCompra, useConQuePagar, useLoQueQueda } from '../conFinanzas';
import { useMercado } from '../contexto';
import { comoComprado, cuentas } from '../cuentas';
import { LARGO } from '../tipos';

const LUGARES = ['Supermercado', 'Plaza', 'Tienda del barrio'];

/** Cuánto se pagó y dónde. Con un toque, el gasto queda también en Finanzas. */
export default function HojaTerminar({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy } = useMercado();
  const guardar = useGuardar();
  const ahora = { c: cuentas(datos), queda: useLoQueQueda() };
  // Al guardar, la hoja se cierra como estaba: no se pone a contar lo que ya se terminó.
  const [quieta, setQuieta] = useState<typeof ahora | null>(null);
  const { c, queda } = quieta ?? ahora;
  const conQue = useConQuePagar();
  const { plata } = usePlata();
  const [id] = useState(nuevoId);
  const escrito = useMonto(c.llevasPlata);
  const [lugar, setLugar] = useState(() => datos.compras.at(-1)?.lugar ?? '');
  const [otro, setOtro] = useState(false);
  const [anotar, setAnotar] = useState(true);
  const [cuenta, setCuenta] = useState(conQue?.ultima ?? '');
  const [falta, setFalta] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const { monto } = escrito;
  const lugares = [...new Set([...datos.compras.map((x) => x.lugar).filter(Boolean).toReversed(), ...LUGARES])].slice(0, 5);
  const enFinanzas = !!conQue && anotar;
  const quedaria = (queda ?? 0) - monto;

  const terminar = async () => {
    if (monto <= 0) {
      setFalta(true);
      return campo.current?.focus();
    }
    let deshacer: () => Promise<unknown> = async () => {};
    setQuieta(ahora);
    const compra = { id, fecha: hoy, lugar: limpiar(lugar) || 'Mercado', total: monto, cosas: c.llevas.map(comoComprado) };
    const ok = await guardar(async () => void (deshacer = await guardarCompra(compra, enFinanzas ? cuenta : null)), {
      texto: enFinanzas ? 'Compra guardada. El gasto quedó en Finanzas' : 'Compra guardada',
      deshacer: () => deshacer(),
    });
    if (ok) alCerrar();
    else setQuieta(null);
  };

  return (
    <Hoja
      titulo="¿Cuánto pagaste?"
      subtitulo={c.llevasPlata > 0 ? `Por los precios de la lista, ${dinero(c.llevasPlata)}.` : `Llevas ${cuantos(c.llevas.length, 'cosa', 'cosas')}.`}
      clase="modulo-mercado hoja-terminar"
      alCerrar={alCerrar}
      foco={campo}
      aMedias={monto !== c.llevasPlata}
      pie={
        <>
          <TeclasMonto escrito={escrito} />
          <button type="button" className="boton" onClick={terminar}>
            {enFinanzas ? 'Guardar y anotar el gasto' : 'Guardar la compra'}
          </button>
        </>
      }
    >
      <MontoGrande etiqueta="Lo que pagaste" campo={campo} escrito={escrito} alEnter={terminar} error={falta && monto <= 0 ? 'Escribe cuánto pagaste.' : ''} />
      {conQue && (
        <div className="en-finanzas" data-prendido={anotar}>
          <label className="interruptor">
            <span>
              Anotarlo en Finanzas
              <small>
                {!anotar ? (
                  'La compra queda solo aquí.'
                ) : queda === null ? (
                  'Como un gasto de Mercado.'
                ) : quedaria >= 0 ? (
                  <>
                    Para mercado te quedarían <b>{plata(quedaria)}</b> este mes.
                  </>
                ) : (
                  <>
                    Te pasas por <b>{plata(-quedaria)}</b> de lo que hay para mercado.
                  </>
                )}
              </small>
            </span>
            <input type="checkbox" role="switch" checked={anotar} onChange={(e) => setAnotar(e.target.checked)} />
          </label>
          {anotar && conQue.cuentas.length > 1 && <EscogerCuenta etiqueta="Con qué pagaste" cuentas={conQue.cuentas} valor={cuenta} alCambiar={setCuenta} clase="filtros aparece" />}
        </div>
      )}
      <div>
        <p className="etiqueta">Dónde</p>
        <div className="filtros" role="group" aria-label="Dónde compraste">
          {lugares.map((l) => (
            <button
              type="button"
              key={l}
              className="opcion"
              aria-pressed={!otro && l === lugar}
              onClick={() => {
                setOtro(false);
                setLugar(l);
              }}
            >
              {l}
            </button>
          ))}
          <button
            type="button"
            className="opcion opcion-nueva"
            aria-pressed={otro}
            onClick={() => {
              setOtro(true);
              setLugar('');
            }}
          >
            <Icono nombre="mas" tamano={18} grosor={2.6} />
            Otro
          </button>
        </div>
        {otro && <input className="nota otro-lugar" aria-label="Nombre del lugar" placeholder="Cómo se llama" value={lugar} maxLength={LARGO.lugar} autoFocus onChange={(e) => setLugar(e.target.value)} />}
      </div>
      {c.faltan.length > 0 && <p className="ayuda">{c.faltan.length === 1 ? 'Lo que no conseguiste se queda en la lista.' : `Las ${c.faltan.length} cosas que faltan se quedan en la lista.`}</p>}
    </Hoja>
  );
}
