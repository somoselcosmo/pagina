import type { ReactNode } from 'react';
import type { IdMotivo } from './tipos';

/*
 * Lo que va dibujado en las tapas, sobre un cuadro de 120 por 172. Son dibujos de aquí: no es la portada de verdad de
 * ningún libro. Se pintan con los colores de su tela (estilos/cosas.css).
 */

const Mariposa = ({ en, giro, grande = 1 }: { en: string; giro: number; grande?: number }) => (
  <g transform={`translate(${en}) rotate(${giro}) scale(${grande})`}>
    <path className="e-acento" d="M0 0C-5-17-27-19-26-4C-25 7-9 7 0 2C9 7 25 7 26-4C27-19 5-17 0 0Z" />
    <path className="e-tinta" opacity=".85" d="M0 3C-9 5-18 10-14 18C-9 24-2 13 0 5C2 13 9 24 14 18C18 10 9 5 0 3Z" />
    <path className="e-raya" strokeWidth="3" d="M0-4V14" />
  </g>
);
const Hoja = ({ en, giro = 0, grande, atras }: { en: string; giro?: number; grande: number; atras?: true }) => (
  <g transform={`translate(${en}) rotate(${giro}) scale(${grande})`}>
    <path className={atras ? 'e-acento' : 'e-hondo'} d="M0 0C-26-22-24-62 0-92C24-62 26-22 0 0Z" />
    <path className={atras ? 'e-raya' : 'e-raya e-raya-clara'} strokeWidth="3" d="M0 0V-76M0-20L-12-34M0-20L12-34M0-42L-11-55M0-42L11-55" />
  </g>
);

export const MOTIVOS: Record<IdMotivo, ReactNode> = {
  mariposas: (
    <>
      <Mariposa en="38 96" giro={-18} />
      <Mariposa en="86 82" giro={20} grande={0.72} />
      <Mariposa en="76 134" giro={10} grande={1.05} />
    </>
  ),
  selva: (
    <>
      <Hoja en="22 178" giro={-14} grande={1.15} atras />
      <Hoja en="100 178" giro={16} grande={1.2} atras />
      <Hoja en="60 182" grande={1.25} />
    </>
  ),
  sol: (
    <>
      <circle className="e-acento" cx="60" cy="112" r="30" />
      <path className="e-raya e-raya-acento" strokeWidth="7" d="M60 66V72M60 152V158M14 112H20M100 112H106M28 80l4 4M88 140l4 4M92 80l-4 4M32 140l-4 4" />
    </>
  ),
  luna: (
    <>
      <path className="e-acento" d="M84 136A38 38 0 1 1 62 72A31 31 0 0 0 84 136Z" />
      <path className="e-raya e-raya-tinta" strokeWidth="7" d="M94 80h.01M84 100h.01M22 78h.01M100 112h.01" />
    </>
  ),
  monte: (
    <>
      <circle className="e-acento" cx="84" cy="84" r="14" />
      <path className="e-hondo" d="M-5 172L42 88L74 140L88 120L125 172Z" />
      <path className="e-tinta" d="M42 88L30 110L38 106L44 113L54 108Z" />
    </>
  ),
  olas: (
    <>
      <path className="e-acento" d="M0 104C16 88 26 88 40 102S68 116 82 102S108 88 120 100V172H0Z" />
      <path className="e-hondo" d="M0 126C16 112 28 112 42 124S70 138 84 124S108 112 120 122V172H0Z" />
      <path className="e-raya e-raya-tinta" strokeWidth="4" d="M18 150h20M60 156h26" />
    </>
  ),
  ojo: (
    <>
      <path className="e-tinta" d="M10 112C34 78 86 78 110 112C86 146 34 146 10 112Z" />
      <circle className="e-acento" cx="60" cy="112" r="20" />
      <circle className="e-hondo" cx="60" cy="112" r="9" />
    </>
  ),
  casa: (
    <>
      <path className="e-acento" d="M24 158V110L60 80L96 110V158Z" />
      <path className="e-raya" strokeWidth="7" d="M14 116L60 77L106 116" />
      <path className="e-hondo" d="M50 158V132a10 10 0 0 1 20 0V158Z" />
    </>
  ),
  tunel: (
    <>
      <path className="e-hondo" d="M10 172V118a50 50 0 0 1 100 0V172Z" />
      <path className="e-tela" d="M28 172V120a32 32 0 0 1 64 0V172Z" />
      <path className="e-hondo" d="M42 172V122a18 18 0 0 1 36 0V172Z" />
      <circle className="e-acento" cx="60" cy="130" r="8" />
    </>
  ),
  corazon: <path className="e-acento" d="M60 154C16 122 20 82 44 82C54 82 60 92 60 98C60 92 66 82 76 82C100 82 104 122 60 154Z" />,
  rayuela: <path className="e-raya e-raya-acento" strokeWidth="5" d="M45 142h30v24H45zM30 116h30v26H30zM60 116h30v26H60zM45 90h30v26H45zM45 90a15 15 0 0 1 30 0" />,
  estrella: <path className="e-acento" d="M60 70l12 28 30 3-23 20 7 30-26-16-26 16 7-30-23-20 30-3z" />,
  gallina: (
    <>
      <path className="e-raya e-raya-acento" strokeWidth="5" d="M50 146v16M66 146v16" />
      <path className="e-acento" d="M24 118C24 94 46 92 56 104C66 112 78 106 82 84C98 84 102 112 90 132C78 152 34 152 24 118Z" />
      <circle className="e-hondo" cx="84" cy="98" r="3.5" />
      <path className="e-tinta" d="M95 98l12 5-12 5z" />
    </>
  ),
};
