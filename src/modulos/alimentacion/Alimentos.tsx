import Fuentes from './Fuentes';
import type { Abrir } from './hojas';
import ListaAlimentos, { type FiltroAlimentos } from './ListaAlimentos';
import type { DatosAlimentacion } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  busqueda: string;
  alBuscar: (t: string) => void;
  filtro: FiltroAlimentos;
  alFiltrar: (f: FiltroAlimentos) => void;
  abrir: Abrir;
  alCrear: (nombre: string) => void;
}

/** Todos los alimentos, para mirar lo que tiene cada uno y llevar los propios. */
export default function Alimentos({ abrir, ...lista }: Props) {
  return (
    <ListaAlimentos {...lista} alAbrir={(alimento) => abrir({ que: 'alimento', alimento })}>
      <section className="panel" aria-label="De dónde sale la lista">
        <Fuentes />
      </section>
    </ListaAlimentos>
  );
}
