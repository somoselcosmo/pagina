import { useRef, useState } from 'react';
import { limpiar } from '../../../base/formato';
import { CampoFecha, CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { borrarSentido, sentir, type LoDeSentido } from '../cambios';
import { enMayuscula } from '../consulta';
import { useSalud } from '../contexto';
import { LARGO } from '../tipos';

/** Corregir o borrar algo que sintió. */
export default function HojaSenti({ id, borrador, alCerrar }: { id: string; borrador?: LoDeSentido; alCerrar: () => void }) {
  const { datos, hoy, cambiar, dejar } = useSalud();
  const [era] = useState(() => datos.senti.find((s) => s.id === id) ?? { fecha: hoy, que: '' });
  const [que, setQue] = useState(borrador?.que ?? era.que);
  const campo = useRef<HTMLInputElement>(null);
  const [fecha, setFecha] = useState(borrador?.fecha ?? era.fecha);
  const aMedias = que !== era.que || fecha !== era.fecha;
  const dice = enMayuscula(limpiar(que));
  const cerrar = () => {
    if (aMedias) dejar({ que: 'senti', id, borrador: { que, fecha } });
    alCerrar();
  };
  const guardar = async () => {
    if (!dice) return campo.current?.focus();
    if (await cambiar((d) => sentir(d, { que: dice, fecha }, id), 'Quedó corregido')) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => borrarSentido(d, id), 'Quedó borrado')) alCerrar();
  };
  return (
    <Hoja titulo="Lo que sentiste" clase="modulo-salud sa-letra" alCerrar={cerrar} aMedias={aMedias} pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={{ etiqueta: 'Borrar', accion: quitar }} />}>
      <CampoTexto etiqueta="Qué sentiste" campo={campo} valor={que} alCambiar={setQue} maximo={LARGO.senti} error={dice ? undefined : 'Escribe qué sentiste.'} />
      <CampoFecha etiqueta="El día" valor={fecha} alCambiar={setFecha} hasta={hoy} obligatoria />
    </Hoja>
  );
}
