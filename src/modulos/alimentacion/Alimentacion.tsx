import { useEffect, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { useSaliendo } from '../../base/movimiento';
import { volverA } from '../../base/pantalla';
import { useColoresDe } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import Agregar from './Agregar';
import Ajustes from './Ajustes';
import BarraNavegacion, { type Pestana } from './BarraNavegacion';
import { deRegistro } from './base';
import Bienvenida from './Bienvenida';
import { nuevoRegistro } from './cambios';
import { comidaSugerida, metaDe } from './cuentas';
import { alimentacion } from './datos';
import DetalleAlimento from './DetalleAlimento';
import Hoy from './Hoy';
import Progreso from './Progreso';
import type { Comida } from './tipos';
import { useCambios } from './useCambios';

/** «Agregar» entra encima del diario. */
export type VistaAlimentacion = Pestana | 'agregar';

/** La barra de arriba del celular va del color del fondo. Son los de alimentacion.css. */
const BARRA = { claro: '#F3F6E6', oscuro: '#11170D' };

interface Props {
  vista: VistaAlimentacion;
  alCambiarVista: (v: VistaAlimentacion) => void;
  alSalir: () => void;
  alTraer: () => void;
}

export default function Alimentacion({ vista, alCambiarVista, alSalir, alTraer }: Props) {
  const datos = useCajon(alimentacion);
  const hoy = useHoy();
  const { cambiarRegistro, quitarRegistro } = useCambios(datos, hoy);
  const [fecha, setFecha] = useState(hoy);
  const [comida, setComida] = useState<Comida>(() => comidaSugerida(datos, hoy, hoy, new Date().getHours()));
  /** El registro del diario que se tocó, por id: así la hoja siempre muestra lo último guardado */
  const [tocado, setTocado] = useState('');
  const [completando, setCompletando] = useState(false);
  useColoresDe('alimentacion', BARRA);

  // A medianoche el diario pasa al día nuevo, menos si se estaba viendo otro día o se está anotando.
  const [hoyDeAntes, setHoyDeAntes] = useState(hoy);
  if (hoyDeAntes !== hoy) {
    setHoyDeAntes(hoy);
    if (fecha === hoyDeAntes && vista !== 'agregar') setFecha(hoy);
  }

  // Mientras se agrega, el diario de atrás no cambia: al volver, ya a la vista, se llena el aguacate.
  const tapado = vista === 'agregar';
  const destapando = useSaliendo(tapado);
  const quieto = useRef(datos);
  if (!tapado && !destapando) quieto.current = datos;

  // Al volver, el foco queda en el botón con el que se abrió.
  const boton = useRef<Element | null>(null);
  useEffect(() => {
    if (vista !== 'agregar') volverA(boton.current);
    boton.current = null;
  }, [vista]);
  /** Cada vez que se abre «Agregar» empieza de nuevo, aunque la anterior todavía vaya de salida. */
  const [vez, setVez] = useState(0);

  if (!datos.permiso || completando) {
    return (
      <Bienvenida
        datos={datos}
        hoy={hoy}
        soloMeta={!!datos.permiso}
        alTerminar={() => setCompletando(false)}
        alSalir={completando ? () => setCompletando(false) : alSalir}
        alTraer={alTraer}
      />
    );
  }

  const irAAgregar = (dia: string, c = comidaSugerida(datos, dia, hoy, new Date().getHours())) => {
    boton.current = document.activeElement;
    setFecha(dia);
    setComida(c);
    setVez(vez + 1);
    alCambiarVista('agregar');
  };
  const pestana = vista === 'agregar' ? 'diario' : vista;
  const registro = datos.registros.find((r) => r.id === tocado);
  const cerrar = () => setTocado('');

  return (
    <div className="av">
      <main className="av-contenido" key={pestana} inert={tapado}>
        {pestana === 'diario' && (
          <Hoy
            datos={quieto.current}
            hoy={hoy}
            fecha={fecha}
            alCambiarFecha={setFecha}
            alAgregar={(c) => irAAgregar(fecha, c)}
            alTocar={(r) => setTocado(r.id)}
            alPonerMeta={() => alCambiarVista('opciones')}
            alSalir={alSalir}
          />
        )}
        {pestana === 'progreso' && <Progreso datos={datos} hoy={hoy} alAnotar={() => irAAgregar(hoy)} alSalir={alSalir} />}
        {pestana === 'opciones' && <Ajustes datos={datos} hoy={hoy} alCompletar={() => setCompletando(true)} alSalir={alSalir} alTraer={alTraer} />}
      </main>

      <BarraNavegacion
        actual={pestana}
        tapada={tapado}
        alCambiar={(p) => {
          if (p === 'diario') setFecha(hoy);
          alCambiarVista(p);
        }}
      />

      {(tapado || destapando) && (
        <Agregar
          key={vez}
          datos={datos}
          hoy={hoy}
          fecha={fecha}
          comida={comida}
          saliendo={destapando}
          alCambiarComida={setComida}
          alCerrar={() => alCambiarVista('diario')}
        />
      )}

      {registro && (
        <DetalleAlimento
          key={registro.id}
          alimento={deRegistro(datos, registro)}
          comida={registro.comida}
          metaKcal={metaDe(datos, hoy)?.kcal ?? null}
          registro={registro}
          alConfirmar={async (porcion, cantidad, c) => {
            if (await cambiarRegistro(registro, nuevoRegistro(deRegistro(datos, registro), registro.fecha, c, porcion, cantidad, registro.id))) cerrar();
          }}
          alQuitar={async () => {
            if (await quitarRegistro(registro)) cerrar();
          }}
          alCerrar={cerrar}
        />
      )}
    </div>
  );
}
