import { empezar } from './cambios';
import { useEstanteria } from './contexto';
import { SIN_FILTRO } from './cuentas';
import { lo } from './textos';
import type { Cosa } from './tipos';

/** Pasa a la repisa de arriba, y se va allá a verla llegar. */
export function useEmpezar() {
  const { hoy, cambiar, cerrarTodo, ir, setFiltro } = useEstanteria();
  return async (x: Cosa) => {
    const aviso = x.en === 'caja' ? 'Sigue donde iba la cinta' : `Ya ${lo(x)} empezaste`;
    if (!(await cambiar((d) => empezar(d, x.id, hoy), aviso, x.id))) return;
    setFiltro(SIN_FILTRO);
    cerrarTodo();
    ir('estante');
  };
}
