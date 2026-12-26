import Hoja from '../../../piezas/Hoja';
import { useEstanteria } from '../contexto';
import { enLugar } from '../cuentas';
import { vasEn } from '../textos';
import { LomoAcostado } from '../VistaPila';

/** Lo que se dejó por ahora. */
export default function HojaCaja({ alCerrar }: { alCerrar: () => void }) {
  const { datos, abrir } = useEstanteria();
  return (
    <Hoja titulo="Lo que dejaste" subtitulo="No hay que acabar todo lo que uno empieza" clase="modulo-estanteria" alCerrar={alCerrar}>
      <ul className="e-en-caja">
        {enLugar(datos.cosas, 'caja').map((x) => (
          <li key={x.id}>
            <LomoAcostado x={x} dice={`Ibas en ${vasEn(x)}`} alTocar={() => abrir({ que: 'cosa', id: x.id })} />
          </li>
        ))}
      </ul>
    </Hoja>
  );
}
