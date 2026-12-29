import { useEffect, useRef, useState } from 'react';
import { compartirImagen, descargar, puedeCompartirImagen } from '../base/archivos';
import { mayuscula } from '../base/fechas';
import { dinero, limpiar } from '../base/formato';
import { useGuardar } from '../piezas/avisos';
import { CampoTexto } from '../piezas/Campo';
import Hoja from '../piezas/Hoja';
import { usePlata } from '../piezas/plata';
import { losNumeros, mesSolo, type Fuente } from './cuentas';
import { Frasco, renglones } from './Frasco';
import { LARGO, type Foto } from './guardado';
import { pintarPostal } from './imagen';

interface DeHojaNombre {
  mes: string;
  propuestos: readonly string[];
  actual: string;
  alCerrar: () => void;
  alPoner: (nombre: string) => Promise<boolean>;
}
/** Otro de los que propone la app, o uno propio. */
export function HojaNombre({ mes, propuestos, actual, alCerrar, alPoner }: DeHojaNombre) {
  const [suyo, setSuyo] = useState(propuestos.includes(actual) ? '' : actual);
  const poner = async (n: string) => {
    if (!n || (await alPoner(n))) alCerrar();
  };
  return (
    <Hoja titulo={`El nombre de ${mes}`} alCerrar={alCerrar} clase="cs-hoja" pie={<button type="button" className="boton" onClick={() => void poner(limpiar(suyo))}>{limpiar(suyo) ? 'Ponerle este nombre' : 'Dejarlo así'}</button>}>
      <div className="cs-opciones una" role="group" aria-label="Los que propone la app">
        {propuestos.map((n) => (
          <button key={n} type="button" aria-pressed={n === actual} onClick={() => void poner(n)}>
            {n}
          </button>
        ))}
      </div>
      <CampoTexto etiqueta="O escribe el tuyo" valor={suyo} alCambiar={setSuyo} maximo={LARGO.nombre} ejemplo="Vacaciones" />
    </Hoja>
  );
}

/** Lo que uno quiera sembrar: esa no se cuenta sola, y al otro mes se pregunta cómo fue. */
export function HojaSemilla({ mes, actual, alCerrar, alPoner }: { mes: string; actual: string; alCerrar: () => void; alPoner: (texto: string) => Promise<boolean> }) {
  const [texto, setTexto] = useState(actual);
  const campo = useRef<HTMLInputElement>(null);
  const sembrar = async () => {
    if (await alPoner(limpiar(texto))) alCerrar();
  };
  return (
    <Hoja titulo={`Tu semilla de ${mes}`} alCerrar={alCerrar} clase="cs-hoja" foco={campo} pie={<button type="button" className="boton" disabled={!limpiar(texto) && !actual} onClick={() => void sembrar()}>{!limpiar(texto) && actual ? 'Quitarla' : 'Sembrar esta'}</button>}>
      <CampoTexto etiqueta="Algo chiquito y concreto" valor={texto} alCambiar={setTexto} maximo={LARGO.semilla} ejemplo="Llamar a mi mamá los domingos" campo={campo} />
      <p className="ayuda">El otro mes te pregunto cómo te fue. Nada más.</p>
    </Hoja>
  );
}

/** Los números del mes. La plata sale tapada si está tapada en Finanzas, y al cerrar se vuelve a tapar. */
export function HojaNumeros({ f, mes, alCerrar }: { f: Fuente; mes: string; alCerrar: () => void }) {
  const { tapada, plata } = usePlata();
  const [mostrar, setMostrar] = useState(false);
  const { cifras, enRojo } = losNumeros(f, mes);
  const decir = (n: number) => (mostrar ? dinero(n) : plata(n));
  const hayPlata = cifras.some((c) => typeof c.dato !== 'string');
  return (
    <Hoja titulo={`Los números de ${mesSolo(mes)}`} alCerrar={alCerrar} clase="cs-hoja" pie={<button type="button" className="boton" onClick={alCerrar}>Listo</button>}>
      <dl className="cs-cifras">
        {cifras.map(({ que, dato }) => (
          <div key={que}>
            <dt>{que}</dt>
            <dd>{typeof dato === 'string' ? dato : decir(dato.plata)}</dd>
          </div>
        ))}
      </dl>
      {enRojo > 0 && <p className="cs-aclara">{tapada && !mostrar ? 'Salió más de lo que entró.' : `Salieron ${decir(enRojo)} más de lo que entró.`}</p>}
      {tapada && hayPlata && (
        <p className="cs-aclara">
          {mostrar ? 'La plata se ve solo por ahora.' : 'La plata está escondida, como la tienes en Finanzas.'}{' '}
          <button type="button" className="enlace" onClick={() => setMostrar(!mostrar)}>
            {mostrar ? 'Esconderla' : 'Mostrarla'}
          </button>
        </p>
      )}
    </Hoja>
  );
}

const PUEDE_MANDAR = puedeCompartirImagen();
/** Una imagen con el frasco y el nombre del mes, para mandarla. */
export function HojaCompartir({ mes, nombre, capas, alCerrar }: { mes: string; nombre: string; capas: Foto['capas']; alCerrar: () => void }) {
  const postal = useRef<SVGSVGElement>(null);
  const guardar = useGuardar();
  const lista = useRef<Promise<Blob>>(undefined);
  useEffect(() => {
    // Se pinta antes de tocar el botón: el menú de compartir solo sale enseguida de un toque.
    lista.current = pintarPostal(postal.current!);
    lista.current.catch((e) => console.warn('No se pintó la imagen:', e));
  }, []);
  const archivo = `cosecha-${mes}.png`;
  const mandar = () =>
    guardar(
      async () => {
        const imagen = await (lista.current ?? pintarPostal(postal.current!)).catch(() => pintarPostal(postal.current!));
        if (PUEDE_MANDAR) await compartirImagen(archivo, imagen);
        else descargar(archivo, imagen, 'image/png');
      },
      PUEDE_MANDAR ? undefined : { texto: 'La imagen quedó en tus descargas' },
    );
  const l = renglones(nombre, 20).slice(0, 2);
  return (
    <Hoja titulo="Compartir una imagen" alCerrar={alCerrar} clase="cs-hoja" pie={<button type="button" className="boton" onClick={() => void mandar()}>{PUEDE_MANDAR ? 'Compartir' : 'Guardar la imagen'}</button>}>
      <svg className="cs-postal" ref={postal} viewBox="0 0 300 375" role="img" aria-label={`Mi ${mesSolo(mes)}: ${nombre}`}>
        <rect width="300" height="375" fill="#ffc23d" />
        <rect y="318" width="300" height="57" fill="#d9a463" />
        <rect y="318" width="300" height="7" fill="#b67d3e" />
        {l.map((t, i) => (
          <text key={i} x="150" y={(l.length > 1 ? 40 : 54) + i * 30}>
            {t}
          </text>
        ))}
        <g transform="translate(47 88) scale(.69)">
          <Frasco capas={capas} tapa={`${mayuscula(mesSolo(mes))} ${mes.slice(0, 4)}`} />
        </g>
        <text className="chica" x="150" y="355">
          La Colmena
        </text>
      </svg>
      <p className="cs-aclara">No lleva plata, ni ánimo, ni tu frase.</p>
    </Hoja>
  );
}
