import { useState } from 'react';
import { ajustes } from '../../base/ajustes';
import { descargar } from '../../base/archivos';
import { useCajon } from '../../base/cajon';
import { borrarPeso } from '../../base/copia';
import { useAviso, useGuardar } from '../../piezas/avisos';
import Confirmar from '../../piezas/Confirmar';
import Icono from '../../piezas/Icono';
import { ALIMENTOS } from './base';
import { metasDe } from './cambios';
import { metaAgua, metaDe, VASO } from './cuentas';
import { alimentacion } from './datos';
import { csvDiario, csvPesos } from './excel';
import HojaBorrar from './HojaBorrar';
import type { Abrir } from './hojas';
import { tienePeso } from './leer';
import { redondo } from './porciones';
import type { DatosAlimentacion } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  abrir: Abrir;
  alTraer: () => void;
  alVerAlimentos: () => void;
}

export default function Opciones({ datos, hoy, abrir, alTraer, alVerAlimentos }: Props) {
  const [borrando, setBorrando] = useState<'todo' | 'peso' | null>(null);
  const guardar = useGuardar();
  const avisar = useAviso();
  const { nombre } = useCajon(ajustes);
  const meta = metaDe(datos, hoy);
  const hayPesos = Object.keys(datos.pesos).length > 0;

  const bajar = (que: 'diario' | 'pesos') => {
    const nombre = `${que}-${hoy}.csv`;
    descargar(nombre, que === 'diario' ? csvDiario(datos.registros) : csvPesos(datos.pesos), 'text/csv;charset=utf-8');
    avisar({ texto: `Tabla guardada en Descargas: ${nombre}` });
  };
  const quitarElPeso = async () => {
    const eran = metasDe(datos);
    const ok = await guardar(() => borrarPeso(hoy), {
      texto: 'Peso y datos del cuerpo borrados',
      deshacer: () => alimentacion.cambiar((d) => ({ ...d, ...eran })),
    });
    if (ok) setBorrando(null);
  };

  return (
    <>
      <section className="panel" aria-label="Tú">
        <ul className="filas">
          <li>
            <FilaCambiar titulo="Tu nombre" nota={nombre || 'Para saludarte en el diario, si quieres'} alTocar={() => abrir({ que: 'nombre' })} />
          </li>
        </ul>
      </section>

      <section className="panel">
        <h2>Metas</h2>
        <ul className="filas">
          <li>
            <FilaCambiar titulo="Calorías" nota={meta ? `${redondo(meta.kcal)} kcal al día${meta.aMano ? '' : ', según tus datos'}` : 'Sin meta'} alTocar={() => abrir({ que: 'meta' })} />
          </li>
          <li>
            <FilaCambiar titulo="Agua" nota={`${redondo(metaAgua(datos, hoy) / VASO)} vasos al día`} alTocar={() => abrir({ que: 'meta-agua' })} />
          </li>
        </ul>
      </section>

      <section className="panel">
        <h2>Suplementos</h2>
        {datos.suplementos.length ? (
          <ul className="filas">
            {datos.suplementos.map((s) => (
              <li key={s.id}>
                <FilaCambiar titulo={s.nombre} nota={s.cantidad} alTocar={() => abrir({ que: 'suplemento', id: s.id })} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="suave">Los que agregues salen al final del diario, para marcarlos cada día.</p>
        )}
        <button type="button" className="boton boton-suave boton-con-icono" onClick={() => abrir({ que: 'suplemento' })}>
          <Icono nombre="mas" tamano={20} /> Agregar un suplemento
        </button>
      </section>

      <section className="panel">
        <h2>Alimentos</h2>
        <p>Los {redondo(ALIMENTOS.length)} de la app, con su fuente, y los que tú creas.</p>
        <button type="button" className="boton boton-suave boton-con-icono" onClick={alVerAlimentos}>
          <Icono nombre="buscar" tamano={20} /> Ver la lista de alimentos
        </button>
      </section>

      <section className="panel">
        <h2>Tabla para Excel</h2>
        <p>Un archivo que se abre en Excel o en Hojas de cálculo.</p>
        <button type="button" className="boton boton-suave boton-con-icono" onClick={() => bajar('diario')} disabled={datos.registros.length === 0}>
          <Icono nombre="tabla" tamano={20} /> Descargar mi diario
        </button>
        {hayPesos && (
          <button type="button" className="boton boton-suave boton-con-icono" onClick={() => bajar('pesos')}>
            <Icono nombre="tabla" tamano={20} /> Descargar mis pesos
          </button>
        )}
      </section>

      <section className="panel">
        <h2>Datos</h2>
        <button type="button" className="boton boton-suave boton-con-icono" onClick={alTraer}>
          <Icono nombre="traer" tamano={20} /> Traer datos de Avocado
        </button>
        {tienePeso(datos) && (
          <button type="button" className="boton boton-suave boton-con-icono texto-peligro" onClick={() => setBorrando('peso')}>
            <Icono nombre="basura" tamano={20} /> Borrar mi peso
          </button>
        )}
        <button type="button" className="boton boton-suave boton-con-icono texto-peligro" onClick={() => setBorrando('todo')}>
          <Icono nombre="basura" tamano={20} /> Borrar los datos de Alimentación
        </button>
      </section>

      <p className="pie-pagina">Las calorías son aproximadas y la meta es una estimación: no reemplazan a un profesional de la salud.</p>

      {borrando === 'todo' && <HojaBorrar alCerrar={() => setBorrando(null)} />}
      {borrando === 'peso' && (
        <Confirmar titulo="Borrar mi peso" accion="Borrar mi peso" peligro alAceptar={quitarElPeso} alCerrar={() => setBorrando(null)}>
          <p>
            Se borran de este celular {hayPesos ? 'los pesos que anotaste' : 'tu peso'}
            {datos.cuerpo && ', tu estatura, tu sexo y tu fecha de nacimiento'}. También quitas el permiso para guardarlos.
          </p>
          <p>Tu diario no cambia{meta && `, y tu meta se queda en ${redondo(meta.kcal)} kcal`}.</p>
        </Confirmar>
      )}
    </>
  );
}

/** Un renglón que se toca para cambiarlo: por eso lleva el lápiz. */
function FilaCambiar({ titulo, nota, alTocar }: { titulo: string; nota: string; alTocar: () => void }) {
  return (
    <button type="button" className="fila" onClick={alTocar}>
      <span className="fila-texto">
        <span className="fila-titulo">{titulo}</span>
        {nota && <span className="fila-nota">{nota}</span>}
      </span>
      <Icono nombre="lapiz" tamano={20} />
    </button>
  );
}
