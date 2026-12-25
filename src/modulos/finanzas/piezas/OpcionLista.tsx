import { Lista, type PropsLista } from '../../../piezas/Campo';
import Dibujo, { type NombreDibujo } from './Dibujo';

/** Se escoge en la lista del celular, desde una pastilla. El valor '' es no haber escogido, y ahí dice `sinEscoger`. */
export default function OpcionLista<T extends string>({ etiqueta, icono, sinEscoger, opciones, valor, alCambiar }: PropsLista<T> & { icono: NombreDibujo; sinEscoger: string }) {
  return (
    <label className={`opcion opcion-lista${valor ? ' escogida' : ''}`}>
      <Dibujo nombre={icono} tamano={18} />
      <span aria-hidden="true">{valor ? opciones.find((o) => o.valor === valor)?.texto : sinEscoger}</span>
      <Dibujo nombre="abrir" tamano={16} />
      <Lista aria-label={etiqueta} opciones={opciones} valor={valor} alCambiar={alCambiar} />
    </label>
  );
}
