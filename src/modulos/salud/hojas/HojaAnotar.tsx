/* La hoja de una sola cosa: lo que se hizo un día, o una noche. */
import type { ReactNode } from 'react';
import Hoja from '../../../piezas/Hoja';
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

export default function HojaAnotar({ de, alCerrar }: { de: De; alCerrar: () => void }) {
  return de.que === 'noche' ? <LaNoche {...de} alCerrar={alCerrar} /> : <LoQueHice {...de} alCerrar={alCerrar} />;
}
type Con<T> = T & { alCerrar: () => void };
const LoQueHice = ({ alCerrar, ...de }: Con<Extract<De, { que: 'anotar' }>>) => <Una es={useLoQueHice(de, alCerrar)} alCerrar={alCerrar} />;
const LaNoche = ({ alCerrar, ...de }: Con<Extract<De, { que: 'noche' }>>) => <Una es={useLaNoche(de, alCerrar)} alCerrar={alCerrar} />;

function Una({ es, alCerrar }: { es: UnaHoja; alCerrar: () => void }) {
  const { dejar } = useSalud();
  const cerrar = () => {
    if (es.aMedias) dejar(es.borrador);
    alCerrar();
  };
  return (
    <Hoja titulo={es.titulo} subtitulo={es.subtitulo} clase="modulo-salud sa-letra" alCerrar={cerrar} aMedias={es.aMedias} pie={es.pie}>
      {es.campos}
    </Hoja>
  );
}
