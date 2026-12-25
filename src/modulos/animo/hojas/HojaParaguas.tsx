import { useState } from 'react';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { sacarDelParaguas } from '../cambios';
import { useAnimo } from '../contexto';
import { enElParaguas } from '../cuentas';
import Paraguas from '../Paraguas';
import { cuandoFue } from '../textos';

/** Para los días malos: lo que se escribió en los buenos, y un minuto para respirar. */
export default function HojaParaguas({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy, noche, abrir, cambiar, ir } = useAnimo();
  const hay = enElParaguas(datos);
  // Cada vez que se abre salen en otro orden, y no se repite ninguna hasta que salen todas.
  const [azar] = useState(() => new Map<string, number>());
  const enOrden = hay.toSorted((a, b) => suerte(azar, a.id) - suerte(azar, b.id));
  const [vista, setVista] = useState('');
  const donde = Math.max(0, enOrden.findIndex((x) => x.id === vista));
  const esta = enOrden[donde];
  const [vez, setVez] = useState(0);
  const verOtra = () => {
    setVista(enOrden[(donde + 1) % enOrden.length].id);
    setVez(vez + 1);
  };
  const respirar = () => {
    alCerrar();
    ir('respirar');
  };
  return (
    <Hoja
      titulo="Paraguas"
      clase="modulo-animo a-hoja-paraguas"
      alCerrar={alCerrar}
      cabeza={<Paraguas noche={noche} vez={vez} />}
      pie={
        <div className="fila-botones">
          {enOrden.length > 1 && (
            <button type="button" className="boton boton-suave" onClick={verOtra}>
              Ver otra
            </button>
          )}
          <button type="button" className="boton" onClick={respirar}>
            Respirar
          </button>
        </div>
      }
    >
      {esta ? (
        <div className="a-hizo-bien">
          <h2>Algo que te hizo bien</h2>
          <blockquote key={esta.id} aria-live="polite">
            {esta.texto}
          </blockquote>
          <p className="suave">{cuandoFue(esta, hoy)}</p>
        </div>
      ) : (
        <div className="a-hizo-bien">
          <h2>Tu paraguas está vacío</h2>
          <p>Lo que escribas en un día despejado o de sol se guarda aquí, y el día que llueva te lo devuelve.</p>
        </div>
      )}
      <div className="a-del-paraguas">
        <button type="button" className="enlace" onClick={() => abrir({ que: 'cosa' })}>
          <Icono nombre="mas" tamano={18} grosor={2.4} />
          Guardar algo
        </button>
        {esta && (
          <button
            type="button"
            className="enlace"
            onClick={() => {
              setVista(enOrden[(donde + 1) % enOrden.length].id);
              cambiar((d) => sacarDelParaguas(d, esta.id), 'Ya no sale en tu paraguas');
            }}
          >
            <Icono nombre="basura" tamano={18} />
            Sacar esto
          </button>
        )}
      </div>
    </Hoja>
  );
}

/** El turno de cada una, por suerte. Mientras la hoja esté abierta no cambia. */
function suerte(azar: Map<string, number>, id: string): number {
  if (!azar.has(id)) azar.set(id, Math.random());
  return azar.get(id)!;
}
