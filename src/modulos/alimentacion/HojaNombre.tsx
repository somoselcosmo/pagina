import { useRef, useState } from 'react';
import { ajustes, LARGO_NOMBRE } from '../../base/ajustes';
import { limpiar } from '../../base/formato';
import { useGuardar } from '../../piezas/avisos';
import { Campos, CampoTexto } from '../../piezas/Campo';
import Hoja from '../../piezas/Hoja';

/** El nombre con el que saluda el diario. Es opcional: vacío, saluda sin nombre. */
export default function HojaNombre({ alCerrar }: { alCerrar: () => void }) {
  const [era] = useState(() => ajustes.valor().nombre);
  const [nombre, setNombre] = useState(era);
  const campo = useRef<HTMLInputElement>(null);
  const poner = (n: string) => ajustes.cambiar((a) => ({ ...a, nombre: n }));
  const listo = limpiar(nombre);
  const guardar = useGuardar();
  const terminar = async () => {
    if (listo === era) return alCerrar();
    if (await guardar(() => poner(listo), { texto: listo ? 'Nombre guardado' : 'Nombre quitado', deshacer: () => poner(era) })) alCerrar();
  };
  return (
    <Hoja
      titulo="Tu nombre"
      subtitulo="Es para saludarte en el diario. Es opcional y se queda en este celular."
      alCerrar={alCerrar}
      foco={campo}
      aMedias={nombre !== era}
      pie={
        <button type="button" className="boton" onClick={terminar}>
          Guardar nombre
        </button>
      }
    >
      <Campos alTerminar={terminar}>
        <CampoTexto etiqueta="Cómo te llamas" campo={campo} valor={nombre} alCambiar={setNombre} maximo={LARGO_NOMBRE} />
      </Campos>
      {era && <p className="ayuda">Si lo dejas vacío, saluda sin nombre.</p>}
    </Hoja>
  );
}
