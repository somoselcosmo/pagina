/* Escoger qué zonas del cuerpo se siguen. */
import { useState } from 'react';
import Hoja from '../../../piezas/Hoja';
import { conZonas } from '../cambios';
import { useSalud } from '../contexto';
import { useQuiere } from '../Cuerpo';
import { ZONAS } from '../tipos';
import { lasZonas, ZONA } from '../zonas';

export default function HojaZonas({ alCerrar }: { alCerrar: () => void }) {
  const { datos, cambiar } = useSalud();
  const { quiere } = useQuiere();
  const [era] = useState(() => lasZonas(datos.zonas, quiere, datos.cuerpo));
  const [ve, setVe] = useState(era);
  const listo = async () => {
    if (ve.join() === era.join() || (await cambiar((d) => conZonas(d, ve), 'Quedaron tus zonas'))) alCerrar();
  };
  return (
    <Hoja
      titulo="¿Qué quieres seguir?"
      subtitulo="Escoge las que te importan"
      clase="modulo-salud sa-letra"
      alCerrar={alCerrar}
      pie={
        <button type="button" className="boton" disabled={!ve.length} onClick={listo}>
          Listo
        </button>
      }
    >
      <div className="so-zonas">
        {ZONAS.map((z) => (
          <button type="button" key={z} aria-pressed={ve.includes(z)} onClick={() => setVe(ZONAS.filter((o) => (o === z ? !ve.includes(z) : ve.includes(o))))}>
            {ZONA[z].titulo}
          </button>
        ))}
      </div>
      <p className="sa-bajo">Si quitas una, lo que ya mediste no se borra. Te conviene dejar la cintura: ayuda a saber si lo que crece es músculo.</p>
    </Hoja>
  );
}
