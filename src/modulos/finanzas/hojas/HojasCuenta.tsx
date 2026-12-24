import { useRef, useState } from 'react';
import { fechaCercana, mesDe, mesEnFrase } from '../../../base/fechas';
import { limpiar, nuevoId } from '../../../base/formato';
import Confirmar from '../../../piezas/Confirmar';
import Hoja from '../../../piezas/Hoja';
import { ajustarSaldo, existeCuenta, ponerCuenta, unirCuentas } from '../cambios';
import { Ficha } from '../categorias';
import { SIN_FILTRO, useFinanzas } from '../contexto';
import { filtrar, ordenar, saldo } from '../cuentas';
import FilaRenglon from '../FilaRenglon';
import { CLASES, COLOR_CUENTA, DIBUJO_CUENTA } from '../frases';
import { CampoLista, CampoTexto } from '../piezas/Campo';
import Grande from '../piezas/Grande';
import HojaMonto from '../piezas/HojaMonto';
import { CampoMonto } from '../piezas/Monto';
import { BotonNuevo, CabezaDetalle, Fila, Pie, Vacio } from '../piezas/partes';
import { usePlata } from '../piezas/plata';
import { FUERA, LARGO, PRINCIPAL, type ClaseCuenta, type Cuenta } from '../tipos';

const FichaCuenta = ({ c }: { c: Cuenta }) => <Ficha nombre={c.nombre} icono={DIBUJO_CUENTA[c.clase]} color={COLOR_CUENTA[c.clase]} />;
/** Qué clase de cuenta es, si su nombre no lo dice ya. */
const queEs = (c: Cuenta) => {
  const clase = CLASES.find((x) => x.valor === c.clase)!.texto;
  return clase === c.nombre ? undefined : clase;
};

/** Todas las cuentas, con lo que hay hoy en cada una. */
export function HojaCuentas({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy, abrir } = useFinanzas();
  const p = usePlata();
  const varias = datos.cuentas.length > 1;
  return (
    <Hoja
      titulo="Cuentas"
      subtitulo={varias ? `Entre todas hay ${p.plata(saldo(datos, hoy))} hoy.` : 'Por ahora, toda tu plata está junta.'}
      alCerrar={alCerrar}
      pie={
        varias && (
          <button type="button" className="boton" onClick={() => abrir({ que: 'anotar', tipo: 'traslado' })}>
            Pasar plata de una a otra
          </button>
        )
      }
    >
      {varias ? (
        <ul className="filas">
          {datos.cuentas.map((c) => (
            <li key={c.id}>
              <Fila ficha={<FichaCuenta c={c} />} titulo={c.nombre} nota={queEs(c)} monto={p.plata(saldo(datos, hoy, c.id))} alTocar={() => abrir({ que: 'cuenta', id: c.id })} />
            </li>
          ))}
        </ul>
      ) : (
        <p>Si la separas en efectivo, Nequi, el banco o una tarjeta, sabrás cuánto hay en cada parte. Lo que ya anotaste queda en una cuenta que se llama Principal.</p>
      )}
      <BotonNuevo alTocar={() => abrir({ que: 'editar-cuenta' })}>Nueva cuenta</BotonNuevo>
      {!varias && (
        <BotonNuevo icono="lapiz" alTocar={() => abrir({ que: 'saldo', cuenta: PRINCIPAL })}>
          Corregir cuánto tengo hoy
        </BotonNuevo>
      )}
    </Hoja>
  );
}

