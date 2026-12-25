// La matera de Hábitos y sus flores, dibujadas aquí. Todo sale como texto SVG.
export const COLORES = {
  //          pétalo     línea      centro     capullo
  naranja: ['#f9a267', '#a9500f', '#ffe49a', '#fde3d0'],
  dorado: ['#fbd661', '#95700a', '#c87f35', '#fcf0c4'],
  azul: ['#93bdf7', '#2a5cab', '#fff1b5', '#dceafe'],
  morado: ['#c0a8f2', '#5d4299', '#ffe08a', '#ece5fe'],
  rosado: ['#f7a3ba', '#a13a5c', '#fff0c4', '#fee3ea'],
  turquesa: ['#7fd6d3', '#13696b', '#fff1b5', '#d6f5f4'],
  rojo: ['#f48c82', '#98312c', '#ffe49a', '#fee3df'],
};
const PETALOS = {
  margarita: [9, 'M0 0C-10-9-11-31 0-36C11-31 10-9 0 0Z', 10.5],
  sol: [12, 'M0 0C-8-12-8-27 0-37C8-27 8-12 0 0Z', 13],
  cinco: [5, 'M0 0C-25-5-25-35 0-35C25-35 25-5 0 0Z', 9],
  estrella: [6, 'M0 0C-17-10-15-25 0-38C15-25 17-10 0 0Z', 9],
  corazon: [6, 'M0 0C-18-9-21-32-9-36C-4-37.500-1-35 0-31C1-35 4-37.500 9-36C21-32 18-9 0 0Z', 9.5],
};
export function flor(forma, color, { linea = 4.2, centro, sinCentro } = {}) {
  const [c1, c2, c3] = COLORES[color];
  const [n, d, r] = PETALOS[forma];
  let s = `<g fill="${c1}" stroke="${c2}" stroke-width="${linea}" stroke-linejoin="round">`;
  for (let i = 0; i < n; i++) s += `<path d="${d}" transform="rotate(${(360 / n) * i})"/>`;
  s += '</g>';
  return s + (sinCentro ? '' : `<circle r="${r}" fill="${centro ?? c3}" stroke="${c2}" stroke-width="${linea}"/>`);
}
export function capullo(color, linea = 4.2) {
  const [c1, c2, , c4] = COLORES[color];
  return `<g stroke-width="${linea}" stroke-linejoin="round" stroke-linecap="round">
    <path d="M0 3C-16-3-14-27 0-39C14-27 16-3 0 3Z" fill="${c4}" stroke="${c2}"/>
    <path d="M1-35C-7-25-7-16-3-9" fill="none" stroke="${c1}"/>
    <path d="M0 6C-15 4-18-8-14-18C-8-13-3-9 0-8C3-9 8-13 14-18C18-8 15 4 0 6Z" fill="#8ccb62" stroke="#457a28"/></g>`;
}
const punto = (p, t) => {
  const u = 1 - t;
  const f = (k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k];
  return [f(0), f(1)];
};
const HOJA = 'M0 0C5-15 23-21 38-14C31 3 14 9 0 0Z';
function tallo({ x, y }, base, i) {
  const [bx, by] = [150 + (x - 150) * 0.52, base];
  const p = [[bx, by], [bx + (x - bx) * 0.1, by - (by - y) * 0.45], [x, y + (by - y) * 0.45], [x, y]];
  let s = `<path d="M${p.map((q) => q.join(' ')).join(' ').replace(/^(\S+ \S+) /, '$1C')}" fill="none" stroke="#457a28" stroke-width="9.500" stroke-linecap="round"/><path d="M${p.map((q) => q.join(' ')).join(' ').replace(/^(\S+ \S+) /, '$1C')}" fill="none" stroke="#6fae45" stroke-width="4" stroke-linecap="round"/>`;
  const largo = by - y;
  const cuantas = largo > 150 ? 3 : largo > 90 ? 2 : 1;
  for (let k = 0; k < cuantas; k++) {
    const [hx, hy] = punto(p, 0.36 + k * 0.17);
    const lado = (i + k) % 2 ? 1 : -1;
    s += `<path d="${HOJA}" transform="translate(${hx} ${hy}) scale(${lado * 0.82} .82) rotate(-12)" fill="#8ccb62" stroke="#457a28" stroke-width="4.800" stroke-linejoin="round"/>`;
  }
  return s;
}
const SILUETA = 'M150 236H76C63 236 56 244 57 254L58 262C59 272 66 277 75 278L90 364C92 378 102 386 116 386H184C198 386 208 378 210 364L225 278C234 277 241 272 242 262L243 254C244 244 237 236 224 236H150';
const ADORNOS = {
  liso: '',
  zigzag: '<path d="M80 257l10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8" />',
  puntos: Array.from({ length: 8 }, (_, i) => `<path d="M${83 + i * 19.2} 257h.01" stroke-width="7"/>`).join(''),
  ondas: '<path d="M78 257c6-9 12-9 18 0s12 9 18 0 12-9 18 0 12 9 18 0 12-9 18 0 12 9 18 0 12-9 18 0 12 9 18 0" />',
  rayas: Array.from({ length: 9 }, (_, i) => `<path d="M${82 + i * 17} 249v16"/>`).join(''),
};
export const CARAS = {
  bien: '<circle class="ojo" cx="-27" cy="0" r="6.600"/><circle class="ojo" cx="27" cy="0" r="6.600"/><circle class="brillo" cx="-24.700" cy="-2.300" r="2"/><circle class="brillo" cx="29.300" cy="-2.300" r="2"/><path class="tinta" d="M-9 8C-5 16 5 16 9 8" stroke-width="4.400"/>',
  feliz: '<path class="tinta" d="M-36 3C-33-6-23-6-20 3M20 3C23-6 33-6 36 3" stroke-width="4.800"/><path class="tinta" d="M-12 8C-7 21 7 21 12 8" stroke-width="4.400"/>',
};
const MEJILLAS = '<ellipse class="mejilla" cx="-42" cy="11" rx="8.500" ry="5.500"/><ellipse class="mejilla" cx="42" cy="11" rx="8.500" ry="5.500"/>';
export function colibri() {
  return `<g stroke-linejoin="round" stroke-linecap="round" stroke="#125a57" stroke-width="4">
    <path d="M27 6C12-12 9-42 22-64C40-50 49-22 43 6Z" fill="#c4eeea" opacity=".95"/>
    <path d="M60 40C70 44 84 58 92 74L78 70L78 82C68 74 58 62 54 48Z" fill="#1f8f8a"/>
    <path d="M1-3C1-15 12-21 22-18C34-15 39-4 46 7C55 20 63 33 66 46C50 50 30 44 20 30C13 21 11 13 7 8C3 6 1 2 1-3Z" fill="#35b8ad"/>
    <path d="M7 8C12 6 20 8 25 14C32 24 45 40 66 46C50 50 30 44 20 30C13 21 11 13 7 8Z" fill="#fff6e6"/>
    <path d="M2 2C9 0 19 3 25 14C19 19 12 17 8 10C4 8 2 5 2 2Z" fill="#ef5b86" stroke="#9c2450" stroke-width="3.400"/>
    <path d="M36 10C40-16 64-42 94-46C94-20 76 8 50 24C42 24 36 18 36 10Z" fill="#8fdcd5"/>
    <path d="M50 12C58-6 70-20 84-30M56 16C64 4 74-6 84-12" fill="none" stroke="#35a79f" stroke-width="3"/>
    <path d="M1 0L-36 7" stroke="#233" stroke-width="4.200"/></g>
    <circle cx="14" cy="-6" r="3.700" fill="#123"/><circle cx="15.200" cy="-7.200" r="1.200" fill="#fff"/>`;
}
let n = 0;
/** flores: [{ forma, color, x, y, abierta, gira }] */
export function matera({ flores, parte = 0, cara = 'bien', adorno = 'liso', barro = 'barro', ventana, conColibri, luciernagas, texto = '', caja = '0 0 300 400' }) {
  const id = `m${++n}`;
  const atras = [...flores].sort((a, b) => a.y - b.y);
  const p = Math.min(1, parte) * 100;
  const cielo = {
    dia: ['#cfe8fb', '#eef7fb', '<path d="M40 214c0-10 9-16 18-13 5-13 24-13 28 0 10-2 16 4 16 13zM186 60c0-9 8-14 16-12 4-11 21-11 24 0 9-1 14 4 14 12z" fill="#fff" opacity=".95"/>'],
    noche: ['#1d2750', '#3a3d72', '<path d="M232 66a19 19 0 1 1-15-32 15.500 15.500 0 0 0 15 32z" fill="#ffe9a6"/><path d="M70 72h.01M112 44h.01M178 34h.01M58 168h.01M238 150h.01M196 128h.01" stroke="#fff6d8" stroke-width="5.500" stroke-linecap="round"/><path d="M96 82h.01M150 88h.01M224 190h.01M84 200h.01" stroke="#c9cdf5" stroke-width="4" stroke-linecap="round"/>'],
  }[ventana];
  const marco = 'M28 392V138C28 62 82 10 150 10C218 10 272 62 272 138V392Z';
  return `<svg class="matera m-${barro}" viewBox="${caja}" aria-hidden="true">
    <defs><radialGradient id="${id}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="var(--m1)"/><stop offset="1" stop-color="var(--m2)"/></radialGradient>
    ${cielo ? `<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cielo[0]}"/><stop offset=".8" stop-color="${cielo[1]}"/></linearGradient><clipPath id="${id}k"><path d="${marco}"/></clipPath>` : ''}</defs>
    ${cielo ? `<path d="${marco}" fill="url(#${id}c)"/><g clip-path="url(#${id}k)">${cielo[2]}</g><rect x="8" y="384" width="284" height="15" rx="7.500" fill="var(--repisa)"/>` : ''}
    <g>${atras.map((f, i) => tallo(f, 262, i)).join('')}</g>
    <g>${atras.map((f) => `<g transform="translate(${f.x} ${f.y}) rotate(${f.gira ?? 0}) scale(${f.talla ?? 0.9})">${f.abierta ? flor(f.forma, f.color) : capullo(f.color)}</g>`).join('')}</g>
    <path d="${SILUETA}Z" fill="url(#${id})"/>
    <g class="pista" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M84 279H216" stroke-width="5"/><g stroke-width="4.500">${ADORNOS[adorno]}</g><path d="${SILUETA}Z" stroke-width="14"/></g>
    ${p ? `<path class="avance" d="${SILUETA}" pathLength="100" stroke-dasharray="${p} 100" stroke-dashoffset="${p / 2 - 50}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    <g transform="translate(150 320) scale(1.120)">${MEJILLAS}${CARAS[cara]}</g>
    ${luciernagas ? [[20, 88], [122, 118], [178, 142], [232, 118], [66, 196], [276, 96], [128, 6], [236, 206]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(${i % 3 ? 1 : 1.25})"><circle r="15" fill="#fff3a0" opacity=".16"/><circle r="8.500" fill="#fff3a0" opacity=".35"/><circle r="4" fill="#fffbd0"/></g>`).join('') : ''}
    ${conColibri ? `<g transform="translate(${conColibri})">${colibri()}</g>` : ''}${texto}</svg>`;
}
/** El redondel de un renglón: por hacer, por la mitad, o florecido. */
export function redondel({ forma, color, icono, hecho, parte }) {
  const [, c2] = COLORES[color];
  if (hecho) return `<svg class="redondel" viewBox="-42 -42 84 84" aria-hidden="true">${flor(forma, color, { linea: 3.8, sinCentro: true })}<circle r="17.500" fill="${c2}"/><path d="M-7.500 .8l5.200 5.400L8-6.200" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const L = 2 * Math.PI * 34;
  return `<svg class="redondel" viewBox="-42 -42 84 84" data-color="${color}" aria-hidden="true"><circle r="34" fill="var(--panel)" stroke="${parte ? 'var(--cs)' : 'var(--borde)'}" stroke-width="${parte ? 7 : 4}"/>${parte ? `<circle r="34" fill="none" stroke="var(--c)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${L * parte} ${L}" transform="rotate(-90)"/>` : ''}<g transform="translate(-21.600 -21.600) scale(1.800)" fill="none" stroke="var(--ct)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONOS[icono]}</g></svg>`;
}
export const ICONOS = {
  atras: '<path d="M14.700 5.300 8 12l6.700 6.700"/>', adelante: '<path d="M9.300 5.300 16 12l-6.700 6.700"/>', mas: '<path d="M12 5v14M5 12h14"/>', cerrar: '<path d="M6 6l12 12M18 6 6 18"/>', listo: '<path d="m5 12.800 4.500 4.500L19.200 7.400"/>',
  gota: '<path d="M12 3.500s6.500 6.800 6.500 11a6.500 6.500 0 0 1-13 0c0-4.200 6.500-11 6.500-11z"/>',
  libro: '<path d="M12 6.800C10 5.200 7 4.700 3.800 5v13.200c3.200-.3 6.200.2 8.200 1.800 2-1.600 5-2.100 8.200-1.800V5C17 4.700 14 5.200 12 6.800zM12 6.800V20"/>',
  cama: '<path d="M3.500 19v-6.200a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V19M3.500 16.200h17M5.500 10.800V7a1.800 1.800 0 0 1 1.800-1.800h9.400A1.800 1.800 0 0 1 18.500 7v3.800M9 10.800V9h6v1.800"/>',
  zapato: '<path d="M3.500 8.200c1.800 1.300 3.700 1 5-.9l4.300 4.500c1 1 2.300 1.500 3.700 1.700l1.600.2a2.700 2.700 0 0 1 2.400 2.700v1.800H3.500zM3.500 15.300h17M10.300 11.200l1.700-1.300"/>',
  billete: '<rect x="3" y="6.500" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.400"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  luna: '<path d="M19.800 14.600A8.200 8.200 0 0 1 9.400 4.200a8.200 8.200 0 1 0 10.400 10.400z"/>',
  amanecer: '<path d="M3 18.500h18M6.800 15a5.200 5.200 0 0 1 10.400 0M12 4v2.500M4.500 8.500l1.700 1.500M19.500 8.500 17.800 10"/>',
  flor: '<circle cx="12" cy="8.500" r="1.900"/><path d="M12 6.600a2.500 2.500 0 1 1 1.800 1.300 2.500 2.500 0 1 1-1.100 2.400 2.500 2.500 0 1 1-1.400 0 2.500 2.500 0 1 1-1.100-2.400A2.500 2.500 0 1 1 12 6.600M12 13v7.500M12 19c-3.600.4-5.300-1-5.700-3.700 3.200-.2 5.100 1 5.700 3.700"/>',
  jardin: '<path d="M7.500 13.500h9l-1.200 7H8.700zM6.500 13.500h11M12 13.500V8M12 10.500C8.500 11 6 9.300 5.500 5.500 9 5 11.500 6.800 12 10.500M12 8.500c.3-3 2.300-5 6-5 .2 3.500-2 5.500-6 5"/>',
  lapiz: '<path d="M4.500 19.500l.9-3.900L15.800 5.200a1.900 1.900 0 0 1 2.700 0l.3.300a1.900 1.900 0 0 1 0 2.700L8.400 18.600z"/>',
  calendario: '<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>',
};
export const icono = (que, t = 24, g = 2) => `<svg class="icono" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round">${ICONOS[que]}</svg>`;
