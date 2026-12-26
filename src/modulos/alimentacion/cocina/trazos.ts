/*
 * Los dibujos de la Cocina, hechos para la app: lo que se echa a la olla (64 × 64) y los platos servidos, vistos desde
 * arriba (200 × 200). Son SVG en texto, siempre los mismos: aquí nunca entra algo que haya escrito la persona. Se muestran
 * con las piezas de Dibujos.tsx.
 */

type N = number;
const linea = (d: string, c: string, a = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${a}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forma = (d: string, f: string, c: string, a = 2.6) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${a}" stroke-linejoin="round" stroke-linecap="round"/>`;
const bola = (x: N, y: N, r: N, f: string, c = 'none', a = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${a}"/>`;
const ovalo = (x: N, y: N, a: N, b: N, f: string, c = 'none', g = 0, w = 2.6) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${c}" stroke-width="${w}"${g ? ` transform="rotate(${g} ${x} ${y})"` : ''}/>`;
/** Azar que siempre sale igual, para que los dibujos no cambien. */
const azar = (n: N) => () => {
  n = (n + 0x6d2b79f5) | 0;
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
};
/** Pinta `n` cosas regadas en un círculo de radio `r`. */
function regar(n: N, semilla: N, r: N, pinta: (x: N, y: N, giro: N) => string) {
  const a = azar(semilla);
  return Array.from({ length: n }, () => {
    const [g, d] = [a() * 6.283, Math.sqrt(a()) * r];
    return pinta(100 + Math.cos(g) * d, 100 + Math.sin(g) * d, Math.round(a() * 180));
  }).join('');
}

const tazon = (monton: string, puntos: string, borde: string) => {
  const a = azar(monton.length + puntos.charCodeAt(2));
  return forma('M12 32C14 18 24 14 32 14S50 18 52 32Z', monton, borde) + Array.from({ length: 9 }, () => ovalo(19 + a() * 26, 20 + a() * 9, 2.6, 1.8, puntos, 'none', Math.round(a() * 180))).join('')
    + forma('M8 32H56C56 45 47 54 32 54S8 45 8 32Z', '#fdfbf1', '#4a6a2a') + linea('M15 40C18 46 23 49 29 50', '#cfdaae', 2.6);
};
const frasco = (f: string, c: string, tapa: string) => forma('M18 24H46C49 27 50 30 50 34V52C50 55 48 57 45 57H19C16 57 14 55 14 52V34C14 30 15 27 18 24Z', f, c) + forma('M17 13H47V23H17Z', tapa, c) + forma('M14 35H50V48H14Z', '#fffaf0', c, 2);

export const COSA: Record<string, string> = {
  papa: forma('M10 36C9 22 23 12 38 15S59 30 54 43 33 56 22 52 11 45 10 36Z', '#dcb886', '#8a5f33') + bola(26, 27, 1.8, '#8a5f33') + bola(41, 34, 1.8, '#8a5f33') + bola(29, 43, 1.8, '#8a5f33') + linea('M19 30C20 25 24 22 28 21', '#f3dcb8'),
  criolla: ovalo(24, 27, 15, 12.5, '#ffd65a', '#b98310', -20) + ovalo(42, 41, 15, 12.5, '#f7c63c', '#b98310', 14) + bola(21, 27, 1.5, '#b98310') + bola(45, 43, 1.5, '#b98310') + linea('M33 37C35 33 38 32 42 32', '#ffedb0'),
  mazorca: `<g transform="rotate(38 32 32)">${forma('M22 30C22 14 27 5 32 5S42 14 42 30V44H22Z', '#ffd447', '#b98310')}${linea('M27 12V42M32 7V42M37 12V42M23 20H41M22 28H42M22 36H42', '#dda41f', 1.8)}${forma('M32 60C16 56 14 40 18 28C24 34 29 42 32 60Z', '#8fbe4f', '#4a6a2a')}${forma('M32 60C48 56 50 40 46 28C40 34 35 42 32 60Z', '#7dad40', '#4a6a2a')}</g>`,
  cebollal: `<g transform="rotate(32 32 34)">${linea('M30 32L22 6M32 32V4M34 32L43 7', '#4a6a2a', 9)}${linea('M30 32L22 6M32 32V4M34 32L43 7', '#7dad40', 4.6)}${forma('M26 30H38V44C41 48 40 55 32 55S23 48 26 44Z', '#fbfdf0', '#7a8a5c')}${linea('M29 56L27 61M32 56V62M35 56L37 61', '#7a8a5c', 2)}</g>`,
  cebolla: forma('M32 8C33 15 36 17 42 20C53 25 56 33 54 41C52 51 43 56 32 56S12 51 10 41C8 33 11 25 22 20C28 17 31 15 32 8Z', '#b4577f', '#6d2747') + linea('M32 20C22 28 20 42 27 54M32 20C42 28 44 42 37 54', '#e4a2bd', 2.4),
  tomate: forma('M32 17C46 11 57 21 56 36C55 49 45 56 32 56S9 49 8 36C7 21 18 11 32 17Z', '#e2533d', '#8f2415') + forma('M32 18L22 12L27 20L18 23L29 23L32 31L35 23L46 23L37 20L42 12Z', '#7dad40', '#4a6a2a', 2) + linea('M15 34C15 29 17 26 20 25', '#f7a08f'),
  zanahoria: `<g transform="rotate(42 32 32)">${linea('M32 16L25 4M32 16V2M32 16L39 4', '#5d8a33', 5)}${forma('M21 20C21 14 43 14 43 20C43 34 36 52 32 60C28 52 21 34 21 20Z', '#f08a32', '#a34d0b')}${linea('M23 27H30M34 35H40M27 43H32', '#a34d0b', 2)}</g>`,
  platano: forma('M8 22C12 42 28 54 52 50C56 49 58 45 55 43C38 44 24 36 17 19C15 15 7 17 8 22Z', '#8bb548', '#46641f') + linea('M14 24C20 38 32 46 48 47', '#c6e08a', 2.4) + forma('M8 22L6 13L13 11L17 19Z', '#6b5a2c', '#3c3216', 2),
  yuca: `<g transform="rotate(-28 32 32)">${forma('M8 24C24 17 42 18 52 23V42C40 47 22 46 8 38C3 34 3 28 8 24Z', '#8a5a34', '#4c2d15')}${ovalo(52, 32.5, 6, 10, '#fffaf0', '#4c2d15')}${linea('M18 26L24 25M16 35L25 37M33 28L40 27M32 39L38 39', '#c0895a', 2)}</g>`,
  ahuyama: forma('M6 26C14 50 50 50 58 26C52 60 12 60 6 26Z', '#4f7a4a', '#2c4a2a') + forma('M6 26C20 36 44 36 58 26C52 46 40 51 32 51S12 46 6 26Z', '#f59a2f', '#a34d0b') + ovalo(25, 38, 2.2, 3.4, '#fff0c9') + ovalo(33, 40, 2.2, 3.4, '#fff0c9') + ovalo(41, 38, 2.2, 3.4, '#fff0c9'),
  cilantro: linea('M32 60V30M32 46L20 32M32 42L45 28', '#4a6a2a', 3) + [[20, 26], [32, 18], [45, 23]].map(([x, y]) => forma(`M${x} ${y + 9}C${x - 13} ${y + 8} ${x - 11} ${y - 4} ${x - 5} ${y - 4}C${x - 5} ${y - 13} ${x + 6} ${y - 13} ${x + 6} ${y - 4}C${x + 13} ${y - 3} ${x + 12} ${y + 8} ${x} ${y + 9}Z`, '#74a83c', '#3f6620', 2.2)).join(''),
  guascas: linea('M32 60C31 46 32 34 33 22', '#4a6a2a', 3) + [[33, 20, 0], [20, 32, -48], [45, 31, 48], [21, 46, -62], [44, 45, 62]].map(([x, y, g]) => `<g transform="rotate(${g} ${x} ${y})">${forma(`M${x} ${y + 11}C${x - 10} ${y + 3} ${x - 7} ${y - 8} ${x} ${y - 14}C${x + 7} ${y - 8} ${x + 10} ${y + 3} ${x} ${y + 11}Z`, '#5f9440', '#2f5219', 2.2)}</g>`).join(''),
  pimenton: forma('M32 19C40 12 55 16 53 32C52 44 47 56 40 56C36 56 35 53 32 53S28 56 24 56C17 56 12 44 11 32C9 16 24 12 32 19Z', '#d8402f', '#7f1d12') + linea('M32 19C32 13 34 9 39 7', '#4a6a2a', 5) + linea('M19 26C17 31 18 38 20 43', '#f59a88'),
  habichuela: linea('M10 44C22 50 40 36 52 14', '#3f6620', 11) + linea('M10 44C22 50 40 36 52 14', '#7dad40', 6.4) + linea('M16 56C30 58 46 48 58 32', '#3f6620', 11) + linea('M16 56C30 58 46 48 58 32', '#94c255', 6.4),
  pechuga: forma('M14 20C22 8 42 8 52 20C60 31 52 46 38 54C30 58 24 54 22 47C10 42 6 30 14 20Z', '#f7c9b4', '#a65d49') + linea('M22 26C30 22 40 24 45 30M27 36C32 34 37 36 40 40', '#e39f88', 2.6),
  muslo: `<g transform="rotate(40 32 32)">${forma('M28 40H36V54C40 54 41 61 35 61C33 63 30 63 29 61C23 61 24 54 28 54Z', '#fffaf0', '#8c5b3c')}${forma('M16 22C16 8 26 3 32 3S48 8 48 22C48 35 40 43 32 43S16 35 16 22Z', '#efb07f', '#9b5426')}${linea('M23 21C23 14 27 11 31 10', '#fbd9b6')}</g>`,
  carne: forma('M8 46C4 36 13 30 17 30C17 20 30 16 35 22C44 18 52 26 49 33C58 34 60 46 52 50H14C11 50 9 49 8 46Z', '#c9554a', '#7a231b') + linea('M17 38C20 35 24 37 26 40M32 31C35 28 39 30 40 33M38 43C41 40 46 41 48 44M23 30L27 28', '#f0a097', 2.6),
  pescado: forma('M6 33C14 18 34 14 46 28L58 18C56 28 56 38 58 48L46 38C34 52 14 48 6 33Z', '#9fb6bd', '#42585f') + bola(17, 30, 2.6, '#1f2c30') + linea('M25 23C29 29 29 37 25 43M33 26C36 31 36 36 33 41', '#dcebee', 2.4),
  huevo: `<g transform="rotate(-12 26 36)">${forma('M26 16C35 16 42 30 42 40S35 56 26 56S10 50 10 40S17 16 26 16Z', '#f3c9a0', '#a0673a')}</g><g transform="rotate(16 42 38)">${forma('M42 20C50 20 56 32 56 41S50 55 42 55S28 50 28 41S34 20 42 20Z', '#fbe0c4', '#a0673a')}${linea('M34 40C34 34 37 29 40 27', '#fff7ec')}</g>`,
  yema: forma('M10 34C6 20 22 12 32 16C44 8 60 20 54 34C60 48 44 56 32 50C20 58 6 48 10 34Z', '#fffefa', '#b9b190') + bola(32, 33, 11, '#ffb92e', '#c4820c') + linea('M26 30C27 27 30 26 32 26', '#ffe6a6'),
  leche: forma('M16 24L22 10H42L48 24V56C48 58 47 59 45 59H19C17 59 16 58 16 56Z', '#fdfeff', '#4f74ad') + linea('M16 24H48M22 10L26 24', '#4f74ad', 2.4) + forma('M17 42C22 37 27 46 32 42S42 37 47 42V57H17Z', '#a9c9ee', 'none', 0),
  crema: frasco('#fdfeff', '#5c7a9c', '#a9c9ee'), alcaparras: frasco('#9cb868', '#4a5c22', '#6b7f35') + [[22, 41], [30, 43], [38, 40], [44, 44], [26, 45]].map(([x, y]) => bola(x, y, 2.8, '#5c7030')).join(''),
  salsa: frasco('#dc4a36', '#8f2415', '#f3c45c') + forma('M32 45C26 45 24 38 29 38C31 38 32 39 32 39S33 38 35 38C40 38 38 45 32 45Z', '#dc4a36', 'none', 0), mantequilla: forma('M8 34L20 24H56V42L46 52H8Z', '#ffdf7a', '#a9790c') + linea('M8 34H46V52M46 34L56 24', '#a9790c', 2.4),
  queso: forma('M6 40L44 16C54 20 58 28 58 38V50H6Z', '#ffd65a', '#a9790c') + linea('M6 40H58', '#a9790c', 2.4) + bola(20, 46, 2.4, '#e0a92a') + bola(38, 33, 3, '#e0a92a') + bola(46, 45, 2.4, '#e0a92a'),
  aceite: forma('M27 6H37V18C44 22 47 28 47 34V54C47 57 45 59 42 59H22C19 59 17 57 17 54V34C17 28 20 22 27 18Z', '#f6d44c', '#8f6d08') + forma('M26 4H38V12H26Z', '#4f7a27', '#24380f', 2) + forma('M17 36H47V50H17Z', '#fffaf0', '#8f6d08', 2),
  sal: forma('M20 22H44L48 54C48 57 46 59 43 59H21C18 59 16 57 16 54Z', '#fdfeff', '#5c6a72') + forma('M20 22C20 10 44 10 44 22Z', '#a7b4ba', '#5c6a72') + bola(28, 17, 1.5, '#36444b') + bola(33, 15.5, 1.5, '#36444b') + bola(38, 17, 1.5, '#36444b') + linea('M26 38C26 33 37 33 37 37C37 42 26 40 26 45C26 49 38 49 38 44', '#5c6a72', 2.6),
  agua: linea('M46 26C60 24 60 46 46 46', '#4f86a6', 4) + forma('M12 14H48L45 54C45 57 43 58 40 58H20C17 58 15 57 15 54Z', '#eaf6fb', '#4f86a6') + forma('M14 28C20 24 25 32 31 28S42 24 47 28L45 53C45 55 43 56.5 40 56.5H20C17 56.5 16 55 16 53Z', '#8fcdea', 'none', 0) + linea('M22 36V46', '#dff3fb'),
  pasta: `<g transform="rotate(30 32 32)">${linea('M22 6V58M27 5V59M32 4V60M37 5V59M42 6V58', '#b98a2a', 5.4)}${linea('M22 6V58M27 5V59M32 4V60M37 5V59M42 6V58', '#f8dc8d', 3)}${forma('M18 28H46V37H18Z', '#d8402f', '#7f1d12', 2)}</g>`,
  calado: forma('M8 26C8 16 30 14 34 24C38 34 32 44 22 44S8 36 8 26Z', '#e8bd79', '#94601f') + forma('M26 36C26 26 50 24 54 34C58 46 50 55 40 55S26 46 26 36Z', '#f3d29a', '#94601f') + bola(36, 38, 1.8, '#c08a42') + bola(44, 45, 1.8, '#c08a42') + bola(46, 36, 1.8, '#c08a42'),
  hogao: tazon('#e06b3c', '#8dbf4e', '#8f3513'), lenteja: tazon('#a9824a', '#7a5626', '#5b3d16'), frijol: tazon('#93392f', '#efc3a6', '#53180f'), arroz: tazon('#fffdf5', '#ddd6bb', '#8a8460'), arveja: tazon('#8dbf4e', '#5d8a33', '#3f6620'), harina: tazon('#fffaf0', '#f0e6cf', '#9c8f6d'),
  frijolh: tazon('#7c2f22', '#c98a6a', '#431209'), libre: tazon('#d9c08a', '#a98a48', '#6e5620'),
};
/* ---- Los platos servidos, vistos desde arriba ---- */
/** Una cosa puesta dentro de otro dibujo. */
export const pon = (n: string, x: N, y: N, s = 0.6, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${s}) translate(-32 -32)">${COSA[n] ?? COSA.libre}</g>`;
const caldo = (c: string, luz: string) => bola(100, 100, 71, c) + `<path d="M46 76C54 58 70 46 90 42" fill="none" stroke="${luz}" stroke-width="6" stroke-linecap="round" opacity=".75"/>`;
const hojitas = (n: N, s: N, r = 55) => regar(n, s, r, (x, y, g) => ovalo(x, y, 4.2, 2.2, '#5d8a33', 'none', g));
const rodaja = (x: N, y: N, r = 15) => bola(x, y, r, '#ffd447', '#b98310') + Array.from({ length: 10 }, (_, i) => bola(x + Math.cos(i * 0.628) * r * 0.7, y + Math.sin(i * 0.628) * r * 0.7, r * 0.19, '#e9ae25')).join('') + bola(x, y, r * 0.42, '#fff3c9');
const trozo = (x: N, y: N, f: string, c: string, g = 0, t = 24) => `<rect x="${x - t / 2}" y="${y - t / 2.5}" width="${t}" height="${t / 1.25}" rx="6" fill="${f}" stroke="${c}" stroke-width="2.4" transform="rotate(${g} ${x} ${y})"/>`;
const hebras = (x: N, y: N) => linea(`M${x - 18} ${y - 5}C${x - 6} ${y - 12} ${x + 6} ${y - 1} ${x + 18} ${y - 7}M${x - 16} ${y + 3}C${x - 4} ${y - 4} ${x + 6} ${y + 7} ${x + 17} ${y + 1}M${x - 12} ${y + 10}C${x - 2} ${y + 4} ${x + 6} ${y + 14} ${x + 13} ${y + 8}`, '#b98a63', 7.5) + linea(`M${x - 18} ${y - 5}C${x - 6} ${y - 12} ${x + 6} ${y - 1} ${x + 18} ${y - 7}M${x - 16} ${y + 3}C${x - 4} ${y - 4} ${x + 6} ${y + 7} ${x + 17} ${y + 1}M${x - 12} ${y + 10}C${x - 2} ${y + 4} ${x + 6} ${y + 14} ${x + 13} ${y + 8}`, '#fbe6d0', 4.6);
const arepa = (x: N, y: N, r = 25) => bola(x, y, r, '#fdf3d8', '#b08a4c') + [[-9, -6], [7, -10], [2, 6], [-7, 10], [12, 5]].map(([a, b]) => ovalo(x + a, y + b, 4, 2.6, '#d3a55c', 'none', 20)).join('');
const cremita = (x: N, y: N, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-20 2C-22-14 4-20 12-8C18 2 4 12-4 4C-8-2 0-6 4-2" fill="none" stroke="#fffef8" stroke-width="7" stroke-linecap="round"/>`;
export const PLATO: Record<string, string> = {
  ajiaco: caldo('#f0cc5c', '#fbe79a') + ovalo(64, 122, 17, 13, '#f8e3a0', '#c79a35', 20) + ovalo(135, 132, 15, 12, '#ffd65a', '#c08f1c', -30) + rodaja(134, 80, 20) + hebras(82, 82) + cremita(100, 118) + [[118, 112], [84, 134], [112, 140], [66, 98], [106, 62]].map(([x, y]) => bola(x, y, 4.2, '#5c7030', '#394719', 1.6)).join('') + hojitas(6, 5),
  sancocho: caldo('#dcc561', '#f1e29a') + rodaja(66, 80, 18) + trozo(128, 74, '#fdf6df', '#b9a46c', 18, 32) + ovalo(72, 130, 17, 13, '#f8e3a0', '#c79a35', -14) + ovalo(103, 146, 14, 10, '#e2d47a', '#8f8330', 10) + pon('muslo', 114, 112, 0.98, 12) + hojitas(13, 9),
  lentejas: caldo('#8d5d2c', '#b98a50') + regar(66, 21, 64, (x, y, g) => ovalo(x, y, 5, 3.6, '#a97a3f', '#6b4319', g, 1.4)) + trozo(76, 82, '#f3dda5', '#a98235', 12) + trozo(126, 118, '#f3dda5', '#a98235', -20) + trozo(116, 72, '#f08a32', '#a34d0b', 30, 17) + trozo(82, 128, '#f08a32', '#a34d0b', -12, 17) + trozo(140, 88, '#f08a32', '#a34d0b', 8, 15) + hojitas(5, 3),
  frijoles: caldo('#7c2f22', '#ac5a46') + regar(44, 8, 60, (x, y, g) => ovalo(x, y, 8, 5.2, '#a5493a', '#5a1b10', g, 1.8)) + ovalo(72, 118, 15, 11, '#d9c04f', '#8a7421', 20) + ovalo(130, 84, 14, 10, '#d9c04f', '#8a7421', -20) + trozo(118, 128, '#f08a32', '#a34d0b', 20, 16) + trozo(80, 76, '#f08a32', '#a34d0b', -10, 15) + hojitas(4, 6),
  arrozpollo: ovalo(100, 102, 66, 62, '#f3b845', '#b9780f') + regar(120, 12, 58, (x, y, g) => ovalo(x, y + 1, 5, 2.1, '#ffdc8a', 'none', g)) + hebras(80, 88) + hebras(122, 118) + regar(13, 31, 52, (x, y) => bola(x, y, 4.6, '#7dad40', '#3f6620', 1.4)) + regar(10, 44, 52, (x, y, g) => trozo(x, y, '#f08a32', '#a34d0b', g, 10)) + linea('M116 66C124 62 134 66 137 74M66 124C72 132 82 136 90 134', '#8f1f13', 8) + linea('M116 66C124 62 134 66 137 74M66 124C72 132 82 136 90 134', '#e2533d', 5),
  espaguetis: ovalo(100, 102, 65, 61, '#f1cd72', '#b98a2a') + Array.from({ length: 7 }, (_, i) => `<ellipse cx="100" cy="102" rx="${60 - i * 7}" ry="${56 - i * 7}" fill="none" stroke="${i % 2 ? '#fbe3a2' : '#d8ab49'}" stroke-width="4" transform="rotate(${i * 34} 100 102)"/>`).join('') + forma('M66 98C62 78 84 66 100 72C120 62 140 80 134 100C140 120 116 136 98 128C78 134 62 118 66 98Z', '#c93f2b', '#7f1d12') + regar(22, 17, 28, (x, y, g) => ovalo(x, y, 5, 3.6, '#8f3a25', 'none', g)) + regar(16, 52, 32, (x, y, g) => ovalo(x, y, 4, 1.6, '#fff3cf', 'none', g)) + hojitas(4, 7, 26),
  ahuyama: caldo('#f29a35', '#ffc479') + cremita(96, 98, 1.7) + [[128, 124], [138, 112], [122, 136], [72, 72]].map(([x, y], i) => ovalo(x, y, 6, 3.6, '#7f9a4a', '#4a5c22', i * 40, 1.6)).join('') + hojitas(5, 2),
  sudado: caldo('#d9722f', '#f0a566') + forma('M108 38C138 40 164 64 166 96C150 104 122 98 112 84C104 72 100 50 108 38Z', '#fffdf5', '#b9b190') + Array.from({ length: 24 }, (_, i) => ovalo(116 + ((i * 17) % 40), 50 + ((i * 11) % 42), 4, 1.7, '#ddd6bb', 'none', i * 37)).join('') + pon('muslo', 82, 84, 1.05, -20) + ovalo(118, 126, 18, 13, '#f8e3a0', '#b98a35', 10) + trozo(80, 134, '#fdf6df', '#b9a46c', -14, 30) + linea('M56 112C62 118 68 116 72 110M130 108C138 112 144 110 148 106', '#9c3516', 4) + hojitas(8, 4),
  mojarra: ovalo(142, 128, 21, 17, '#ecc45a', '#a9790c', -20) + ovalo(136, 130, 9, 6, '#f7dc8c', 'none', -20) + `<g transform="rotate(-18 100 96)">${forma('M34 96C50 62 104 56 134 88L164 66C158 86 158 108 164 128L134 104C104 136 50 130 34 96Z', '#d99a48', '#7a4712', 3)}${linea('M74 74L68 116M92 70L87 122M110 74L106 118', '#7a4712', 3)}${bola(52, 92, 3.6, '#2c1a0a')}${linea('M44 104C49 107 54 107 58 104', '#7a4712', 2.6)}</g>` + forma('M54 140A20 20 0 0 1 90 150Z', '#cfe37e', '#4f7a27') + linea('M72 141L70 148', '#f5fbd9', 2.4) + hojitas(4, 11, 60),
  pericos: arepa(140, 78, 27) + forma('M40 104C34 84 54 70 70 76C82 62 108 68 110 86C126 90 128 112 114 120C112 140 84 146 74 134C54 140 38 124 40 104Z', '#ffd65a', '#b98310') + linea('M56 96C64 90 74 94 78 102M86 84C94 82 100 88 100 96M72 122C80 116 92 118 96 126', '#fff0b3', 5) + [[66, 108], [90, 104], [82, 128], [104, 108], [60, 90], [88, 78]].map(([x, y], i) => trozo(x, y, '#e2533d', '#8f2415', i * 33, 11)).join('') + regar(12, 66, 30, (x, y, g) => ovalo(x - 18, y + 6, 4, 2.2, '#5d8a33', 'none', g)),
  changua: caldo('#f8f4e4', '#ffffff') + forma('M62 100C58 80 84 70 98 78C116 70 134 86 126 104C130 122 106 132 92 124C74 130 60 118 62 100Z', '#fffefa', '#d6cfb4') + bola(94, 100, 17, '#ffb92e', '#c4820c') + linea('M85 95C87 91 91 90 94 90', '#ffe6a6') + pon('calado', 136, 132, 0.86, 10) + hojitas(16, 14, 60) + regar(9, 71, 58, (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="none" stroke="#8dbf4e" stroke-width="2"/>`),
  calentado: ovalo(100, 104, 65, 59, '#e9d8b3', '#9a7440') + regar(110, 5, 56, (x, y, g) => ovalo(x, y + 2, 5, 2.2, '#fffaf0', '#cdb98c', g, 0.8)) + regar(30, 91, 52, (x, y, g) => ovalo(x, y + 2, 7.5, 5, '#93392f', '#53180f', g, 1.6)) + regar(9, 27, 46, (x, y, g) => trozo(x, y, '#e06b3c', '#8f3513', g, 10)) + hojitas(5, 8),
};

/** El plato de una receta propia: se le ve lo que lleva, sin repetir. */
export function platoPropio(dibujos: readonly string[]): string {
  const van = [...new Set(dibujos)].filter((d) => !['agua', 'sal', 'aceite'].includes(d)).slice(0, 5);
  const giro = 6.283 / Math.max(1, van.length);
  const lejos = van.length > 1 ? 34 : 0;
  return caldo('#e8d59c', '#f7ecc6') + van.map((d, i) => pon(d, 100 + Math.cos(i * giro - 2.2) * lejos, 100 + Math.sin(i * giro - 2.2) * lejos, van.length > 1 ? 0.72 : 1.1, (i % 3 - 1) * 16)).join('') + hojitas(8, 15);
}
