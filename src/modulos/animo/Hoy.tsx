import { useEffect, useRef, useState } from 'react';
import { hoyISO, sumarDias } from '../../base/fechas';
import { sinMovimiento } from '../../base/movimiento';
import Icono from '../../piezas/Icono';
import type { Clima } from '../dibujos/Cometa';
import { correrCortina, marcar } from './cambios';
import Cielo, { type ControlCielo } from './Cielo';
import { climaDe, CLIMAS, esBueno, esDuro, lanaDe } from './climas';
import { moverA, useAnimo } from './contexto';
import { colaDe, losUltimos, vanDuros } from './cuentas';
import { Orilla } from './Tejido';
import { aLas, horaDeAhora } from './textos';
import { QUE, QUE_IDS, type Punto } from './tipos';

/** Donde espera la cometa si hoy no se ha marcado. */
export const EN_REPOSO: Punto = { viento: 0.36, altura: 0.66 };
/** Por dónde baja el hilo hasta la ruana, y hasta dónde lo lleva la lanzadera al tejer. */
const [ANCLA, ORILLA] = [0.16, 0.9];
const TEJE_MS = 850;

const espera = (ms: number) => new Promise((bien) => setTimeout(bien, ms));

/** El cielo de hoy: se mueve la cometa, se dice qué lo trajo y se teje la hilera. */
export default function Hoy() {
  const { datos, hoy, noche, borrador, setBorrador, dejar, abrir, cambiar, ir, volver } = useAnimo();
  const deHoy = datos.marcas.filter((m) => m.fecha === hoy);
  const ultima = deHoy.at(-1);
  const reposo = ultima ?? EN_REPOSO;
  // Ayer se pasó sin marcar. A quien apenas empieza no se le dice.
  const ayer = sumarDias(hoy, -1);
  const faltaAyer = datos.marcas[0]?.fecha < ayer && !datos.marcas.some((m) => m.fecha === ayer);
  const cielo = useRef<ControlCielo>(null);
  const telar = useRef<HTMLDivElement>(null);
  /** El clima por donde va pasando la cometa mientras el dedo la lleva */
  const [pasa, setPasa] = useState<Clima | null>(null);
  const [teje, setTeje] = useState<'hilera' | 'otra-vez'>();

  // Si lo que se estaba marcando se guardó, se dejó o se deshizo, la cometa vuelve a donde estaba.
  const [inicio] = useState<Punto>(borrador ?? reposo);
  const { viento, altura } = borrador ?? reposo;
  useEffect(() => cielo.current?.ir({ viento, altura }), [viento, altura, borrador]);

  const guardar = async () => {
    if (!borrador || teje) return;
    // A medianoche, el día que vale es el del reloj.
    const m = { ...borrador, fecha: hoyISO(), hora: horaDeAhora() };
    if (!(await cambiar((d) => marcar(d, m), m.texto && esBueno(m) ? 'Guardado. También quedó en tu paraguas' : 'Guardado'))) return;
    if (!sinMovimiento()) {
      // El hilo de la cometa baja y la lanzadera teje la hilera de hoy.
      setTeje(ultima ? 'otra-vez' : 'hilera');
      await tejer((x) => {
        cielo.current?.halar(x);
        telar.current?.style.setProperty('--va', String(x));
      });
      cielo.current?.halar();
      telar.current?.style.removeProperty('--va');
      setTeje(undefined);
    }
    setBorrador((b) => (b === borrador ? null : b));
  };

  const clima = pasa ?? climaDe(borrador ?? reposo);
  const { nombre, dice } = CLIMAS[clima];
  const alternar = (q: (typeof QUE_IDS)[number]) => setBorrador((b) => b && { ...b, que: b.que.includes(q) ? b.que.filter((x) => x !== q) : [...b.que, q] });
  return (
    <main className="contenido a-hoy">
      <Cielo
        inicio={inicio}
        noche={noche}
        cola={colaDe(datos.marcas, hoy)}
        ancla={ANCLA}
        control={cielo}
        quieta={!!teje}
        alCambiar={setPasa}
        alSoltar={(p) => {
          setPasa(null);
          setBorrador((b) => moverA(b, p));
        }}
      >
        <header className="cabeza">
          <button type="button" className="boton-icono" onClick={volver} aria-label="Volver a Inicio">
            <Icono nombre="atras" />
          </button>
          <h1>Ánimo</h1>
          <button type="button" className="boton-icono" onClick={() => ir('mapa')} aria-label="Ver los siete climas">
            <Icono nombre="info" />
          </button>
        </header>
      </Cielo>
      <div className="a-panel">
        <Orilla dias={losUltimos(datos.marcas, hoy, 8)} teje={teje} lana={lanaDe(borrador ?? reposo)} telar={telar} />
        <div className="a-dice">
          <div aria-live="polite">
            {borrador || pasa ? (
              <div key={clima}>
                <h2>{nombre}</h2>
                <p>{dice}</p>
              </div>
            ) : ultima ? (
              <div key={ultima.id}>
                <h2>{nombre}</h2>
                <p className="suave">
                  {ultima.hora && `Lo marcaste a ${aLas(ultima.hora)} `}
                  {vanDuros(datos.marcas, hoy)
                    ? 'Van varios días duros. Cuéntale a alguien de confianza cómo estás.'
                    : esDuro(ultima)
                      ? 'Si lo necesitas, abre el paraguas.'
                      : 'Si cambia, mueve la cometa.'}
                </p>
              </div>
            ) : (
              <div key="nada">
                <h2>¿Cómo está tu cielo?</h2>
                <p className="suave">Mueve la cometa con el dedo.</p>
              </div>
            )}
          </div>
          {borrador ? (
            <button type="button" className="boton-icono" onClick={dejar} aria-label="Dejarlo sin guardar">
              <Icono nombre="cerrar" />
            </button>
          ) : (
            ultima && !pasa && (
              <button type="button" className="boton-icono" onClick={() => abrir({ que: 'dia', fecha: hoy })} aria-label="Ver lo que marcaste hoy">
                <Icono nombre="lapiz" />
              </button>
            )
          )}
        </div>
        <div className="a-mas" data-abierto={borrador ? '' : undefined} inert={!borrador || !!teje}>
          <div>
            <header>
              <h3>¿Qué lo trajo?</h3>
              <button type="button" className="enlace a-escribir" onClick={() => abrir({ que: 'escribir' })}>
                <Icono nombre="lapiz" tamano={17} />
                {borrador?.texto ? 'Cambiar lo escrito' : 'Escribir algo'}
              </button>
            </header>
            {borrador?.texto && <p className="a-escrito">{borrador.texto}</p>}
            <div className="a-que" role="group" aria-label="Qué lo trajo">
              {QUE_IDS.map((q) => (
                <button type="button" key={q} aria-pressed={borrador?.que.includes(q) ?? false} onClick={() => alternar(q)}>
                  {QUE[q]}
                </button>
              ))}
            </div>
            <div className="a-guardar">
              <button type="button" className="boton" onClick={guardar}>
                Guardar
              </button>
            </div>
          </div>
        </div>
        <div className="a-tapar" data-abierto={borrador || !faltaAyer ? undefined : ''} inert={!!borrador || !faltaAyer}>
          <button type="button" className="enlace" onClick={() => abrir({ que: 'marca', fecha: ayer })}>
            <Icono nombre="cometa" tamano={20} />
            Marcar mi cielo de ayer
          </button>
        </div>
        <div className="a-tapar" data-abierto={borrador ? undefined : ''} inert={!!borrador}>
          <label className="interruptor">
            <span>Tapar mi cielo en Inicio</span>
            <input type="checkbox" role="switch" checked={datos.cortina} onChange={() => cambiar((d) => correrCortina(d, !d.cortina))} />
          </label>
        </div>
      </div>
    </main>
  );
}

/** Lleva la lanzadera de un lado al otro. */
async function tejer(mover: (x: number) => void) {
  const desde = performance.now();
  await new Promise<void>((listo) => {
    requestAnimationFrame(function paso(ahora) {
      const x = Math.min(1, Math.max(0, ahora - desde) / TEJE_MS);
      const suave = x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
      mover(ANCLA + suave * (ORILLA - ANCLA));
      if (x < 1) requestAnimationFrame(paso);
      else listo();
    });
  });
  await espera(220);
}
