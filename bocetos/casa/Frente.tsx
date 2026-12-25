/* El frente de la casa: al entrar se abre en dos, como una casa de muñecas. */
const Pintura = () => (
  <svg viewBox="0 0 360 392" aria-hidden="true" focusable="false">
    <path className="deco f-pared" d="M180 44L328 109H342V358C342 362 340 364 336 364H24C20 364 18 362 18 358V109H32Z" strokeWidth="4" />
    <path className="f-zocalo" d="M20 318H340V358C340 361 339 362 336 362H24C21 362 20 361 20 358Z" />
    <path className="f-rombos" d={Array.from({ length: 10 }, (_, i) => `M${23 + i * 32} 340l13-12 13 12-13 12z`).join('')} />
    <path className="deco" d="M20 317H340" strokeWidth="4" />
    {[74, 286].map((x) => (
      <g key={x} transform={`translate(${x} 146)`}>
        <path className="deco f-postigo" d="M-42 0H-21V48H-42ZM21 0H42V48H21Z" />
        <rect className="deco f-vidrio" x="-21" y="0" width="42" height="48" rx="3" />
        <path className="deco" d="M0 0V48M-21 24H21M-37 10H-26M-37 18H-26M26 10H37M26 18H37" />
        <path className="deco f-matera" d="M-30 50H30L26 62H-26Z" />
        {[-20, -7, 7, 20].map((f, i) => <circle key={f} className="deco" cx={f} cy="47" r="6" style={{ fill: ['#ea6f50', '#ffc53d', '#ff9fb4', '#ffc53d'][i] }} />)}
      </g>
    ))}
    <circle className="deco f-vidrio" cx="180" cy="92" r="15" />
    <path className="deco" d="M180 77V107M165 92H195" />
    <g transform="translate(180 246) scale(1.75)">
      <circle className="f-tinta" cx="-28" cy="0" r="6.600" />
      <circle className="f-tinta" cx="28" cy="0" r="6.600" />
      <circle className="f-brillo" cx="-25.700" cy="-2.300" r="2" />
      <circle className="f-brillo" cx="30.300" cy="-2.300" r="2" />
      <circle className="f-mejilla" cx="-46" cy="14" r="8.500" />
      <circle className="f-mejilla" cx="46" cy="14" r="8.500" />
      <path className="f-boca" d="M-12 8C-7 21 7 21 12 8" />
    </g>
  </svg>
);

export default function Frente({ abierto }: { abierto: boolean }) {
  return (
    <div className="f-frente" data-abierto={abierto || undefined}>
      <div><Pintura /></div>
      <div><Pintura /></div>
    </div>
  );
}
