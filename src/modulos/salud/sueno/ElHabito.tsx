/* El hábito de dormir, en Dormir: cómo va con estas noches o, si no hay, que sea uno. Lo lleva Hábitos. */
import { useState } from 'react';
import { cuantos } from '../../../base/formato';
import Icono from '../../../piezas/Icono';
import { useCartelera } from '../../cartelera';
import { alcanza, enHorasDichas, loQuePide } from '../../dormir';
import { useHayQuien } from '../../encargos';
import { metaYHabito } from '../conOtros';
import { useSalud } from '../contexto';
import type { Noche } from '../tipos';
import { dura, limiteDe } from './cuentas';

/** `semana`: las últimas siete noches anotadas. Sin noches, solo sale si el hábito ya está. */
export default function ElHabito({ semana }: { semana: readonly Noche[] }) {
  const { datos, hoy, irA, conOtro } = useSalud();
  const hay = useHayQuien('habitoDeSueno');
  const suyos = useCartelera('habitosDeSueno') ?? [];
  /** Dos toques seguidos siembran uno solo. */
  const [va, setVa] = useState(false);
  const { sueno } = datos;
  if (!hay || (!semana.length && !suyos.length)) return null;

  const unidos = suyos.filter((h) => h.unido);
  if (unidos.length)
    return (
      <>
        {unidos.map(({ id, nombre }) => {
          const pide = loQuePide(nombre, { min: sueno.meta, antes: limiteDe(sueno) });
          const buenas = semana.filter((n) => alcanza({ min: dura(n), dormi: n.dormi }, pide));
          const anoche = semana.at(-1)?.fecha === hoy;
          return (
            <button type="button" key={id} className="so-ir so-al-cielo" onClick={() => irA('habitos', 'hoy')}>
              <Icono nombre={buenas.at(-1)?.fecha === hoy ? 'florecida' : 'flor'} tamano={30} />
              <span>
                <strong>Tu hábito: {nombre}</strong>
                {anoche ? (buenas.at(-1)?.fecha === hoy ? 'Ya se marcó solo, con lo de anoche.' : 'Anoche no alcanzó.') : 'Se marca solo cuando anotas la noche.'}
                {semana.length > 1 && buenas.length > 0 && ` ${buenas.length === 1 ? 'Va' : 'Van'} ${buenas.length} de ${cuantos(semana.length, 'noche', 'noches')}.`}
              </span>
              <Icono nombre="adelante" tamano={18} grosor={2.4} />
            </button>
          );
        })}
      </>
    );

  const ya = suyos[0]?.nombre;
  const unir = async () => {
    if (va) return;
    setVa(true);
    await conOtro(() => metaYHabito((d) => d, sueno.meta, hoy), ya ? `«${ya}» ya se marca solo` : `Quedó en Hábitos: Dormir ${enHorasDichas(sueno.meta)}`);
    setVa(false);
  };
  return (
    <button type="button" className="so-ir so-al-cielo" onClick={unir}>
      <Icono nombre="flor" tamano={30} />
      <span>
        <strong>{ya ? `Ya tienes un hábito: ${ya}` : `Que dormir ${enHorasDichas(sueno.meta)} sea un hábito`}</strong>
        {ya ? 'Toca para que se marque solo con las noches que anotas.' : 'Se marca solo en Hábitos cuando lo cumples.'}
      </span>
      <Icono nombre="mas" tamano={18} grosor={2.4} />
    </button>
  );
}
