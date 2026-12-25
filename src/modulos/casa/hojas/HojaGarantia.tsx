import { useRef, useState } from 'react';
import { fechaCorta } from '../../../base/fechas';
import { limpiar, nuevoId } from '../../../base/formato';
import { CampoFecha, CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { ponerGarantia, quitarGarantia } from '../cambios';
import { useCasa } from '../contexto';
import { masMeses } from '../cuentas';
import Pastillas from '../Pastillas';
import { minuscula } from '../textos';
import { LARGO } from '../tipos';

const PLAZOS = [
  { id: '12', texto: '1 año' },
  { id: '24', texto: '2 años' },
  { id: '36', texto: '3 años' },
  { id: 'otra', texto: 'Otra fecha' },
] as const;
type Plazo = (typeof PLAZOS)[number]['id'];

/** Poner una garantía en la nevera, o corregirla. */
export default function HojaGarantia({ id: cual, alCerrar }: { id?: string; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useCasa();
  // Lo que se corrige se queda como estaba al abrir, aunque se quite.
  const [era] = useState(() => datos.garantias.find((g) => g.id === cual));
  const [id] = useState(() => era?.id ?? nuevoId());
  const [nombre, setNombre] = useState(era?.nombre ?? '');
  const [compra, setCompra] = useState(era ? era.compra : hoy);
  const [plazo, setPlazo] = useState<Plazo>(() => (era ? (PLAZOS.find((p) => p.id !== 'otra' && era.compra && masMeses(era.compra, Number(p.id)) === era.hasta)?.id ?? 'otra') : '12'));
  const [otra, setOtra] = useState(era?.hasta ?? '');
  const [nota, setNota] = useState(era?.nota ?? '');
  const [reviso, setReviso] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const hasta = plazo === 'otra' ? otra : masMeses(compra || hoy, Number(plazo));

  const guardar = async () => {
    setReviso(true);
    if (!limpiar(nombre)) return campo.current?.focus();
    if (!hasta) return;
    if (await cambiar((d) => ponerGarantia(d, { id, nombre, compra, hasta, nota }), era ? 'Quedó corregido' : 'Quedó en la nevera')) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => quitarGarantia(d, id), `Se quitó la garantía de ${minuscula(era!.nombre)}`)) alCerrar();
  };
  const cambio = nombre !== (era?.nombre ?? '') || nota !== (era?.nota ?? '') || (era ? compra !== era.compra || hasta !== era.hasta : compra !== hoy || plazo !== '12');
  return (
    <Hoja
      titulo={era ? 'Corregir' : 'Una garantía'}
      subtitulo={era?.nombre}
      clase="modulo-casa"
      alCerrar={alCerrar}
      aMedias={cambio}
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={era && { etiqueta: 'Quitar esta garantía', accion: quitar }} />}
    >
      <CampoTexto etiqueta="Qué compraste" valor={nombre} alCambiar={setNombre} maximo={LARGO.nombre} ejemplo="Licuadora" campo={campo} error={reviso && !limpiar(nombre) ? 'Escribe qué compraste.' : ''} />
      <CampoFecha etiqueta="Cuándo" valor={compra} alCambiar={setCompra} hasta={hoy} />
      <div>
        <p className="etiqueta">Cuánto dura</p>
        <Pastillas etiqueta="Cuánto dura" opciones={PLAZOS} valor={plazo} alEscoger={setPlazo} />
        {plazo !== 'otra' && <p className="ayuda">{hasta < hoy ? 'Fue' : 'Va'} hasta el {fechaCorta(hasta, hoy)}.</p>}
      </div>
      {plazo === 'otra' && (
        <div className="aparece">
          <CampoFecha etiqueta="Hasta qué día va" valor={otra} alCambiar={setOtra} error={reviso && !otra ? 'Escoge hasta qué día va.' : ''} obligatoria />
        </div>
      )}
      <CampoTexto etiqueta="Dónde está la factura (opcional)" valor={nota} alCambiar={setNota} maximo={LARGO.nota} ejemplo="En el cajón de la sala" />
    </Hoja>
  );
}
