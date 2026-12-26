import { useState } from 'react';
import { ajustes } from '../../../base/ajustes';
import { useCajon } from '../../../base/cajon';
import { nuevoId } from '../../../base/formato';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { terminar } from '../cambios';
import { useEstanteria, type DeTerminar } from '../contexto';
import { SIN_FILTRO } from '../cuentas';
import { lo } from '../textos';
import { TOPE, type Cosa } from '../tipos';
import Parecio from './Parecio';
import { Dato } from './Partes';

/** Se acabó: qué tal, y qué dejó. */
export default function HojaTerminar({ x, borrador, alCerrar }: { x: Cosa; borrador?: DeTerminar; alCerrar: () => void }) {
  const { hoy, cambiar, cerrarTodo, dejar, setFiltro, ir } = useEstanteria();
  const conAlmanaque = useCajon(ajustes).modulos.includes('almanaque');
  const [parecio, setParecio] = useState(borrador?.parecio ?? 'gusto');
  const [dejo, setDejo] = useState(borrador?.dejo ?? '');
  const aMedias = parecio !== 'gusto' || !!dejo.trim();
  const cerrar = () => {
    if (aMedias) dejar({ que: 'terminar', id: x.id, borrador: { parecio, dejo } });
    alCerrar();
  };
  const guardar = async () => {
    if (!(await cambiar((d) => terminar(d, x.id, { id: nuevoId(), fecha: hoy, parecio, dejo }), 'Ya está en su repisa', x.id))) return;
    setFiltro(SIN_FILTRO);
    cerrarTodo();
    ir('estante');
  };
  return (
    <Hoja
      titulo="¿Cómo te pareció?"
      subtitulo={x.titulo}
      clase="modulo-estanteria"
      alCerrar={cerrar}
      aMedias={aMedias}
      pie={
        <button type="button" className="boton" onClick={guardar}>
          Poner{lo(x)} en su repisa
        </button>
      }
    >
      <Parecio valor={parecio} alCambiar={setParecio} />
      <CampoTexto etiqueta="¿Qué te dejó? Si quieres" valor={dejo} alCambiar={setDejo} maximo={TOPE.dejo} ejemplo="Una frase, para acordarte" />
      {conAlmanaque && (
        <Dato icono={<Icono nombre="hoja" tamano={22} />}>
          <p>En El almanaque sale por detrás de la hoja de hoy.</p>
        </Dato>
      )}
    </Hoja>
  );
}
