import type { ReactNode } from 'react';
import Icono from '../../piezas/Icono';
import { usePlata } from '../../piezas/plata';
import Seccion from '../../piezas/Seccion';
import { aspecto, type Color } from './categorias';
import { useFinanzas } from './contexto';
import { avanceMeta, deudasDe } from './cuentas';
import { proximoPago } from './fijos';
import { cuandoToca } from './frases';
import { FaltaMeta } from './hojas/HojasMeta';
import Anillo from './piezas/Anillo';
import Dibujo, { type NombreDibujo } from './piezas/Dibujo';
import { BotonNuevo, Estado, Vacio } from './piezas/partes';
import type { TipoDeuda } from './tipos';

export default function Metas() {
  const { datos, hoy, abrir } = useFinanzas();
  const p = usePlata();
  const ahorrado = datos.metas.reduce((t, m) => t + avanceMeta(m, hoy).ahorrado, 0);
  return (
    <>
      <Seccion titulo="Metas de ahorro">
        {datos.metas.length === 0 && <Vacio>Pon una meta, como un viaje o un fondo para emergencias, y ve anotando lo que apartas.</Vacio>}
        {datos.metas.length > 1 && (
          <p className="total-limites">
            Entre todas llevas <b>{p.plata(ahorrado)}</b>.
          </p>
        )}
        {datos.metas.length > 0 && (
          <ul className="filas avances">
            {datos.metas.map((m) => {
              const a = avanceMeta(m, hoy);
              return (
                <Avance
                  key={m.id}
                  nombre={m.nombre}
                  parte={a.parte}
                  {...aspecto(m.nombre, m)}
                  cifras={
                    <>
                      <b>{p.plata(a.ahorrado)}</b> <span>de {p.plata(m.objetivo)}</span>
                    </>
                  }
                  alTocar={() => abrir({ que: 'meta', id: m.id })}
                  boton={!a.cumplida && { etiqueta: `Aportar a ${m.nombre}`, accion: () => abrir({ que: 'aporte', id: m.id }) }}
                >
                  <FaltaMeta m={m} />
                </Avance>
              );
            })}
          </ul>
        )}
        <BotonNuevo alTocar={() => abrir({ que: 'editar-meta' })}>Nueva meta</BotonNuevo>
      </Seccion>

      <Seccion titulo="Deudas y préstamos">
        {datos.deudas.length === 0 && <Vacio>Lleva la cuenta de lo que debes, de lo que te deben y de cada pago.</Vacio>}
        <Lado tipo="debo" titulo="Lo que debo" icono="tarjeta" color="rojo" />
        <Lado tipo="medeben" titulo="Lo que me deben" icono="persona" color="turquesa" />
        <BotonNuevo alTocar={() => abrir({ que: 'editar-deuda' })}>Nueva deuda</BotonNuevo>
      </Seccion>
    </>
  );
}

function Lado({ tipo, titulo, icono, color }: { tipo: TipoDeuda; titulo: string; icono: NombreDibujo; color: Color }) {
  const { datos, hoy, abrir } = useFinanzas();
  const p = usePlata();
  const { lista, pendiente } = deudasDe(datos, tipo);
  if (!lista.length) return null;
  return (
    <div>
      <h3 className="lado">
        <span>{titulo}</span>
        {lista.length > 1 && <span>{pendiente > 0 ? `Faltan ${p.plata(pendiente)}` : 'Todo pagado'}</span>}
      </h3>
      <ul className="filas avances">
        {lista.map(({ deuda: d, avance: a }) => {
          const pago = proximoPago(d, hoy);
          return (
            <Avance
              key={d.id}
              nombre={d.nombre}
              parte={a.parte}
              icono={icono}
              color={color}
              cifras={
                <>
                  <b>{p.plata(a.pagado)}</b> <span>de {p.plata(d.monto)}</span>
                </>
              }
              alTocar={() => abrir({ que: 'deuda', id: d.id })}
              boton={!a.pagada && { etiqueta: `Anotar un pago de ${d.nombre}`, accion: () => abrir({ que: 'pago', id: d.id }) }}
            >
              {a.pagada ? <Estado estado="bien">Pagada</Estado> : `Faltan ${p.plata(a.falta)}`}
              {pago && (
                <span className={pago < hoy ? 'atrasado' : undefined}>
                  {d.cuota ? `Cuota de ${p.plata(Math.min(d.cuota, a.falta))}` : 'Próximo pago'}: {cuandoToca(pago, hoy).toLocaleLowerCase('es')}
                </span>
              )}
            </Avance>
          );
        })}
      </ul>
    </div>
  );
}

interface PropsAvance {
  nombre: string;
  parte: number;
  icono: NombreDibujo | '';
  color: Color;
  cifras: ReactNode;
  children: ReactNode;
  alTocar: () => void;
  boton: { etiqueta: string; accion: () => void } | false;
}

/** Una meta o una deuda: su anillo se va cerrando, y el botón de al lado es lo que más se hace con ella. */
function Avance({ nombre, parte, icono, color, cifras, children, alTocar, boton }: PropsAvance) {
  return (
    <li className="con-boton" data-color={color}>
      <button type="button" className="fila avance-datos" onClick={alTocar}>
        <Anillo parte={parte}>{icono ? <Dibujo nombre={icono} tamano={24} /> : <b>{[...nombre][0]?.toLocaleUpperCase('es')}</b>}</Anillo>
        <span className="fila-texto">
          <span className="fila-titulo">{nombre}</span>
          <span className="avance-detalle">{cifras}</span>
          <span className="avance-detalle avance-falta">{children}</span>
        </span>
      </button>
      {boton && (
        <button type="button" className="boton-mas" onClick={boton.accion} aria-label={boton.etiqueta}>
          <Icono nombre="mas" tamano={22} grosor={2.4} />
        </button>
      )}
    </li>
  );
}
