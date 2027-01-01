/* Con qué se corrige una tarjeta. Cada casilla es un renglón: lo que no cabe se corre con el dedo, y lo escogido queda a la vista. */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { laHora } from '../base/cuando';
import { fechaCorta, sumarDias } from '../base/fechas';
import { conPuntos, leerMonto } from '../base/formato';
import { Ficha } from '../modulos/finanzas/categorias';
import { abrirCalendario } from '../modulos/finanzas/piezas/EscogerFecha';
import Icono from '../piezas/Icono';
import { deDosHoras, deReloj } from '../modulos/dormir';
import { aMinutos } from '../modulos/salud/sueno/cuentas';
import type { Casilla } from './corregir';
import { nombreDelPlato } from './entregar';
import { platosComo } from './lee/alimentacion';
import type { Sale } from './tipos';

type De<T extends Casilla['tipo']> = Extract<Casilla, { tipo: T }>;
interface Props<T extends Casilla['tipo']> {
  x: De<T>;
  alCambiar: (e: Sale) => void;
}

const alTerminar = (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  e.currentTarget.blur();
};

/** Un renglón de opciones que se corre de lado. Al salir, la escogida queda a la vista. */
function Corre({ dice, aLaVista, children }: { dice: string; aLaVista?: boolean; children: ReactNode }) {
  const fila = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [f, suya] = [fila.current!, fila.current!.querySelector<HTMLElement>('[aria-pressed="true"], .escogida')];
    if (suya) f.scrollLeft = suya.offsetLeft - f.offsetLeft - (f.clientWidth - suya.offsetWidth) / 2;
  }, []);
  return (
    <div className="mj-renglon">
      {aLaVista && <span aria-hidden="true">{dice}</span>}
      <div ref={fila} className="mj-corre" role="group" aria-label={dice}>
        {children}
      </div>
    </div>
  );
}

function Uno({ x, alCambiar }: Props<'uno'>) {
  return (
    <Corre dice={x.dice} aLaVista={x.aLaVista}>
      {x.opciones.map((o) => (
        <button type="button" key={o.valor} className={`opcion${o.color ? ' con-ficha' : ''}`} aria-pressed={o.valor === x.valor} onClick={() => alCambiar(x.pon(o.valor))}>
          {o.color && <Ficha nombre={o.texto} icono={o.icono ?? ''} color={o.color} tamano={18} />}
          {o.texto}
        </button>
      ))}
    </Corre>
  );
}

const Escribe = ({ dice, children }: { dice: string; children: ReactNode }) => (
  <label className="mj-escribe">
    <span>{dice}</span>
    {children}
  </label>
);

const Plata = ({ x, alCambiar }: Props<'plata'>) => (
  <Escribe dice={x.dice}>
    <input type="text" inputMode="numeric" enterKeyHint="done" autoComplete="off" placeholder="$ 0" value={x.valor ? `$ ${conPuntos(x.valor)}` : ''} onChange={(e) => alCambiar(x.pon(leerMonto(e.target.value)))} onKeyDown={alTerminar} />
  </Escribe>
);

const enNumero = (t: string) => Math.max(0, Number(t.replace(',', '.')) || 0);
function Numero({ x, alCambiar }: Props<'numero'>) {
  // «71,» todavía no es un número distinto de 71: se deja como se va escribiendo.
  const [escrito, setEscrito] = useState('');
  const seVe = escrito && enNumero(escrito) === x.valor ? escrito : x.valor ? String(x.valor).replace('.', ',') : '';
  return (
    <div className="mj-numero">
      <Escribe dice={x.dice}>
        <input
          type="text"
          inputMode="decimal"
          enterKeyHint="done"
          autoComplete="off"
          placeholder="0"
          value={seVe}
          onChange={(e) => {
            const t = e.target.value.replace('.', ',').replace(/[^\d,]/g, '').slice(0, 6);
            setEscrito(t);
            alCambiar(x.pon(enNumero(t)));
          }}
          onKeyDown={alTerminar}
        />
        <small>{x.unidad}</small>
      </Escribe>
      {x.sugeridos.length > 0 && (
        <Corre dice={x.dice}>
          {x.sugeridos.map((n) => (
            <button type="button" key={n} className="opcion" aria-pressed={n === x.valor} aria-label={`${n} ${x.unidad}`} onClick={() => alCambiar(x.pon(n))}>
              {n}
            </button>
          ))}
        </Corre>
      )}
    </div>
  );
}

