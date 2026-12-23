import { useState } from 'react';
import { CREADOS_POR_TI } from '../datos/alimentos';
import { entero, fraccion } from '../lib/formato';
import { COMIDAS, gramosDe, nombreComida, nutrientesDe } from '../lib/nutricion';
import type { Alimento, Comida, Registro } from '../lib/tipos';
import Hoja from './Hoja';
import Icono from './Icono';

interface Props {
  alimento: Alimento;
  /** Comida a la que se agrega (o en la que está el registro) */
  comida: Comida;
  metaKcal: number;
  /** Si viene, se está editando un registro existente */
  registro?: Registro;
  alConfirmar: (porcion: string, cantidad: number, comida: Comida) => void;
  alQuitar?: () => void;
  /** Cambiar los datos o la categoría (solo los alimentos propios) */
  alCambiarAlimento?: () => void;
  alBorrarAlimento?: () => void;
  alCerrar: () => void;
}

const RAPIDAS_PORCION = [0.5, 1, 1.5, 2];
const RAPIDAS_GRAMOS = [50, 100, 150, 200];

export default function DetalleAlimento({
  alimento, comida: comidaInicial, metaKcal, registro, alConfirmar, alQuitar, alCambiarAlimento, alBorrarAlimento, alCerrar,
}: Props) {
  // Si cambiaste el alimento y esa porción ya no existe, el registro se muestra en gramos.
  const sinPorcion = !!registro && registro.porcion !== 'g' && !alimento.porciones.some((p) => p.nombre === registro.porcion);
  const [porcion, setPorcion] = useState(sinPorcion ? 'g' : (registro?.porcion ?? alimento.porciones[0].nombre));
  const [texto, setTexto] = useState(
    sinPorcion ? String(Math.round(registro.gramos)) : String(registro?.cantidad ?? 1).replace('.', ','),
  );
  const [comida, setComida] = useState<Comida>(comidaInicial);

  const enGramos = porcion === 'g';
  const cantidad = Number(texto.replace(',', '.'));
  const valida = cantidad > 0 && cantidad <= (enGramos ? 5000 : 50);
  const gramos = valida ? gramosDe(alimento, porcion, cantidad) : 0;
  const n = nutrientesDe(alimento, gramos);
  const kcalMacros = n.proteinas * 4 + n.carbohidratos * 4 + n.grasas * 9;

  const elegirPorcion = (p: string) => {
    if (p === porcion) return;
    // Al cambiar de unidad, conserva la misma cantidad de comida.
    if (p === 'g') setTexto(String(Math.round(gramos || 100)));
    else {
      const g = alimento.porciones.find((x) => x.nombre === p)!.gramos;
      setTexto(enGramos && gramos ? fraccionTexto(Math.max(0.25, Math.round((gramos / g) * 4) / 4)) : '1');
    }
    setPorcion(p);
  };

  const paso = enGramos ? 10 : 0.5;
  const mover = (d: number) => {
    const v = Math.max(paso, Math.round(((valida ? cantidad : 0) + d) * 100) / 100);
    setTexto(fraccionTexto(v));
  };

  const accion = registro ? 'Guardar cambios' : `Agregar ${nombreComida(comida).conArticulo}`;
  const grupo = !alimento.propio
    ? alimento.categoria
    : alimento.categoria === CREADOS_POR_TI
      ? 'Creado por ti'
      : `Creado por ti, en ${alimento.categoria}`;

  return (
    <Hoja
      titulo={alimento.nombre}
      subtitulo={`${grupo}. 100\u00a0g tienen ${entero(alimento.kcal)}\u00a0kcal.`}
      alCerrar={alCerrar}
      pie={
        <button className="boton-principal" disabled={!valida} onClick={() => alConfirmar(porcion, cantidad, comida)}>
          {accion}
        </button>
      }
    >
      <div className="chips envolver" role="radiogroup" aria-label="Porción">
        {alimento.porciones.map((p) => (
          <button
            key={p.nombre}
            role="radio"
            aria-checked={porcion === p.nombre}
            className={`chip ${porcion === p.nombre ? 'activa' : ''}`}
            onClick={() => elegirPorcion(p.nombre)}
          >
            {p.nombre} ({p.gramos} g)
          </button>
        ))}
        <button role="radio" aria-checked={enGramos} className={`chip ${enGramos ? 'activa' : ''}`} onClick={() => elegirPorcion('g')}>
          En gramos
        </button>
      </div>

      <div className="cantidad">
        <button className="boton-redondo" onClick={() => mover(-paso)} aria-label="Menos">
          <Icono nombre="menos" />
        </button>
        <label className="cantidad-campo">
          <input
            inputMode="decimal"
            value={texto}
            enterKeyHint="done"
            onChange={(e) => setTexto(e.target.value.replace(/[^\d.,]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            aria-label={enGramos ? 'Gramos' : `Cantidad de ${porcion}`}
          />
          <span>{enGramos ? 'gramos' : porcion}</span>
        </label>
        <button className="boton-redondo" onClick={() => mover(paso)} aria-label="Más">
          <Icono nombre="mas" />
        </button>
      </div>

      <div className="chips centrados" aria-label="Cantidades rápidas">
        {(enGramos ? RAPIDAS_GRAMOS : RAPIDAS_PORCION).map((v) => (
          <button key={v} className={`chip suave ${valida && cantidad === v ? 'activa' : ''}`} onClick={() => setTexto(fraccionTexto(v))}>
            {enGramos ? `${v} g` : fraccion(v)}
          </button>
        ))}
      </div>

      <div className="aporte">
        <p className="aporte-total">
          <strong>{entero(n.kcal)}</strong> kcal
          {!enGramos && valida && <span> en {entero(gramos)} g</span>}
        </p>
        <p className="aporte-meta">{metaKcal > 0 ? `${Math.round((n.kcal / metaKcal) * 100)} % de tu meta del día` : ''}</p>
        {kcalMacros > 0 && (
          <div className="reparto" aria-hidden="true">
            {(
              [
                ['proteina', n.proteinas * 4],
                ['carbo', n.carbohidratos * 4],
                ['grasa', n.grasas * 9],
              ] as const
            )
              .filter(([, k]) => k / kcalMacros >= 0.01)
              .map(([clase, k]) => (
                <span key={clase} className={clase} style={{ flex: `${k} 1 0` }} />
              ))}
          </div>
        )}
        <dl className="aporte-macros">
          <div><dt><span className="punto proteina" />Proteínas</dt><dd>{entero(n.proteinas)} g</dd></div>
          <div><dt><span className="punto carbo" />Carbohidratos</dt><dd>{entero(n.carbohidratos)} g</dd></div>
          <div><dt><span className="punto grasa" />Grasas</dt><dd>{entero(n.grasas)} g</dd></div>
        </dl>
      </div>

      {registro && (
        <div className="mover">
          <p className="etiqueta">Comida</p>
          <div className="chips" role="radiogroup" aria-label="Mover a otra comida">
            {COMIDAS.map((c) => (
              <button
                key={c.id}
                role="radio"
                aria-checked={comida === c.id}
                className={`chip ${comida === c.id ? 'activa' : ''}`}
                onClick={() => setComida(c.id)}
              >
                {c.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      {alQuitar && (
        <button className="boton-texto peligro" onClick={alQuitar}>
          <Icono nombre="papelera" tamano={18} />
          Quitar del diario
        </button>
      )}
      {alCambiarAlimento && (
        <button className="boton-texto" onClick={alCambiarAlimento}>
          <Icono nombre="lapiz" tamano={18} />
          Cambiar datos o categoría
        </button>
      )}
      {alBorrarAlimento && (
        <button className="boton-texto peligro" onClick={alBorrarAlimento}>
          <Icono nombre="papelera" tamano={18} />
          Borrar de mis alimentos
        </button>
      )}
    </Hoja>
  );
}

/** 1.5 → "1,5" para el campo de texto. */
function fraccionTexto(v: number) {
  return String(Math.round(v * 100) / 100).replace('.', ',');
}
