import { useRef, useState } from 'react';
import { leerDecimal, paraCampo, porciento } from '../../base/formato';
import Contador from '../../piezas/Contador';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';
import Segmento from '../../piezas/Segmento';
import { nutrientesDe, type MetaDia } from './cuentas';
import Fuente from './Fuente';
import { Reparto } from './Macros';
import { enPlural, fraccion, gramos as enGramos, redondo } from './porciones';
import { COMIDAS, dentro, fraseComida, LIMITES, type Alimento, type Comida, type Registro } from './tipos';

const OPCIONES = COMIDAS.map((c) => ({ valor: c.id, texto: c.nombre }));
const RAPIDAS = { porcion: [0.5, 1, 1.5, 2], gramos: [50, 100, 150, 200] };

interface Props {
  alimento: Alimento;
  /** Si viene, se está cambiando algo que ya está en el diario */
  registro?: Registro;
  comida: Comida;
  /** Se puede escoger en qué comida queda */
  conComida: boolean;
  meta: MetaDia | null;
  alGuardar: (porcion: string, cantidad: number, comida: Comida) => void;
  alQuitar?: () => void;
  /** Solo en los alimentos propios */
  alCambiarAlimento?: () => void;
  alBorrarAlimento?: () => void;
  alCerrar: () => void;
}

/** Cuánto se comió de un alimento, y lo que aporta. */
export default function HojaAlimento({
  alimento: a, registro: r, comida: comidaInicial, conComida, meta, alGuardar, alQuitar, alCambiarAlimento, alBorrarAlimento, alCerrar,
}: Props) {
  const primera = a.porciones[0]?.nombre ?? 'g';
  const [escogida, setPorcion] = useState(r?.porcion ?? primera);
  const [texto, setTexto] = useState(paraCampo(r?.cantidad ?? (primera === 'g' ? 100 : 1)));
  const [comida, setComida] = useState(comidaInicial);
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);

  // Si se acaba de cambiar el alimento, la porción escogida pudo dejar de existir.
  const porcion = escogida === 'g' || a.porciones.some((p) => p.nombre === escogida) ? escogida : primera;
  const porGramos = porcion === 'g';
  const cantidad = leerDecimal(texto);
  const pesoPorcion = porGramos ? 1 : a.porciones.find((p) => p.nombre === porcion)!.gramos;
  const limites = porGramos ? LIMITES.gramos : LIMITES.porciones;
  const sirve = dentro(cantidad, limites);
  const peso = sirve ? cantidad * pesoPorcion : 0;
  const n = nutrientesDe(a, peso);

  const escribir = (t: string) => {
    setTexto(t);
    setError('');
  };
  /** Al cambiar de porción se conserva lo que se está sirviendo, redondeado a cuartos. */
  const cambiarPorcion = (nueva: string) => {
    if (nueva === porcion) return;
    if (nueva === 'g') escribir(paraCampo(Math.round(peso) || 100));
    else if (porGramos && peso) {
      const cuartos = Math.round((peso / a.porciones.find((p) => p.nombre === nueva)!.gramos) * 4) / 4;
      escribir(paraCampo(Math.min(LIMITES.porciones[1], Math.max(LIMITES.porciones[0], cuartos))));
    } else escribir('1');
    setPorcion(nueva);
  };
  const guardar = () => {
    if (sirve) return alGuardar(porcion, cantidad, comida);
    setError(cantidad > limites[1] ? `Lo máximo es ${porGramos ? '5.000 gramos' : '50 porciones'}.` : 'Escribe cuánto fue.');
    campo.current?.focus();
  };

  const grupo = !a.propio ? a.categoria : a.categoria ? `Creado por ti, en ${a.categoria}` : 'Creado por ti';
  const escogerPorcion = [...a.porciones.map((p) => ({ id: p.nombre, texto: `${p.nombre} (${enGramos(p.gramos)})` })), { id: 'g', texto: 'En gramos' }];

  return (
    <Hoja
      titulo={a.nombre}
      subtitulo={`${grupo ? `${grupo}. ` : ''}100 g tienen ${redondo(a.kcal)} kcal.`}
      alCerrar={alCerrar}
      clase="hoja-alimento"
      pie={
        <>
          <p className="pie-total" aria-live="polite">
            <strong>{redondo(n.kcal)} kcal</strong>
            {!porGramos && sirve && <span> en {enGramos(peso)}</span>}
            {meta && sirve && <span>, {porciento(n.kcal / meta.kcal)} de tu meta</span>}
          </p>
          <div className="pie-fila">
            {alQuitar && (
              <button type="button" className="boton boton-suave boton-solo-icono" onClick={alQuitar} aria-label="Quitar del diario">
                <Icono nombre="basura" />
              </button>
            )}
            <button type="button" className="boton" onClick={guardar}>
              {r ? 'Guardar cambios' : `Agregar ${fraseComida(comida)}`}
            </button>
          </div>
        </>
      }
    >
      {a.porciones.length > 0 && (
        <div className="opciones" role="group" aria-label="Porción">
          {escogerPorcion.map((p) => (
            <button type="button" key={p.id} className="opcion" aria-pressed={p.id === porcion} onClick={() => cambiarPorcion(p.id)}>
              {p.texto}
            </button>
          ))}
        </div>
      )}

      <Contador
        etiqueta={porGramos ? 'Gramos' : `Cantidad de ${enPlural(porcion)}`}
        campo={campo}
        valor={texto}
        alCambiar={escribir}
        unidad={porGramos ? 'gramos' : cantidad > 1 ? enPlural(porcion) : porcion}
        paso={porGramos ? 10 : 0.5}
        limites={limites}
        error={error}
      />

      <div className="opciones opciones-parejas" role="group" aria-label="Cantidades rápidas">
        {RAPIDAS[porGramos ? 'gramos' : 'porcion'].map((v) => (
          <button type="button" key={v} className="opcion" aria-pressed={cantidad === v} onClick={() => escribir(paraCampo(v))}>
            {porGramos ? `${v} g` : fraccion(v)}
          </button>
        ))}
      </div>

      {conComida && <Segmento etiqueta="En qué comida" opciones={OPCIONES} valor={comida} alCambiar={setComida} />}

      <Reparto n={n} />

      <Fuente alimento={a} deDiario={!!r} />

      {(alCambiarAlimento || alBorrarAlimento) && (
        <div className="fila-botones">
          {alCambiarAlimento && (
            <button type="button" className="boton boton-suave boton-corto" onClick={alCambiarAlimento}>
              <Icono nombre="lapiz" tamano={18} /> Cambiar sus datos
            </button>
          )}
          {alBorrarAlimento && (
            <button type="button" className="boton boton-suave boton-corto texto-peligro" onClick={alBorrarAlimento}>
              <Icono nombre="basura" tamano={18} /> Borrarlo de mi lista
            </button>
          )}
        </div>
      )}
    </Hoja>
  );
}