const Texto = ({ x, alCambiar }: Props<'texto'>) => (
  <Escribe dice={x.dice}>
    {x.renglones ? (
      <textarea rows={2} maxLength={x.largo} value={x.valor} onChange={(e) => alCambiar(x.pon(e.target.value))} />
    ) : (
      <input type="text" enterKeyHint="done" autoComplete="off" autoCapitalize="sentences" maxLength={x.largo} value={x.valor} onChange={(e) => alCambiar(x.pon(e.target.value))} onKeyDown={alTerminar} />
    )}
  </Escribe>
);

function MasMenos({ dice, valor, menos, mas }: { dice: string; valor: string; menos?: () => void; mas?: () => void }) {
  return (
    <div className="mj-mas-menos" role="group" aria-label={dice}>
      <button type="button" disabled={!menos} onClick={menos} aria-label={`Menos: ${dice}`}>
        <Icono nombre="menos" tamano={18} grosor={2.6} />
      </button>
      <b aria-live="polite">{valor}</b>
      <button type="button" disabled={!mas} onClick={mas} aria-label={`Más: ${dice}`}>
        <Icono nombre="mas" tamano={18} grosor={2.6} />
      </button>
    </div>
  );
}

function Dia({ x, hoy, alCambiar }: Props<'dia'> & { hoy: string }) {
  const cerca = sumarDias(hoy, x.luego ? 1 : -1);
  const esOtro = x.valor !== hoy && x.valor !== cerca;
  return (
    <Corre dice={x.dice}>
      <button type="button" className="opcion" aria-pressed={x.valor === hoy} onClick={() => alCambiar(x.pon(hoy))}>
        {x.deNoche ? 'Anoche' : 'Hoy'}
      </button>
      <button type="button" className="opcion" aria-pressed={x.valor === cerca} onClick={() => alCambiar(x.pon(cerca))}>
        {x.luego ? 'Mañana' : x.deNoche ? 'Antenoche' : 'Ayer'}
      </button>
      <label className={`opcion opcion-fecha${esOtro ? ' escogida' : ''}`}>
        <Icono nombre="calendario" tamano={18} />
        <span aria-hidden="true">{esOtro ? fechaCorta(x.valor, hoy) : 'Otro día'}</span>
        <input type="date" aria-label="Otro día" value={x.valor} {...(x.luego ? { min: hoy } : { max: hoy })} onClick={abrirCalendario} onChange={(e) => e.target.value && (x.luego ? e.target.value >= hoy : e.target.value <= hoy) && alCambiar(x.pon(e.target.value))} />
      </label>
      {x.ponHora && (
        <label className={`opcion opcion-fecha${x.hora ? ' escogida' : ''}`}>
          <Icono nombre="reloj" tamano={18} />
          <span aria-hidden="true">{x.hora ? laHora(x.hora) : 'Sin hora'}</span>
          <input type="time" aria-label="A qué hora" value={x.hora ?? ''} onClick={abrirCalendario} onChange={(e) => alCambiar(x.ponHora!(e.target.value))} />
        </label>
      )}
    </Corre>
  );
}

/** Las dos horas de una noche. Si no puede ser una, se queda la que estaba. */
function DeNoche({ x, alCambiar }: Props<'noche'>) {
  const pon = (dormi: string, desperto: string) => {
    const noche = deDosHoras(aMinutos(dormi), aMinutos(desperto));
    if (noche) alCambiar(x.pon(noche.dormi, noche.desperto));
  };
  const [dormi, desperto] = [deReloj(x.dormi), deReloj(x.desperto)];
  return (
    <div className="mj-dos">
      <Escribe dice="Me dormí">
        <input type="time" value={dormi} onChange={(e) => e.target.value && pon(e.target.value, desperto)} />
      </Escribe>
      <Escribe dice="Me desperté">
        <input type="time" value={desperto} onChange={(e) => e.target.value && pon(dormi, e.target.value)} />
      </Escribe>
    </div>
  );
}

