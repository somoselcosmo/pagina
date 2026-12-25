import { chromium, foto, pagina } from './comun.mjs';
import { flor, matera, redondel, COLORES } from './dibujo.mjs';
import { HOYF } from './datos.mjs';
const [c1, c2] = COLORES.rosado;
const dedo = '<g transform="translate(20 22)"><circle r="25" fill="#361d12" opacity=".13"/><circle r="15" fill="#361d12" opacity=".2"/></g>';
const chispas = (r, n, l = 9) => Array.from({ length: n }, (_, i) => `<path d="M0 ${-r}V${-r - l}" transform="rotate(${(360 / n) * i + 14})" stroke="${i % 2 ? '#ffb91f' : c2}" stroke-width="4" stroke-linecap="round"/>`).join('');
const uno = `<svg viewBox="-75 -75 150 150">${redondel({ forma: 'corazon', color: 'rosado', icono: 'libro' }).replace('<svg class="redondel"', '<svg x="-42" y="-42" width="84" height="84" style="overflow:visible"')}${dedo}</svg>`;
const dos = `<svg viewBox="-75 -75 150 150"><g transform="scale(1.300) rotate(-16)">${flor('corazon', 'rosado', { linea: 3.4, sinCentro: true })}<circle r="17.500" fill="${c2}"/></g><path d="M-9.500 1l6.700 6.900L10-7.500" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${chispas(55, 10)}</svg>`;
const abre = HOYF(true).map((f) => (f.color === 'azul' ? { ...f, abierta: false, gira: 16 } : f.color === 'rosado' ? { ...f, talla: 1.12 } : f));
const tres = matera({ flores: abre, parte: 0.8, cara: 'feliz', texto: `<g transform="translate(97 82)">${chispas(50, 10, 10)}</g><path d="M-34 330C-46 230-20 140 34 104" fill="none" stroke="${c2}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 15"/>` });
const cuatro = matera({ flores: HOYF(true), parte: 1, cara: 'feliz', ventana: 'dia', conColibri: '218 26) scale(.86' });
const paso = (n, dib, t, clase = '') => `<div class="paso ${clase}"><div class="cuadro">${dib}</div><p><b>${n}</b>${t}</p></div>`;
const h = `<div class="tira modulo-habitos">${paso(1, uno, 'Lo tocas')}${paso(2, dos, 'La flor se abre')}${paso(3, tres, 'Y también en la matera, que da un brinco', 'alta')}${paso(4, cuatro, 'Si cumples todo, llega el colibrí', 'alta')}</div>`;
const css = `html,body{background:transparent!important}.tira{width:744px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:20px 16px 18px;border-radius:30px;background:var(--panel)}
.cuadro{height:216px;display:grid;place-items:center}.cuadro>svg{width:150px}.alta .cuadro>svg{width:156px}.paso p{margin-top:10px;font-size:20px;font-weight:700;line-height:1.2;text-align:center;padding:0 2px}.paso b{display:inline-grid;place-items:center;width:27px;height:27px;border-radius:50%;background:var(--principal);color:#fff;font-size:17px;margin-right:7px}`;
const b = await chromium.launch();
await foto(b, pagina(h, 'claro', css), 'p-tira.png', { ancho: 744, alto: 340 });
await b.close();
