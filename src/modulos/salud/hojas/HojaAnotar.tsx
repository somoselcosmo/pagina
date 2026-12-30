/* La moneda de anotar: lo que me moví o lo que dormí. También corrige una de las dos. */
import { useState, type ReactNode } from 'react';
import Hoja from '../../../piezas/Hoja';
import Segmento from '../../../piezas/Segmento';
import { useSalud, type HojaSalud } from '../contexto';
import { useLaNoche } from './laNoche';
import { useLoQueHice } from './loQueHice';

type De = Extract<HojaSalud, { que: 'anotar' | 'noche' }>;
/** Lo que pone cada una en la misma hoja. */
export interface UnaHoja {
  titulo: string;
  subtitulo?: string;
  aMedias: boolean;
  /** Para volver a lo que se dejó sin guardar */
  borrador: De;
  pie: ReactNode;
  campos: ReactNode;
}
const CUAL = [
  { valor: 'anotar', texto: 'Me moví' },
  { valor: 'noche', texto: 'Dormí' },
] as const;

export default function HojaAnotar({ de, alCerrar }: { de: De; alCerrar: () => void }) {
  const { dejar } = useSalud();
  const [cual, setCual] = useState(de.que);
  const hice = useLoQueHice(de.que === 'anotar' ? de : {}, alCerrar);
  const noche = useLaNoche(de.que === 'noche' ? de : {}, alCerrar);
  const es = cual === 'noche' ? noche : hice;
  const lasDos = de.que === 'anotar' ? !de.id && !de.fecha && !de.cronometro : !!de.conMovi;
  const cerrar = () => {
    if (es.aMedias) dejar(es.borrador.que === 'noche' && lasDos ? { ...es.borrador, conMovi: true } : es.borrador);
    alCerrar();
  };
  return (
    <Hoja titulo={es.titulo} subtitulo={es.subtitulo} clase="modulo-salud sa-letra" alCerrar={cerrar} aMedias={es.aMedias} pie={es.pie}>
      {lasDos && <Segmento etiqueta="Qué anotar" valor={cual} alCambiar={setCual} opciones={CUAL} />}
      {es.campos}
    </Hoja>
  );
}
