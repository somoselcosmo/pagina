import { useState } from 'react';
import { limpiar } from '../../../base/formato';
import { CampoTexto } from '../../../piezas/Campo';
import Flor from '../../dibujos/Flor';
import { useHabitos } from '../contexto';
import { LARGO, type Hueco } from '../tipos';

type Tapa = Hueco['tapa'];

/** Lo que se guarda: si no se escribió nada, no hay con qué. */
export const enLimpio = (t: Tapa): Tapa => (t && 'texto' in t ? (limpiar(t.texto) ? { texto: limpiar(t.texto) } : null) : t);

/** Con qué se tapa algo que se está dejando: uno de los hábitos sembrados, u otra cosa. Se puede quedar sin escoger. */
export default function ConQue({ tapa, alCambiar }: { tapa: Tapa; alCambiar: (t: Tapa) => void }) {
  const { datos } = useHabitos();
  const [otra, setOtra] = useState(!!tapa && 'texto' in tapa);
  const suyo = tapa && 'habito' in tapa ? tapa.habito : '';
  return (
    <div>
      <h3>¿Con qué lo tapas?</h3>
      <p className="ayuda">Lo que harías en vez de eso, cuando te den ganas. Puede ser uno de tus hábitos.</p>
      <div className="opciones hu-conque" role="group" aria-label="Con qué lo tapas">
        {datos.habitos
          .filter((h) => !h.hasta)
          .map((h) => (
            <button
              type="button"
              key={h.id}
              className="opcion"
              aria-pressed={suyo === h.id}
              onClick={() => {
                setOtra(false);
                alCambiar(suyo === h.id ? null : { habito: h.id });
              }}
            >
              <Flor forma={h.forma} color={h.color} />
              {h.nombre}
            </button>
          ))}
        <button
          type="button"
          className="opcion"
          aria-pressed={otra}
          onClick={() => {
            setOtra(!otra);
            alCambiar(null);
          }}
        >
          Otra cosa
        </button>
      </div>
      {otra && (
        <div className="hu-otra">
          <CampoTexto etiqueta="Qué harías" valor={tapa && 'texto' in tapa ? tapa.texto : ''} alCambiar={(texto) => alCambiar({ texto })} maximo={LARGO.nombre} ejemplo="Un té de hierbabuena" />
        </div>
      )}
    </div>
  );
}
