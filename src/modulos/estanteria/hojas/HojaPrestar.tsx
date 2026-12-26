import { useRef, useState } from 'react';
import { limpiar } from '../../../base/formato';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { prestar } from '../cambios';
import { useEstanteria } from '../contexto';
import { gente } from '../cuentas';
import { lo } from '../textos';
import { TOPE, type Cosa } from '../tipos';

export default function HojaPrestar({ x, alCerrar }: { x: Cosa; alCerrar: () => void }) {
  const { datos, hoy, cambiar, cerrarTodo } = useEstanteria();
  const [a, setA] = useState('');
  const [reviso, setReviso] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const falta = !limpiar(a);
  const guardar = async () => {
    setReviso(true);
    if (falta) return campo.current?.focus();
    if (await cambiar((d) => prestar(d, x.id, a, hoy), `Queda el hueco: ${lo(x)} tiene ${limpiar(a)}`)) cerrarTodo();
  };
  const conocidos = gente(datos.cosas);
  return (
    <Hoja titulo={`¿A quién se ${lo(x)} prestas?`} subtitulo={x.titulo} clase="modulo-estanteria" alCerrar={alCerrar} aMedias={!falta} pie={<Pie texto={`Prestar${lo(x)}`} alGuardar={guardar} />}>
      {conocidos.length > 0 && (
        <div className="opciones" role="group" aria-label="Gente que ya nombraste">
          {conocidos.map((n) => (
            <button type="button" className="opcion" key={n} aria-pressed={a === n} onClick={() => setA(n)}>
              <span>{n}</span>
            </button>
          ))}
        </div>
      )}
      <CampoTexto etiqueta={conocidos.length ? 'O escribe el nombre' : 'Su nombre'} valor={a} alCambiar={setA} maximo={TOPE.persona} campo={campo} error={reviso && falta ? 'Escribe un nombre.' : ''} />
      <p className="suave">En la repisa queda el hueco con su nombre, para que no se te olvide.</p>
    </Hoja>
  );
}
