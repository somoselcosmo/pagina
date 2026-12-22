import { useRef, useState } from 'react';
import { leerDecimal, paraCampo } from '../../base/formato';
import Casilla from '../../piezas/Casilla';
import Contador from '../../piezas/Contador';
import EscogerFecha from '../../piezas/EscogerFecha';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';
import { listaPesos, pesoDe } from './cuentas';
import { FALTA_PERMISO, TextoPermisoPeso } from './Permiso';
import { decimal } from './porciones';
import { dentro, LIMITES, type DatosAlimentacion } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  fecha: string;
  alGuardar: (fecha: string, kg: number) => void;
  alBorrar: (fecha: string) => void;
  alCerrar: () => void;
}

/** Anotar el peso de un día, o cambiar uno que ya estaba. */
export default function HojaPeso({ datos, hoy, fecha: inicial, alGuardar, alBorrar, alCerrar }: Props) {
  /** Lo que ya tiene ese día o, si no, el último peso hasta entonces: casi siempre cambia poco. */
  const sugerido = (f: string) => {
    const kg = datos.pesos[f] ?? listaPesos(datos.pesos).findLast((p) => p.fecha <= f)?.kg ?? pesoDe(datos, hoy);
    return kg === null ? '' : paraCampo(kg);
  };
  const [fecha, setFecha] = useState(inicial);
  const [texto, setTexto] = useState(() => sugerido(inicial));
  const [escrito, setEscrito] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState<{ peso?: string; permiso?: string }>({});
  const campo = useRef<HTMLInputElement>(null);
  const casilla = useRef<HTMLInputElement>(null);
  const kg = Math.round(leerDecimal(texto) * 10) / 10;
  const anotado = Object.hasOwn(datos.pesos, fecha) ? datos.pesos[fecha] : null;

  const guardar = () => {
    const e = {
      ...(!dentro(kg, LIMITES.pesoKg) && { peso: 'Escribe tu peso, entre 20 y 400 kg.' }),
      ...(!datos.permisoPeso && !acepta && { permiso: FALTA_PERMISO }),
    };
    setError(e);
    if (e.peso) return campo.current?.focus();
    if (e.permiso) return casilla.current?.focus();
    alGuardar(fecha, kg);
  };

  return (
    <Hoja
      titulo="Tu peso"
      subtitulo="Para comparar bien, pésate en ayunas y más o menos a la misma hora."
      alCerrar={alCerrar}
      aMedias={escrito}
      pie={
        <div className="pie-fila">
          {anotado !== null && (
            <button type="button" className="boton boton-suave boton-solo-icono" onClick={() => alBorrar(fecha)} aria-label="Borrar este peso">
              <Icono nombre="basura" />
            </button>
          )}
          <button type="button" className="boton" onClick={guardar}>
            Guardar peso
          </button>
        </div>
      }
    >
      <EscogerFecha
        fecha={fecha}
        hoy={hoy}
        hasta={hoy}
        alCambiar={(f) => {
          setFecha(f);
          if (!escrito) setTexto(sugerido(f));
        }}
      />
      <Contador
        etiqueta="Peso en kilos"
        campo={campo}
        valor={texto}
        alCambiar={(v) => {
          setTexto(v);
          setEscrito(true);
          setError({});
        }}
        unidad="kilos"
        paso={0.1}
        limites={LIMITES.pesoKg}
        error={error.peso}
      />
      {anotado !== null && escrito && anotado !== kg && <p className="ayuda">Ese día ya tenía {decimal(anotado)} kg: este lo reemplaza.</p>}
      {!datos.permisoPeso && (
        <Casilla
          campo={casilla}
          marcada={acepta}
          alCambiar={(si) => {
            setAcepta(si);
            setError({});
          }}
          error={error.permiso}
        >
          <TextoPermisoPeso />
        </Casilla>
      )}
    </Hoja>
  );
}
