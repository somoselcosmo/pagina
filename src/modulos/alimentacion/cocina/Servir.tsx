import { useState } from 'react';
import { useCajon } from '../../../base/cajon';
import Hoja from '../avocado/componentes/Hoja';
import { entero } from '../avocado/lib/formato';
import { nombreComida } from '../avocado/lib/nutricion';
import { alimentacion } from '../datos';
import type { Comida } from '../tipos';
import { registroDe, type Servido } from './anotar';
import { enFrase } from './decir';
import { Plato } from './Dibujos';
import type { Receta } from './receta';

const PLATOS = [[0.5, 'Medio plato'], [1, 'Un plato'], [1.5, 'Plato y medio']] as const;
const COMIDAS: readonly Comida[] = ['desayuno', 'almuerzo', 'cena'];
/** La comida que toca a esta hora. */
const comidaDe = (hora: number): Comida => (hora < 11 ? 'desayuno' : hora < 17 ? 'almuerzo' : 'cena');

interface Props {
  receta: Receta;
  dia: string;
  alAnotar: (x: Servido) => void;
  alNo: () => void;
  alCerrar: () => void;
}

/** Ya está hecho. Sin perfil no hay diario donde anotarlo. */
export function AComer({ receta, alListo, alCerrar }: { receta: Receta; alListo: () => void; alCerrar: () => void }) {
  return (
    <Hoja
      titulo="¡A comer!"
      alCerrar={alCerrar}
      pie={
        <button className="boton-principal" onClick={alListo}>
          Listo
        </button>
      }
    >
      <div className="co-servido">
        <div>
          <Plato receta={receta} />
        </div>
        <strong>{receta.nombre}</strong>
        <p className="suave">Si algún día quieres llevar la cuenta de lo que comes, abre Alimentación desde Inicio y pon tus datos.</p>
      </div>
    </Hoja>
  );
}

/** Ya está hecho: cuánto se sirvió, y al diario. */
export default function Servir({ receta, dia, alAnotar, alNo, alCerrar }: Props) {
  const datos = useCajon(alimentacion);
  const [platos, setPlatos] = useState(1);
  const [comida, setComida] = useState(() => comidaDe(new Date().getHours()));
  const servido: Servido = { receta, platos, comida, dia };
  const { kcal, gramos } = registroDe(datos, servido, '');
  return (
    <Hoja
      titulo="¡A comer!"
      alCerrar={alCerrar}
      pie={
        <>
          <button className="boton-principal" onClick={() => alAnotar(servido)}>
            Anotarlo en mi diario
          </button>
          <button className="boton-texto co-centrado" onClick={alNo}>
            Ahora no
          </button>
        </>
      }
    >
      <div className="co-servido">
        <div style={{ scale: 0.7 + platos * 0.2 }}>
          <Plato receta={receta} />
        </div>
        <strong>{kcal ? `${entero(kcal)} kcal` : receta.nombre}</strong>
        <p className="suave">{kcal ? `${entero(gramos)} g de ${enFrase(receta)}` : 'No se saben sus calorías: se anota sin sumar.'}</p>
      </div>
      <div className="segmentado" role="group" aria-label="Cuánto te serviste">
        {PLATOS.map(([n, texto]) => (
          <button key={n} className={platos === n ? 'activa' : ''} aria-pressed={platos === n} onClick={() => setPlatos(n)}>
            {texto}
          </button>
        ))}
      </div>
      <div className="segmentado" role="group" aria-label="En qué comida">
        {COMIDAS.map((c) => (
          <button key={c} className={comida === c ? 'activa' : ''} aria-pressed={comida === c} onClick={() => setComida(c)}>
            {nombreComida(c).nombre}
          </button>
        ))}
      </div>
    </Hoja>
  );
}
