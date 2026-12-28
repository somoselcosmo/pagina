import { useEffect, useState } from 'react';
import { useAviso } from '../piezas/avisos';
import type { IdCelda } from './celdas';
import { nombreDe } from './cuentas';
import { vigilarPanal } from './vigilar';

const texto = (l: readonly IdCelda[]) =>
  l.length > 1 ? `Se llenaron ${l.length} celdas de Mi panal` : l[0] === 'luna' ? '¿Tú también por aquí? Ve a dormir' : `Se llenó una celda de Mi panal: ${nombreDe(l[0])}`;

/**
 * Cuando se llena una celda se dice en Inicio, no en la mitad de otra cosa. Si hay otro aviso, este no sale: igual queda
 * dicho en el renglón de Mi panal.
 */
export function useAvisoDelPanal(en: string) {
  const avisar = useAviso();
  const [porDecir, setPorDecir] = useState<readonly IdCelda[]>([]);
  useEffect(() => vigilarPanal((l) => setPorDecir((x) => [...x, ...l])), []);
  useEffect(() => {
    if (!porDecir.length || (en !== 'inicio' && en !== 'panal')) return;
    if (en === 'inicio' && !document.documentElement.classList.contains('con-hoja')) avisar({ texto: texto(porDecir), siCabe: true });
    setPorDecir([]);
  }, [porDecir, en, avisar]);
}
