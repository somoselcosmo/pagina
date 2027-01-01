/* En el boceto no hay otros módulos ni app instalada. Lo único que se sabe de afuera es la meta de peso, y se cambia arriba. */
import { useSyncExternalStore } from 'react';
type Meta = 'subir' | 'bajar' | '';
let quiere: Meta = 'subir';
const oyen = new Set<() => void>();
export const ponerMeta = (m: Meta) => { quiere = m; oyen.forEach((f) => f()); };
export const useMeta = () => useSyncExternalStore((f) => { oyen.add(f); return () => oyen.delete(f); }, () => quiere);
export function useCartelera(que: string) { const m = useMeta(); return que === 'metaDePeso' && m ? [{ quiere: m }] : null; }
export const verCartelera = () => null;
export const vigilar = () => () => {};
export const vigilarCartelera = () => () => {};
export const useHayQuien = () => false;
export const hayQuien = () => false;
export const encargar = async () => async () => {};
export default () => null;
export const abrirCapa = () => () => {};
export const yaSeVioVolver = () => false;
