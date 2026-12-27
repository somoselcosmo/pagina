import { useRef, useState } from 'react';
import { limpiar } from '../../../base/formato';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { agregarRemedio, borrarRemedio, cambiarRemedio, UNA_CAJA, type LoDeRemedio } from '../cambios';
import { enMayuscula } from '../consulta';
import { useSalud } from '../contexto';
import { Chips, MasMenos } from '../piezas';
import { LARGO, TOPE } from '../tipos';

/** Las veces al día que se ofrecen. Si alguien ya tenía más, también sale. */
const AL_DIA = [1, 2, 3, 4, 5, 6];

/** Algo que toma: cómo se llama, cómo se lo mandaron y cuántas le quedan. */
export default function HojaRemedio({ id, borrador, alCerrar }: { id?: string; borrador?: LoDeRemedio; alCerrar: () => void }) {
  const { datos, cambiar, dejar } = useSalud();
  const [era] = useState(() => datos.remedios.find((r) => r.id === id));
  const [primero] = useState<LoDeRemedio>(() => (era ? { nombre: era.nombre, dice: era.dice, alDia: era.alDia, quedan: era.quedan } : { nombre: '', dice: '', alDia: 1, quedan: UNA_CAJA }));
  const [x, setX] = useState(borrador ?? primero);
  const pon = (y: Partial<LoDeRemedio>) => setX((antes) => ({ ...antes, ...y }));
  const [falta, setFalta] = useState(false);
  const campo = useRef<HTMLInputElement>(null);

  const aMedias = JSON.stringify(x) !== JSON.stringify(primero);
  const cerrar = () => {
    if (aMedias) dejar({ que: 'remedio', id, borrador: x });
    alCerrar();
  };
  const nombre = enMayuscula(limpiar(x.nombre));
  const guardar = async () => {
    if (!nombre) {
      setFalta(true);
      return campo.current?.focus();
    }
    const suyo = { ...x, nombre, dice: enMayuscula(limpiar(x.dice)) };
    if (await cambiar((d) => (era ? cambiarRemedio(d, era.id, suyo) : agregarRemedio(d, suyo)), era ? 'Quedó cambiado' : `${nombre} quedó en tu lista`)) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => borrarRemedio(d, era!.id), `${era!.nombre} ya no está en tu lista`)) alCerrar();
  };
  return (
    <Hoja
      titulo={era ? 'Cambiar lo que tomas' : 'Algo que tomas'}
      clase="modulo-salud sa-letra"
      alCerrar={cerrar}
      aMedias={aMedias}
      foco={era || borrador ? undefined : campo}
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={era && { etiqueta: 'Quitar de la lista', accion: quitar }} />}
    >
      <CampoTexto etiqueta="Cómo se llama" campo={campo} valor={x.nombre} alCambiar={(v) => pon({ nombre: v })} maximo={LARGO.nombre} ejemplo="Como dice la caja" error={falta && !nombre ? 'Escribe cómo se llama.' : undefined} />
      <CampoTexto etiqueta="Cómo te dijo el médico" valor={x.dice} alCambiar={(dice) => pon({ dice })} maximo={LARGO.dice} ejemplo="Una después del almuerzo" />
      <div>
        <span className="etiqueta">Cuántas al día</span>
        <Chips titulo="Cuántas al día" opciones={[...new Set([...AL_DIA, primero.alDia])].map((n) => [String(n), String(n)] as const)} valor={String(x.alDia)} alCambiar={(n) => pon({ alDia: Number(n) })} />
      </div>
      <div>
        <label className="interruptor">
          <span>
            Contar cuántas me quedan
            <small>{x.quedan === null ? 'Para unas gotas o un jarabe, déjalo así.' : 'Baja sola cada vez que marcas. Te digo cuándo pedir más.'}</small>
          </span>
          <input type="checkbox" role="switch" checked={x.quedan !== null} onChange={(e) => pon({ quedan: e.target.checked ? (primero.quedan ?? UNA_CAJA) : null })} />
        </label>
        {x.quedan !== null && <MasMenos n={x.quedan} de="" que="una" escribir="Cuántas te quedan" min={TOPE.quedan[0]} max={TOPE.quedan[1]} alCambiar={(quedan) => pon({ quedan })} />}
      </div>
    </Hoja>
  );
}
