/* Las instrucciones de Ánimo: mover la cometa, el paraguas, lo importante y dónde está cada cosa. */
import { useState } from 'react';
import { useCajon } from '../../base/cajon';
import { hoyISO } from '../../base/fechas';
import { nuevoId } from '../../base/formato';
import { useColorDeBarra } from '../../base/tema';
import { useDeNoche, useHoy } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import type { NombreIcono } from '../../piezas/Icono';
import Molde, { DATOS_AQUI, LoImportante, type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import type { Clima } from '../dibujos/Cometa';
import type { PropsInstrucciones } from '../ficha';
import { correrCortina, guardarCosa, marcar } from './cambios';
import Cielo from './Cielo';
import { climaDe, CLIMAS } from './climas';
import { BARRA } from './contexto';
import { colaDe } from './cuentas';
import { animo } from './datos';
import { EN_REPOSO } from './Hoy';
import Paraguas from './Paraguas';
import { horaDeAhora } from './textos';
import { LARGO, type Punto } from './tipos';

// ---------- El cielo ----------

function MiCielo({ punto, alSoltar, noche, cola }: { punto?: Punto; alSoltar: (p: Punto) => void; noche: boolean; cola: readonly string[] }) {
  const [inicio] = useState(punto ?? EN_REPOSO);
  /** El clima por donde va pasando la cometa mientras el dedo la lleva. */
  const [pasa, setPasa] = useState<Clima | null>(null);
  const clima = pasa ?? (punto && climaDe(punto));
  return (
    <>
      <div className="ins-cielo">
        <Cielo
          inicio={inicio}
          noche={noche}
          cola={cola}
          alCambiar={setPasa}
          alSoltar={(p) => {
            setPasa(null);
            alSoltar(p);
          }}
        />
      </div>
      <div className="ins-clima" aria-live="polite">
        <div key={clima ?? 'nada'}>
          <strong>{clima ? CLIMAS[clima].nombre : 'Arriba, bien. Abajo, mal.'}</strong>
          {clima ? CLIMAS[clima].dice : 'A la izquierda hay calma, y a la derecha, agitación.'}
        </div>
      </div>
    </>
  );
}

// ---------- El paraguas ----------

function MiParaguas({ texto, alEscribir, noche }: { texto: string; alEscribir: (t: string) => void; noche: boolean }) {
  return (
    <>
      <div className="ins-paraguas">
        <Paraguas noche={noche} vez={0} />
      </div>
      <textarea className="ins-campo" rows={2} value={texto} onChange={(e) => alEscribir(e.target.value)} placeholder="Caminar con mi hermana por la tarde" aria-label="Algo que te hace bien" maxLength={LARGO.texto} autoCapitalize="sentences" />
      <p className="ins-nota">El día que llueva, abres el paraguas y te lo devuelve. También tiene un minuto para respirar.</p>
    </>
  );
}

// ---------- Lo importante, y dónde está cada cosa ----------

const IMPORTANTE: readonly (readonly [NombreIcono, string, string])[] = [
  ['alerta', 'No reemplaza hablar con alguien', 'Si la estás pasando mal, cuéntale a alguien de confianza o a un profesional de la salud. Si estás en peligro o sientes que te puedes hacer daño, llama ya al 123.'],
  ['cometa', 'Quién ve tu cielo', 'Sale en Inicio, en Almanaque y en tu cosecha del mes. Lo del paraguas también sale en Almanaque. El diario no lo lee ningún otro módulo.'],
  DATOS_AQUI,
];
const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Hoy', icono: 'cometa', para: 'Mueves la cometa y dices qué lo trajo. Si cambia, la mueves otra vez.' },
  { texto: 'Diario', icono: 'libreta', para: 'Una hoja por día, para escribir lo que quieras.' },
  { texto: 'Ruana', icono: 'ruana', para: 'Cada día que marcas teje una hilera: ahí ves cómo han sido tus meses.' },
  { texto: 'Paraguas', icono: 'paraguas', para: 'Para los días malos: lo que te hizo bien, y un minuto para respirar.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  useColorDeBarra(BARRA);
  const datos = useCajon(animo);
  const hoy = useHoy();
  const noche = useDeNoche();
  const guardar = useGuardar();
  const [punto, setPunto] = useState<Punto>();
  const [texto, setTexto] = useState('');
  const [cortina, setCortina] = useState(datos.cortina);
  const bien = texto.trim();
  /** Solo se guarda lo que se movió, se escribió o se cambió. */
  const terminar = async () => {
    const nada = !punto && !bien && cortina === datos.cortina;
    if (
      nada ||
      (await guardar(() =>
        animo.cambiar((d) => {
          let x = correrCortina(d, cortina);
          if (punto) x = marcar(x, { ...punto, id: nuevoId(), fecha: hoyISO(), hora: horaDeAhora(), que: [], texto: '' });
          return bien ? guardarCosa(x, { id: nuevoId(), fecha: hoyISO(), texto: bien }) : x;
        }),
      ))
    )
      alTerminar();
  };
  const pasos: PasoDeInstrucciones[] = [
    { id: 'cielo', titulo: '¿Cómo está tu cielo hoy?', dice: 'Mueve la cometa para decir cómo te sientes.', que: <MiCielo punto={punto} alSoltar={setPunto} noche={noche} cola={colaDe(datos.marcas, hoy)} />, boton: punto ? undefined : 'Ahora no' },
    { id: 'paraguas', titulo: 'Un paraguas para los días malos', dice: 'Guarda ahí algo que te hace bien.', que: <MiParaguas texto={texto} alEscribir={setTexto} noche={noche} />, boton: bien ? undefined : 'Ahora no' },
    {
      id: 'importante',
      titulo: 'Antes de empezar',
      dice: 'Tres cosas que sí hay que leer.',
      que: (
        <>
          <LoImportante cosas={IMPORTANTE} />
          <label className="interruptor ins-tapar">
            <span>Tapar mi cielo en Inicio</span>
            <input type="checkbox" role="switch" checked={cortina} onChange={() => setCortina(!cortina)} />
          </label>
        </>
      ),
      importante: true,
      boton: 'Entendido',
    },
    { id: 'donde', titulo: 'Dónde está cada cosa', dice: 'Toca los botones para ver qué hay en cada parte.', que: <DondeEsta de="Ánimo" partes={PARTES} />, boton: 'Entrar a Ánimo' },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