/** Una cuenta: lo que hay y lo último que se movió. */
export function HojaCuenta({ cuenta: c, alCerrar }: { cuenta: Cuenta; alCerrar: () => void }) {
  const { datos, hoy, mes, alCambiarMes, abrir, ver } = useFinanzas();
  const suyos = ordenar(filtrar(datos, { ...SIN_FILTRO, cuenta: c.id }));
  // Los demás se ven en Movimientos, que va por meses: en el que se está viendo o, si ahí no hay, en el último que tuvo.
  const conAlgo = suyos.some((r) => r.fecha.startsWith(mes)) ? mes : mesDe(suyos[0]?.fecha ?? hoy);
  const hay = saldo(datos, hoy, c.id);
  const otras = datos.cuentas.filter((x) => x.id !== c.id);
  const debe = c.clase === 'tarjeta' && hay < 0;
  /** Una tarjeta se paga con la plata de otra cuenta. A las demás se les saca. */
  const pasar = debe
    ? { texto: 'Pagar la tarjeta', como: { cuenta: (otras.find((x) => x.clase !== 'tarjeta') ?? otras[0])?.id, a: c.id, monto: -hay } }
    : { texto: 'Pasar plata', como: { cuenta: c.id } };
  return (
    <Hoja
      titulo={c.nombre}
      alCerrar={alCerrar}
      cabeza={<CabezaDetalle ficha={<FichaCuenta c={c} />} titulo={c.nombre} nota={queEs(c)} etiqueta={`Cambiar ${c.nombre}`} alCambiar={() => abrir({ que: 'editar-cuenta', id: c.id })} />}
      pie={
        <div className="pie-fila">
          <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'saldo', cuenta: c.id })}>
            Corregir saldo
          </button>
          {otras.length > 0 && (
            <button type="button" className={debe ? 'boton' : 'boton boton-suave'} onClick={() => abrir({ que: 'anotar', tipo: 'traslado', como: pasar.como })}>
              {pasar.texto}
            </button>
          )}
        </div>
      }
    >
      <div>
        <p className="suave">{debe ? 'Debes hoy' : 'Hay hoy'}</p>
        <Grande valor={debe ? -hay : hay} tope="2.25rem" />
      </div>
      <div>
        <h3>Últimos movimientos</h3>
        {suyos.length === 0 ? (
          <Vacio>Todavía no hay nada en esta cuenta.</Vacio>
        ) : (
          <ul className="filas">
            {suyos.slice(0, 6).map((r) => (
              <FilaRenglon key={r.id} r={r} cuando={fechaCercana(r.fecha, hoy)} cuenta={c.id} />
            ))}
          </ul>
        )}
        {suyos.length > 6 && (
          <button
            type="button"
            className="enlace"
            onClick={() => {
              alCerrar();
              alCambiarMes(conAlgo);
              ver({ cuenta: c.id });
            }}
          >
            Ver los de {mesEnFrase(conAlgo, hoy)}
          </button>
        )}
      </div>
    </Hoja>
  );
}

