import { useEffect } from 'react';
import { useCajon } from '../base/cajon';
import Icono from '../piezas/Icono';
import { cargarCosecha, desde, type PorAbrir } from './cargar';
import { mesSolo, porAnunciar, porRecordar } from './cuentas';
import { cosecha } from './guardado';
import { useFuente } from './useFuente';

/** En Inicio: los primeros días del mes, el frasco del que pasó. Y a la mitad, el de hace un año, si tenía una frase. */
export default function AvisoCosecha({ alAbrir }: { alAbrir: (que: PorAbrir) => void }) {
  const [f, d] = [useFuente(), useCajon(cosecha)];
  const nuevo = porAnunciar(f, d);
  const viejo = nuevo ? undefined : porRecordar(f.hoy, d);
  const mes = nuevo || viejo?.mes;
  useEffect(() => {
    // Cuando Inicio ya se ve: así, al tocarlo ya está.
    const t = mes && setTimeout(cargarCosecha, 600);
    return () => void (t && clearTimeout(t));
  }, [mes]);
  if (!mes) return null;
  return (
    <button type="button" className={`aviso-cosecha${nuevo ? '' : ' de-hace-un-ano'}`} onClick={(e) => alAbrir({ mes, ...(viejo && { recuerda: true }), ...desde(e.currentTarget) })}>
      <svg className="cs-frasquito" viewBox="0 0 50 56" aria-hidden="true" focusable="false">
        <path d="M6 20Q6 13 13 13H37Q44 13 44 20V45Q44 53 36 53H14Q6 53 6 45Z" fill="#fff6dc" stroke="#7a4300" strokeWidth="2.6" />
        <path d="M8 27Q17 24 25 27T42 27V45Q42 51 36 51H14Q8 51 8 45Z" fill="#e08a1e" />
        <path d="M8 40Q17 37 25 40T42 40V45Q42 51 36 51H14Q8 51 8 45Z" fill="#b96512" />
        {viejo && <path d="M14 27H36V43H14ZM18 33H32M18 38H28" fill="#fffaf0" stroke="#7a4300" strokeWidth="2" strokeLinecap="round" />}
        <rect className="cs-tapita" x="9" y="3" width="32" height="10" rx="3.5" fill="#3158bc" stroke="#7a4300" strokeWidth="2.6" />
      </svg>
      <span>
        <b>{nuevo ? `Tu cosecha de ${mesSolo(mes)} está lista` : 'Hace un año guardaste esto'}</b>
        <small>{nuevo ? 'Mira qué dejó el mes' : `Se abrió tu frasco de ${mesSolo(mes)}`}</small>
      </span>
      <Icono nombre="adelante" />
    </button>
  );
}
