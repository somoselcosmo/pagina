import { useState } from 'react';
import { leerDecimal, paraCampo, porciento, soloDecimal } from '../../base/formato';
import { useALaVista } from '../../base/movimiento';
import Hoja from '../../piezas/Hoja';
import { nutrientesDe } from './cuentas';
import Fuente from './Fuente';
import Icono from './Icono';
import { enPlural, fraccion, gramos as enGramosTexto, redondo } from './porciones';
import { COMIDAS, dentro, fraseComida, LIMITES, type Alimento, type Comida, type Registro } from './tipos';

interface Props {
  alimento: Alimento;
  /** La comida a la que se agrega, o en la que está el registro */
  comida: Comida;
  /** Las calorías de la meta del día, o null si no hay */
  metaKcal: number | null;
  /** Si viene, se está cambiando algo que ya está en el diario */
  registro?: Registro;
  alConfirmar: (porcion: string, cantidad: number, comida: Comida) => void;
  alQuitar?: () => void;
  /** Cambiar los datos o la categoría: solo los alimentos propios */
  alCambiarAlimento?: () => void;
  alBorrarAlimento?: () => void;
  alCerrar: () => void;
}

const RAPIDAS_PORCION = [0.5, 1, 1.5, 2];
const RAPIDAS_GRAMOS = [50, 100, 150, 200];