const MITAD = 0.5;
/** Lo que se comió, plato por plato. Lo que no se encontró se busca aquí mismo. */
function Platos({ x, alCambiar }: Props<'platos'>) {
  const [busca, setBusca] = useState<string | null>(null);
  const falta = x.faltan[0] ?? '';
  const escrito = busca ?? falta;
  const salen = escrito.trim() ? platosComo(escrito, 6).filter((a) => !x.valor.some((p) => p.id === a.id)) : [];
  const poner = (cual: number, cantidad: number) => alCambiar(x.pon(cantidad ? x.valor.map((p, i) => (i === cual ? { ...p, cantidad } : p)) : x.valor.filter((_, i) => i !== cual), [...x.faltan]));
  return (
    <>
      {x.valor.map((p, i) => (
        <div key={p.id} className="mj-plato">
          <span>{nombreDelPlato(p.id)}</span>
          <MasMenos dice={nombreDelPlato(p.id)} valor={p.cantidad === MITAD ? '½' : String(p.cantidad).replace('.', ',')} menos={() => poner(i, p.cantidad > 1 ? Math.ceil(p.cantidad) - 1 : p.cantidad > MITAD ? MITAD : 0)} mas={() => poner(i, p.cantidad < 1 ? 1 : Math.floor(p.cantidad) + 1)} />
        </div>
      ))}
      <Escribe dice={falta && busca === null ? 'No lo encontré' : 'Otro plato'}>
        <input type="text" enterKeyHint="done" autoComplete="off" maxLength={60} placeholder="Búscalo" value={escrito} onChange={(e) => setBusca(e.target.value)} onKeyDown={alTerminar} />
      </Escribe>
      {escrito.trim() !== '' && !salen.length && <p className="mj-nada">No hay uno parecido. Prueba con otra palabra.</p>}
      {salen.length > 0 && (
        <Corre key={escrito} dice="Los que se le parecen">
          {salen.map((a) => (
            <button
              type="button"
              key={a.id}
              className="opcion"
              onClick={() => {
                setBusca(null);
                alCambiar(x.pon([...x.valor, { id: a.id, cantidad: 1 }], x.faltan.slice(1)));
              }}
            >
              {a.nombre}
            </button>
          ))}
        </Corre>
      )}
    </>
  );
}

function Cosas({ x, alCambiar }: Props<'cosas'>) {
  return (
    <div className="opciones" role="group" aria-label={x.dice}>
      {x.valor.map((nombre, i) => (
        <button type="button" key={`${nombre}-${i}`} className="opcion" onClick={() => alCambiar(x.quita(i))} aria-label={`Quitar ${nombre}`}>
          {nombre}
          <Icono nombre="cerrar" tamano={16} grosor={2.4} />
        </button>
      ))}
    </div>
  );
}

export default function UnaCasilla({ x, hoy, alCambiar }: { x: Casilla; hoy: string; alCambiar: (e: Sale) => void }) {
  switch (x.tipo) {
    case 'uno':
      return <Uno x={x} alCambiar={alCambiar} />;
    case 'plata':
      return <Plata x={x} alCambiar={alCambiar} />;
    case 'numero':
      return <Numero x={x} alCambiar={alCambiar} />;
    case 'texto':
      return <Texto x={x} alCambiar={alCambiar} />;
    case 'contador':
      return <MasMenos dice={x.dice} valor={x.lee(x.valor)} menos={x.valor > x.de ? () => alCambiar(x.pon(x.valor - 1)) : undefined} mas={x.valor < x.a ? () => alCambiar(x.pon(x.valor + 1)) : undefined} />;
    case 'dia':
      return <Dia x={x} hoy={hoy} alCambiar={alCambiar} />;
    case 'noche':
      return <DeNoche x={x} alCambiar={alCambiar} />;
    case 'platos':
      return <Platos x={x} alCambiar={alCambiar} />;
    case 'cosas':
      return <Cosas x={x} alCambiar={alCambiar} />;
  }
}
