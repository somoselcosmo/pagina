import { useRef } from 'react';
import { Ficha, FichaCategoria } from './categorias';
import { useFinanzas } from './contexto';
import { cuentaDe, efecto, esTraslado, type Renglon } from './cuentas';
import { finanzas } from './datos';
import { useDespedir } from './piezas/pasar';
import { Fila } from './piezas/partes';
import { usePlata } from './piezas/plata';
import { FUERA } from './tipos';

interface Props {
  r: Renglon;
  /** Cuándo fue, si la lista no va por días */
  cuando?: string;
  /** La lista es de una sola categoría: manda la nota */
  sinCategoria?: boolean;
  /** La cuenta que se está viendo: un traslado le entra o le sale */
  cuenta?: string;
}

const juntar = (...partes: (string | undefined | false)[]) => partes.filter(Boolean).join(', ');

/** Algo que se anotó, en una lista. Al tocarlo se puede cambiar o eliminar. */
export default function FilaRenglon({ r, cuando, sinCategoria, cuenta }: Props) {
  const { datos, abrir, recien } = useFinanzas();
  const p = usePlata();
  const li = useRef<HTMLLIElement>(null);
  useDespedir(li, () => ![finanzas.valor().movimientos, finanzas.valor().traslados].some((l) => l.some((x) => x.id === r.id)));
  const nombrar = datos.cuentas.length > 1 && !cuenta;
  const nombre = (id: string) => datos.cuentas.find((c) => c.id === id)?.nombre ?? '';
  const comunes = {
    clase: r.id === recien?.id ? 'fila-nueva' : '',
    alTocar: () => abrir({ que: 'movimiento', id: r.id }),
  };

  if (!esTraslado(r)) {
    const entro = r.tipo === 'ingreso';
    return (
      <li ref={li}>
        <Fila
          {...comunes}
          ficha={<FichaCategoria tipo={r.tipo} nombre={r.categoria} />}
          titulo={(sinCategoria && r.nota) || r.categoria}
          nota={juntar(cuando, !sinCategoria && r.nota)}
          monto={p.conSigno(entro ? r.monto : -r.monto)}
          tonoMonto={entro ? 'entro' : undefined}
          detalle={nombrar ? nombre(cuentaDe(r)) : undefined}
        />
      </li>
    );
  }
  const ajuste = r.de === FUERA || r.a === FUERA;
  const lugar = ajuste ? nombrar && nombre(r.de || r.a) : cuenta ? (cuenta === r.a ? `de ${nombre(r.de)}` : `a ${nombre(r.a)}`) : `de ${nombre(r.de)} a ${nombre(r.a)}`;
  return (
    <li ref={li}>
      <Fila
        {...comunes}
        ficha={<Ficha nombre="" icono={ajuste ? 'lapiz' : 'traslado'} color="gris" />}
        titulo={ajuste ? 'Ajuste de saldo' : 'Traslado'}
        nota={juntar(cuando, lugar, r.nota)}
        monto={ajuste || cuenta ? p.conSigno(efecto(r, cuenta)) : p.plata(r.monto)}
      />
    </li>
  );
}