/** Cuánto se comió de un alimento, y lo que aporta. */
export default function DetalleAlimento({
  alimento: a, comida: comidaInicial, metaKcal, registro, alConfirmar, alQuitar, alCambiarAlimento, alBorrarAlimento, alCerrar,
}: Props) {
  const primera = a.porciones[0]?.nombre ?? 'g';
  const [porcion, setPorcion] = useState(registro?.porcion ?? primera);
  const [texto, setTexto] = useState(paraCampo(registro?.cantidad ?? (primera === 'g' ? 100 : 1)));
  const [comida, setComida] = useState<Comida>(comidaInicial);
  const filaComidas = useALaVista(comida);

  const enGramos = porcion === 'g';
  const pesoDe = (p: string) => a.porciones.find((x) => x.nombre === p)?.gramos ?? 100;
  const cantidad = leerDecimal(texto);
  const limites = enGramos ? LIMITES.gramos : LIMITES.porciones;
  const valida = dentro(cantidad, limites);
  const gramos = valida ? cantidad * (enGramos ? 1 : pesoDe(porcion)) : 0;
  const n = nutrientesDe(a, gramos);
  const reparto = [
    { clase: 'av-proteina', nombre: 'Proteínas', gramos: n.proteinas, kcal: n.proteinas * 4 },
    { clase: 'av-carbo', nombre: 'Carbohidratos', gramos: n.carbohidratos, kcal: n.carbohidratos * 4 },
    { clase: 'av-grasa', nombre: 'Grasas', gramos: n.grasas, kcal: n.grasas * 9 },
  ];
  const kcalMacros = reparto.reduce((s, m) => s + m.kcal, 0);

  const elegirPorcion = (p: string) => {
    if (p === porcion) return;
    // Al cambiar de porción se conserva lo que se está sirviendo, redondeado a cuartos.
    if (p === 'g') setTexto(paraCampo(Math.round(gramos) || 100));
    else {
      const cuartos = Math.round((gramos / pesoDe(p)) * 4) / 4;
      setTexto(enGramos && gramos ? paraCampo(Math.min(LIMITES.porciones[1], Math.max(LIMITES.porciones[0], cuartos))) : '1');
    }
    setPorcion(p);
  };

  const paso = enGramos ? 10 : 0.5;
  const mover = (d: number) => setTexto(paraCampo(Math.min(limites[1], Math.max(paso, (valida ? cantidad : 0) + d))));

  const grupo = !a.propio ? a.categoria : a.categoria ? `Creado por ti, en ${a.categoria}` : 'Creado por ti';

  return (
    <Hoja
      titulo={a.nombre}
      subtitulo={`${grupo ? `${grupo}. ` : ''}100\u00a0g tienen ${redondo(a.kcal)}\u00a0kcal.`}
      alCerrar={alCerrar}
      pie={
        <button type="button" className="av-boton-principal" disabled={!valida} onClick={() => alConfirmar(porcion, cantidad, comida)}>
          {registro ? 'Guardar cambios' : `Agregar ${fraseComida(comida)}`}
        </button>
      }
    >
      {a.porciones.length > 0 && (
        <div className="av-chips av-envolver" role="radiogroup" aria-label="Porción">
          {a.porciones.map((p) => (
            <Chip key={p.nombre} activa={porcion === p.nombre} alTocar={() => elegirPorcion(p.nombre)}>
              {p.nombre} ({enGramosTexto(p.gramos)})
            </Chip>
          ))}
          <Chip activa={enGramos} alTocar={() => elegirPorcion('g')}>
            En gramos
          </Chip>
        </div>
      )}

      <div className="av-cantidad">
        <button type="button" className="av-boton-redondo" onClick={() => mover(-paso)} aria-label="Menos">
          <Icono nombre="menos" />
        </button>
        <label className="av-cantidad-campo">
          <input
            inputMode="decimal"
            value={texto}
            enterKeyHint="done"
            autoComplete="off"
            onChange={(e) => setTexto(soloDecimal(e.target.value))}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            aria-label={enGramos ? 'Gramos' : `Cantidad de ${enPlural(porcion)}`}
          />
          <span>{enGramos ? 'gramos' : cantidad > 1 ? enPlural(porcion) : porcion}</span>
        </label>
        <button type="button" className="av-boton-redondo" onClick={() => mover(paso)} aria-label="Más">
          <Icono nombre="mas" />
        </button>
      </div>
      {cantidad > limites[1] && (
        <p className="av-error av-centro" role="alert">
          Lo máximo es {enGramos ? '5.000 gramos' : '50 porciones'}.
        </p>
      )}

      <div className="av-chips av-centrados" role="group" aria-label="Cantidades rápidas">
        {(enGramos ? RAPIDAS_GRAMOS : RAPIDAS_PORCION).map((v) => (
          <button
            type="button"
            key={v}
            className={`av-chip av-suave ${cantidad === v ? 'av-activa' : ''}`}
            aria-pressed={cantidad === v}
            onClick={() => setTexto(paraCampo(v))}
          >
            {enGramos ? `${v} g` : fraccion(v)}
          </button>
        ))}
      </div>

      <div className="av-aporte">
        <p className="av-aporte-total" aria-live="polite">
          <strong>{redondo(n.kcal)}</strong> kcal
          {!enGramos && valida && <span> en {enGramosTexto(gramos)}</span>}
        </p>
        {metaKcal !== null && <p className="av-aporte-meta">{porciento(n.kcal / metaKcal)} de tu meta del día</p>}
        {kcalMacros > 0 && (
          <div className="av-reparto" aria-hidden="true">
            {reparto
              .filter((m) => m.kcal / kcalMacros >= 0.01)
              .map((m) => (
                <span key={m.clase} className={m.clase} style={{ flex: `${m.kcal} 1 0` }} />
              ))}
          </div>
        )}
        <dl className="av-aporte-macros">
          {reparto.map((m) => (
            <div key={m.clase}>
              <dt>
                <span className={`av-punto ${m.clase}`} />
                {m.nombre}
              </dt>
              <dd>{redondo(m.gramos)} g</dd>
            </div>
          ))}
        </dl>
      </div>

      {registro && (
        <div className="av-mover">
          <p className="av-etiqueta">Comida</p>
          <div className="av-chips" role="radiogroup" aria-label="Mover a otra comida" ref={filaComidas}>
            {COMIDAS.map((c) => (
              <Chip key={c.id} activa={comida === c.id} alTocar={() => setComida(c.id)}>
                {c.nombre}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <Fuente alimento={a} deDiario={!!registro} />

      {alQuitar && (
        <button type="button" className="av-boton-texto av-peligro" onClick={alQuitar}>
          <Icono nombre="papelera" tamano={18} />
          Quitar del diario
        </button>
      )}
      {alCambiarAlimento && (
        <button type="button" className="av-boton-texto" onClick={alCambiarAlimento}>
          <Icono nombre="lapiz" tamano={18} />
          Cambiar datos o categoría
        </button>
      )}
      {alBorrarAlimento && (
        <button type="button" className="av-boton-texto av-peligro" onClick={alBorrarAlimento}>
          <Icono nombre="papelera" tamano={18} />
          Borrar de mis alimentos
        </button>
      )}
    </Hoja>
  );
}

function Chip({ activa, alTocar, children }: { activa: boolean; alTocar: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={activa} className={`av-chip ${activa ? 'av-activa' : ''}`} onClick={alTocar}>
      {children}
    </button>
  );
}
