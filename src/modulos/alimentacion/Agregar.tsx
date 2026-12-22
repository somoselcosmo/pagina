import { cuantos } from '../../base/formato';
import Segmento from '../../piezas/Segmento';
import { resumenDia } from './cuentas';
import ListaAlimentos, { type FiltroAlimentos } from './ListaAlimentos';
import { redondo } from './porciones';
import { COMIDAS, nombreComida, type Alimento, type Comida, type DatosAlimentacion } from './tipos';

const OPCIONES = COMIDAS.map((c) => ({ valor: c.id, texto: c.nombre }));

interface Props {
  datos: DatosAlimentacion;
  fecha: string;
  comida: Comida;
  alCambiarComida: (c: Comida) => void;
  busqueda: string;
  alBuscar: (t: string) => void;
  filtro: FiltroAlimentos;
  alFiltrar: (f: FiltroAlimentos) => void;
  alAbrir: (a: Alimento) => void;
  alSumar: (a: Alimento) => void;
  alCrear: (nombre: string) => void;
  alTerminar: () => void;
}

/** Anotar lo que se comió: escoger la comida, buscar y tocar «+». */
export default function Agregar({ datos, fecha, comida, alCambiarComida, alTerminar, ...lista }: Props) {
  const { registros, total } = resumenDia(datos, fecha).comidas.find((c) => c.comida === comida)!;
  return (
    <>
      <ListaAlimentos
        datos={datos}
        {...lista}
        arriba={<Segmento etiqueta="En qué comida" opciones={OPCIONES} valor={comida} alCambiar={alCambiarComida} />}
      />
      <footer className="pie-agregar">
        <p aria-live="polite">
          <strong>{nombreComida(comida)}</strong>
          <span>{registros.length ? `${cuantos(registros.length, 'alimento', 'alimentos')}, ${redondo(total.kcal)} kcal` : 'Nada todavía'}</span>
        </p>
        <button type="button" className="boton" onClick={alTerminar}>
          Listo
        </button>
      </footer>
    </>
  );
}