/** Crear una cuenta, o cambiarle el nombre y la clase. */
export function HojaEditarCuenta({ cuenta: c, alCerrar }: { cuenta?: Cuenta; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useFinanzas();
  const p = usePlata();
  const [id] = useState(() => c?.id ?? nuevoId());
  const [nombre, setNombre] = useState(c?.nombre ?? '');
  const [clase, setClase] = useState<ClaseCuenta>(c?.clase ?? 'banco');
  const [hay, setHay] = useState(0);
  const [error, setError] = useState('');
  const [quitando, setQuitando] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const otras = datos.cuentas.filter((x) => x.id !== id);
  const [destino, setDestino] = useState(otras[0]?.id ?? '');

  const debe = clase === 'tarjeta';
  const preguntar = !c && hay > 0 && datos.movimientos.length + datos.traslados.length > 0;
  const tiene = saldo(datos, hoy);
  const hayEn = (x: string) => saldo(datos, hoy, x);
  /** Las cuentas de donde pudo salir esa plata: la principal y, si no le alcanza, la que más tenga */
  const deDonde = datos.cuentas.length ? otras.filter((x) => x.clase !== 'tarjeta' || x.id === PRINCIPAL) : [{ id: PRINCIPAL, nombre: 'Principal' }];
  const [escogida, setEscogida] = useState('');
  const origen = escogida || (hayEn(PRINCIPAL) >= hay ? PRINCIPAL : deDonde.toSorted((a, b) => hayEn(b.id) - hayEn(a.id))[0].id);
  // Si no lo ha dicho: lo que se separa ya era parte de lo que tiene, si alcanza. Lo que debe en una tarjeta, no.
  const [dijo, setDijo] = useState<boolean>();
  const yaEstaba = preguntar && (dijo ?? (!debe && hay <= hayEn(origen)));

  const guardar = async () => {
    const n = limpiar(nombre);
    if (!n || existeCuenta(datos, n, id)) {
      setError(n ? 'Ya tienes una cuenta con ese nombre.' : 'Ponle un nombre.');
      return campo.current?.focus();
    }
    const ok = await cambiar(
      (d) => {
        const con = ponerCuenta(d, { id, nombre: n, clase });
        return c || !hay ? con : ajustarSaldo(con, id, debe ? -hay : hay, hoy, yaEstaba ? origen : FUERA);
      },
      c ? 'Cambios guardados' : 'Cuenta creada',
    );
    if (ok) alCerrar();
  };

  return (
    <Hoja
      titulo={c ? 'Cambiar cuenta' : 'Nueva cuenta'}
      alCerrar={alCerrar}
      foco={c ? undefined : campo}
      aMedias={nombre !== (c?.nombre ?? '') || hay > 0}
      pie={<Pie texto={c ? 'Guardar cambios' : 'Crear cuenta'} alGuardar={guardar} eliminar={c && otras.length ? { etiqueta: 'Quitar esta cuenta', accion: () => setQuitando(true) } : undefined} />}
    >
      <CampoTexto
        etiqueta="Nombre"
        campo={campo}
        valor={nombre}
        alCambiar={(v) => {
          setNombre(v);
          setError('');
        }}
        maximo={LARGO.cuenta}
        ejemplo="Nequi"
        error={error}
      />
      <CampoLista etiqueta="Qué es" opciones={CLASES} valor={clase} alCambiar={setClase} />
      {!c && (
        <CampoMonto
          etiqueta={debe ? 'Cuánto debes hoy (opcional)' : 'Cuánto hay hoy (opcional)'}
          valor={hay}
          alCambiar={setHay}
          ayuda="No cuenta como ingreso ni como gasto: es solo de dónde se empieza."
        />
      )}
      {preguntar && (
        <label className="interruptor aparece">
          <span>
            {debe ? 'Ya anoté esas compras' : 'Ya está en lo que tengo hoy'}
            <small>
              {!yaEstaba
                ? `Lo que tienes hoy pasa de ${p.plata(tiene)} a ${p.plata(debe ? tiene - hay : tiene + hay)}.`
                : `Lo que tienes hoy no cambia: en ${deDonde.find((x) => x.id === origen)!.nombre} quedan ${p.plata(hayEn(origen) + (debe ? hay : -hay))}.`}
            </small>
          </span>
          <input type="checkbox" role="switch" checked={yaEstaba} onChange={(e) => setDijo(e.target.checked)} />
        </label>
      )}
      {yaEstaba && deDonde.length > 1 && (
        <CampoLista
          etiqueta={debe ? 'En qué cuenta las anotaste' : 'De qué cuenta sale'}
          opciones={deDonde.map((x) => ({ valor: x.id, texto: x.nombre }))}
          valor={origen}
          alCambiar={setEscogida}
        />
      )}
      {quitando && c && (
        <Confirmar
          titulo={`Quitar ${c.nombre}`}
          accion="Quitar la cuenta"
          peligro
          alAceptar={async () => (await cambiar((d) => unirCuentas(d, c.id, destino), `Quitaste ${c.nombre}`)) && setQuitando(false)}
          alCerrar={() => setQuitando(false)}
        >
          <p>Todo lo suyo, con lo que hay en ella, pasa a otra cuenta. No se pierde nada.</p>
          <CampoLista etiqueta="Pasarlo a" opciones={otras.map((x) => ({ valor: x.id, texto: x.nombre }))} valor={destino} alCambiar={setDestino} />
        </Confirmar>
      )}
    </Hoja>
  );
}

/** Poner el saldo de verdad. La diferencia queda como un ajuste. */
export function HojaSaldo({ cuenta, alCerrar }: { cuenta: string; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useFinanzas();
  const p = usePlata();
  const c = datos.cuentas.length > 1 ? datos.cuentas.find((x) => x.id === cuenta) : undefined;
  const debe = c?.clase === 'tarjeta';
  const dice = saldo(datos, hoy, cuenta);
  return (
    <HojaMonto
      titulo={debe ? '¿Cuánto debes hoy?' : '¿Cuánta plata tienes hoy?'}
      subtitulo={
        <>
          {c ? `En ${c.nombre}, según` : 'Según'} lo que has anotado, {debe ? 'debes' : 'hay'} {p.plata(debe ? -dice : dice)}.
        </>
      }
      etiqueta="Lo que hay, en pesos"
      inicial={Math.max(0, debe ? -dice : dice)}
      accion="Guardar saldo"
      revisar={() => ''}
      alGuardar={async (monto) => (await cambiar((d) => ajustarSaldo(d, cuenta, debe ? -monto : monto, hoy), 'Saldo corregido')) && alCerrar()}
      alCerrar={alCerrar}
    >
      <p className="ayuda">La diferencia queda anotada como un ajuste. No cuenta como gasto ni como ingreso.</p>
    </HojaMonto>
  );
}
