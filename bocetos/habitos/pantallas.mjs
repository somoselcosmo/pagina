import { chromium, foto, pagina } from './comun.mjs';
import { capullo, colibri, flor, icono, matera, redondel, COLORES } from './dibujo.mjs';
import { HOYF } from './datos.mjs';

const ANCHO = 360, ALTO = 800;
const EXTRA = `
.app,.hoja-fondo{top:26px;height:${ALTO - 26}px}
.estado-cel{position:fixed;inset:0 0 auto;height:26px;display:flex;justify-content:space-between;align-items:center;padding:0 18px;font-size:12px;font-weight:700;background:var(--fondo);z-index:30}
.estado-cel.velada{color:#fff;background:transparent}
.estado-cel i{display:block;width:20px;height:10px;border:1.5px solid currentColor;border-radius:3px;position:relative;opacity:.85}.estado-cel i::before{content:'';position:absolute;inset:1.5px 5px 1.5px 1.5px;background:currentColor;border-radius:1px}
.hoy{display:grid;grid-template-columns:minmax(0,1fr) 152px;gap:0 6px;padding:12px 14px 0 16px;align-items:center}
.tarjeta.hoy>*+*{margin-top:0}
.hoy .cifra{font-size:2.375rem;line-height:1.1}
.hoy .suave{font-size:.9375rem;line-height:1.35}.hoy h2{font-size:1.5rem;line-height:1.12}.hoy h2+.suave,.hoy .cifra+.suave{margin-top:5px}
.semana{grid-column:1/-1;display:grid;grid-template-columns:repeat(7,1fr);margin:8px -6px 0 -8px!important;padding:5px 0 7px;border-top:1px solid var(--linea)}
.semana div{display:grid;justify-items:center;gap:2px;font-size:.75rem;line-height:1.3;font-weight:700;color:var(--texto-2);padding:4px 0 5px;border-radius:14px}
.semana .hoy-es{background:var(--principal-suave);color:var(--principal-texto);font-weight:800}
.semana svg{width:26px;height:26px;overflow:visible}
.momento>h2{display:flex;align-items:center;gap:8px;margin-top:11px;padding:3px 4px 6px;font-size:1.0625rem}
.momento>h2 .icono{color:var(--principal-texto)}.momento>h2 .suave{margin-left:auto;font-size:.9375rem;font-weight:700}
.lista{padding:0!important}.lista li{display:flex;align-items:center;gap:12px;min-height:62px;padding:7px 6px 7px 13px;position:relative}
.lista li,.lista li>*{margin:0!important}.lista li+li::before{content:'';position:absolute;inset:0 16px auto 71px;height:1px;background:var(--linea)}
.lista .fila-texto{max-width:none;min-width:0}.lista .fila-titulo{font-size:1.0625rem}
.lista .boton-icono{color:var(--texto-2)}
.lista .solo{display:inline-flex;gap:4px;align-items:center}
.tecla-cel{position:fixed;inset:auto 0 0;height:236px;padding:8px 4px 0;background:#e4e7ec;display:grid;gap:9px;align-content:start;z-index:40;font-size:20px;color:#20242b}
.tecla-cel div{display:flex;gap:5px;justify-content:center}.tecla-cel b{flex:1;height:43px;display:grid;place-items:center;border-radius:7px;background:#fff;font-weight:500;box-shadow:0 1px 0 #b9bec8}
.tecla-cel .g{background:#cbd1db;flex:1.45;font-size:15px}.tecla-cel .e{flex:5}.tecla-cel .ok{background:var(--principal);color:#fff;border-radius:22px;flex:1.45}
.queda{display:flex;align-items:center;gap:13px;padding:11px 14px;border-radius:22px;background:var(--panel-suave)}
.queda .redondel{width:58px;height:58px}.queda .fila-titulo{font-size:1.125rem;font-weight:800}
.flores{display:flex;justify-content:space-between}.flores span{display:grid;place-items:center;width:50px;height:50px;border-radius:50%}
.flores .si{background:var(--principal-suave);box-shadow:inset 0 0 0 2px var(--principal-texto)}.flores svg{width:36px;height:36px;overflow:visible}
.cursor{display:inline-block;width:2px;height:22px;background:var(--principal);vertical-align:-5px;margin-left:1px}
.escrito{flex:1;height:54px;padding:15px 18px;border:2px solid var(--principal-texto);border-radius:27px;font-weight:600;line-height:21px;white-space:nowrap}
.hoja-cuerpo h3{margin:0 0 8px}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dos>div{padding:10px 14px 11px;border-radius:20px;background:var(--panel-suave)}
.dos b{display:block;font-size:1.75rem;font-weight:900;line-height:1.1}.dos span{font-size:.875rem;color:var(--texto-2);line-height:1.3}
.mes-cabeza{display:flex;align-items:center;justify-content:space-between;margin-bottom:2px}.mes-cabeza h3{margin:0;font-size:1.0625rem}
.mes{display:grid;grid-template-columns:repeat(7,1fr);justify-items:center;row-gap:3px}
.mes small{font-size:.75rem;font-weight:700;color:var(--texto-2);padding-bottom:2px}
.mes div{position:relative;width:41px;height:40px;display:grid;place-items:center;font-size:.875rem;font-weight:700;color:var(--texto-2)}
.mes svg{position:absolute;inset:0;width:41px;height:40px;overflow:visible}.mes span{position:relative}.mes .hecho{color:#5b1a30;font-weight:900}.mes .va{color:var(--principal-texto);font-weight:900}.mes .va::before{content:'';position:absolute;inset:3px;border-radius:50%;border:2.200px dashed var(--principal-texto)}.mes .luego{opacity:.62}
.nota-racha{display:flex;gap:9px;font-size:.9375rem;line-height:1.35;color:var(--texto-2)}.nota-racha svg{flex:none;color:var(--principal-texto);margin-top:1px}.nota-racha b{color:var(--texto)}
.creciendo{display:grid;grid-template-columns:minmax(0,1fr) 132px;gap:0 10px;align-items:center;padding:14px 16px 12px}
.tarjeta.creciendo>*+*{margin-top:0}
.creciendo .cifra{font-size:2.375rem;line-height:1.1}
.creciendo .pie{grid-column:1/-1;margin-top:12px!important;padding-top:11px;border-top:1px solid var(--linea);font-size:.9375rem;line-height:1.35;color:var(--texto-2)}.creciendo .pie b{color:var(--texto)}
.repisas{padding:16px 10px 12px!important}.repisa{display:grid;grid-template-columns:repeat(3,1fr);position:relative}
.repisa+.repisa{margin-top:12px!important}
.repisa>div{display:grid;justify-items:center;text-align:center;font-size:.875rem;font-weight:800;line-height:1.25}
.repisa .matera{width:82px;margin-bottom:-2px;position:relative}
.tabla{position:relative;width:100%;height:9px;background:#d9a884;margin-bottom:6px;box-shadow:0 4px 0 #b9835d}.repisa>div:first-child .tabla{border-radius:5px 0 0 5px}.repisa>div:last-child .tabla{border-radius:0 5px 5px 0}
.repisa em{display:block;font-style:normal;font-weight:600;color:var(--texto-2);font-size:.8125rem}
:root[data-tema='oscuro'] .tabla{background:#7a5641;box-shadow:0 4px 0 #573a2a}
.recogido{display:flex;align-items:center;gap:9px;margin-top:12px;padding:0 15px 0 13px!important;min-height:52px;font-size:1.0625rem;font-weight:800;border-radius:22px}
.recogido>*{margin:0!important}.recogido .icono{color:var(--principal-texto)}.recogido .flo{display:flex;margin-left:4px!important}.recogido .flo svg{width:28px;height:28px;margin-right:3px}.recogido .suave{margin-left:auto!important;font-size:.9375rem;font-weight:700}.recogido>.icono:last-child{color:var(--texto-2);rotate:90deg}
.dos span{display:block;margin-top:1px}
`;
const cel = (hora, velada = '') => `<div class="estado-cel modulo-habitos ${velada}"><span>${hora}</span><i></i></div>`;
const barra = (cual) => `<nav class="barra-abajo"><i class="barra-raya" style="--de:3;--cual:${cual}"></i>
<button ${cual === 0 ? 'aria-current="page"' : ''}>${icono('flor')}<span>Hoy</span></button>
<button class="barra-central"><i>${icono('mas', 26, 2.6)}</i><span>Nuevo</span></button>
<button ${cual === 2 ? 'aria-current="page"' : ''}>${icono('jardin')}<span>Jardín</span></button></nav>`;
const cabeza = (t) => `<header class="cabeza"><button class="boton-icono">${icono('atras')}</button><h1>${t}</h1></header>`;
const aro = (parte) => {
  const L = 2 * Math.PI * 10;
  if (parte === null) return '<svg viewBox="-13 -13 26 26"><circle r="10" fill="none" stroke="var(--linea-fuerte)" stroke-width="2" stroke-dasharray="2.500 3.800" stroke-linecap="round"/></svg>';
  if (parte === 1) return '<svg viewBox="-13 -13 26 26"><circle r="11.500" fill="var(--principal)"/><path d="M-4.800 .4l3.300 3.400L5-3.900" fill="none" stroke="var(--sobre-principal)" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return `<svg viewBox="-13 -13 26 26"><circle r="10" fill="none" stroke="var(--linea-fuerte)" stroke-width="3.500"/><circle r="10" fill="none" stroke="var(--vivo)" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="${L * parte} ${L}" transform="rotate(-90)"/></svg>`;
};
const semana = (hoy) => `<div class="semana">${[['L', 1], ['M', 0.8], ['M', 1], ['J', 1], ['V', hoy], ['S', null], ['D', null]].map(([d, p], i) => `<div class="${i === 4 ? 'hoy-es' : ''}">${d}${aro(p)}</div>`).join('')}</div>`;
const H = {
  cama: { forma: 'sol', color: 'dorado', icono: 'cama', nombre: 'Tender la cama', nota: '24 días seguidos' },
  caminar: { forma: 'margarita', color: 'naranja', icono: 'zapato', nombre: 'Caminar 20 minutos', nota: '8 días seguidos' },
  agua: { forma: 'cinco', color: 'azul', icono: 'gota', nombre: 'Tomar agua', nota: '5 de 8 vasos, según Alimentación', parte: 5 / 8 },
  gastos: { forma: 'estrella', color: 'morado', icono: 'billete', nombre: 'Anotar mis gastos', nota: 'Se marcó solo, con Finanzas' },
  leer: { forma: 'corazon', color: 'rosado', icono: 'libro', nombre: 'Leer 20 minutos', nota: '12 días seguidos' },
};
const renglon = (h, hecho, nota = h.nota) => `<li>${redondel({ ...h, hecho })}<span class="fila-texto"><span class="fila-titulo">${h.nombre}</span><span class="fila-nota">${nota}</span></span><button class="boton-icono">${icono('adelante', 20)}</button></li>`;
const momento = (ic, t, cuenta, filas) => `<section class="momento"><h2>${icono(ic, 22)}${t}<span class="suave">${cuenta}</span></h2><ul class="tarjeta lista">${filas.join('')}</ul></section>`;

const recogido = (ic, t, cuenta, hs) => `<section class="tarjeta recogido">${icono(ic, 22)}<span>${t}</span><span class="flo">${hs.map((h) => redondel({ ...h, hecho: true })).join('')}</span><span class="suave">${cuenta}</span>${icono('adelante', 18)}</section>`;
const hoy = (todo, noche) => `<div class="app modulo-habitos"><div class="pantalla">${cabeza('Hábitos')}<main class="contenido">
<section class="tarjeta hoy"><div>${todo ? '<h2>¡Todo listo por hoy!</h2><p class="suave">Tu matera está florecida y llegaron las luciérnagas.</p>' : '<p class="suave">Hoy llevas</p><strong class="cifra">3 <small>de 5</small></strong><p class="suave">Faltan Tomar agua y Leer 20 minutos.</p>'}</div>
${matera({ flores: HOYF(todo), parte: todo ? 1 : 0.6, cara: todo ? 'feliz' : 'bien', ventana: noche ? 'noche' : 'dia', luciernagas: todo && noche })}${semana(todo ? 1 : 0.6)}</section>
${recogido('amanecer', 'Mañana', '2 de 2', [H.cama, H.caminar])}
${momento('sol', 'Durante el día', todo ? '2 de 2' : '1 de 2', [renglon(H.agua, todo, todo ? '8 de 8 vasos, según Alimentación' : undefined), renglon(H.gastos, true)])}
${momento('luna', 'Noche', todo ? '1 de 1' : '0 de 1', [renglon(H.leer, todo, todo ? '13 días seguidos' : undefined)])}
</main>${barra(0)}</div></div>`;

const nuevo = `<div class="hoja-fondo" style="height:${ALTO - 26 - 236}px"><div class="hoja modulo-habitos hoja-agregar">
<div class="hoja-cabeza"><div><h2>¿Qué quieres hacer?</h2></div><button class="boton-icono">${icono('cerrar')}</button></div>
<div class="hoja-cuerpo" style="overflow:hidden;padding-bottom:16px"><div><p class="ayuda" style="margin-bottom:6px">Así va a quedar:</p><div class="queda">${redondel({ ...H.leer, icono: 'libro' })}<span class="fila-texto"><span class="fila-titulo">Leer 20 minutos</span><span class="fila-nota">Todos los días, de noche</span></span><svg viewBox="-42 -42 84 84" style="width:46px;height:46px;overflow:visible;margin-left:auto;flex:none">${flor('corazon', 'rosado')}</svg></div></div>
<div style="margin-top:14px"><h3>Cada cuánto</h3><div class="opciones"><span class="opcion escogida">Todos los días</span><span class="opcion">Escoger días</span><span class="opcion">Unas veces por semana</span></div></div>
<div style="margin-top:14px"><h3>Su flor</h3><div class="flores">${[['corazon', 'rosado', 1], ['cinco', 'turquesa'], ['sol', 'dorado'], ['estrella', 'rojo'], ['margarita', 'azul'], ['corazon', 'morado']].map(([f, c, si]) => `<span class="${si ? 'si' : ''}"><svg viewBox="-42 -42 84 84">${flor(f, c)}</svg></span>`).join('')}</div></div></div>
<div class="hoja-pie" style="padding-bottom:10px"><div class="redactar"><span class="escrito">Leer 20 minutos de noche<i class="cursor"></i></span><button>${icono('listo', 26, 2.8)}</button></div></div></div></div>
<div class="tecla-cel modulo-habitos"><div>${[...'qwertyuiop'].map((x) => `<b>${x}</b>`).join('')}</div><div>${[...'asdfghjklñ'].map((x) => `<b>${x}</b>`).join('')}</div><div><b class="g">⇧</b>${[...'zxcvbnm'].map((x) => `<b>${x}</b>`).join('')}<b class="g">⌫</b></div><div><b class="g">?123</b><b>,</b><b class="e" style="font-size:14px">español</b><b>.</b><b class="ok">${icono('listo', 22, 2.6)}</b></div></div>`;

const NO = [3, 7, 10, 11, 18];
const dias = Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
  const [c1, c2] = COLORES.rosado;
  if (d < 25 && !NO.includes(d)) return `<div class="hecho"><svg viewBox="-42 -42 84 84"><g opacity="1">${flor('corazon', 'rosado', { linea: 2.6, sinCentro: true })}<circle r="19" fill="#fde0e8" stroke="${c2}" stroke-width="2.200"/></g></svg><span>${d}</span></div>`;
  return `<div class="${d === 25 ? 'va' : d > 25 ? 'luego' : ''}"><span>${d}</span></div>`;
}).join('');
const detalle = `<div class="hoja-fondo"><div class="hoja modulo-habitos"><div class="hoja-cabeza"><div class="cabeza-detalle"><svg viewBox="-42 -42 84 84" style="width:50px;height:50px;overflow:visible;flex:none">${flor('corazon', 'rosado')}</svg><div><h2>Leer 20 minutos</h2><p class="suave" style="font-size:.9375rem">Todos los días, de noche</p></div></div><button class="boton-icono">${icono('cerrar')}</button></div>
<div class="hoja-cuerpo" style="padding-bottom:14px"><div class="dos"><div><b>12</b><span>días seguidos</span></div><div><b>21</b><span>la más larga, en octubre</span></div></div>
<div style="margin-top:12px"><div class="mes-cabeza"><button class="boton-icono">${icono('atras', 20)}</button><h3>Diciembre: 19 días</h3><button class="boton-icono" style="opacity:.35">${icono('adelante', 20)}</button></div><div class="mes">${[...'LMMJVSD'].map((x) => `<small>${x}</small>`).join('')}<div></div>${dias}</div></div>
<p class="nota-racha" style="margin-top:10px">${icono('flor', 22)}<span><b>El 18 no leíste, y la racha te esperó.</b> Solo vuelve a empezar si fallas dos días seguidos.</span></p></div>
<div class="hoja-pie"><button class="boton">Ya leí hoy</button><div class="dos"><button class="boton boton-suave" style="min-height:46px">Cambiar</button><button class="boton boton-suave" style="min-height:46px">Pausar</button></div></div></div></div>`;

const f = (forma, color, x, y, gira = 0, abierta = true) => ({ forma, color, x, y, gira, abierta });
const PASADAS = [
  ['Noviembre', 84, 'anil', 'ondas', [f('sol', 'dorado', 150, 52), f('margarita', 'naranja', 92, 96, -8), f('corazon', 'rosado', 210, 92, 8), f('cinco', 'azul', 254, 150, 10)]],
  ['Octubre', 91, 'mostaza', 'zigzag', [f('corazon', 'rosado', 150, 36), f('sol', 'dorado', 92, 74, -6), f('cinco', 'azul', 210, 78, 8), f('estrella', 'rojo', 50, 134, -10), f('margarita', 'naranja', 252, 140, 10)]],
  ['Septiembre', 58, 'menta', 'puntos', [f('cinco', 'azul', 108, 128, -6), f('sol', 'dorado', 172, 96, 6), f('corazon', 'rosado', 228, 152, 16, false)]],
  ['Agosto', 72, 'coral', 'rayas', [f('sol', 'dorado', 116, 78, -6), f('estrella', 'morado', 186, 92, 8), f('cinco', 'turquesa', 58, 142, -10), f('margarita', 'azul', 238, 146, 10)]],
  ['Julio', 66, 'lila', 'ondas', [f('margarita', 'naranja', 150, 84), f('cinco', 'azul', 88, 126, -8), f('sol', 'dorado', 212, 124, 8)]],
  ['Junio', 40, 'barro', 'zigzag', [f('cinco', 'azul', 126, 142, -8), f('sol', 'dorado', 190, 124, 14, false)]],
];
const jardin = `<div class="app modulo-habitos"><div class="pantalla">${cabeza('Jardín')}<main class="contenido">
<section class="tarjeta creciendo"><div><p class="suave">En diciembre has cumplido</p><strong class="cifra">80 %</strong><p class="suave" style="font-size:.9375rem;line-height:1.35">El primero de enero pasa a la repisa y siembras otra.</p></div>${matera({ flores: HOYF(false), parte: 0.8 })}<p class="pie">La flor más alta es <b>Tender la cama</b>: 24 de 25 días.</p></section>
<section class="seccion"><div class="seccion-cabeza"><h2>Mi repisa</h2><span class="suave" style="font-size:.9375rem;font-weight:700">2026</span></div><div class="tarjeta repisas">${[0, 3].map((k) => `<div class="repisa">${PASADAS.slice(k, k + 3).map(([m, p, barro, adorno, flores]) => `<div>${matera({ flores, barro, adorno, cara: p > 60 ? 'feliz' : 'bien', parte: 0 })}<i class="tabla"></i>${m}<em>${p} %</em></div>`).join('')}</div>`).join('')}</div></section>
</main>${barra(2)}</div></div>`;

const b = await chromium.launch();
const quiero = process.argv.slice(2);
const T = {
  hoy: [cel('3:40') + hoy(false, false), 'claro'],
  nuevo: [cel('3:42', 'velada') + hoy(false, false) + nuevo, 'claro'],
  detalle: [cel('3:45', 'velada') + hoy(false, false) + detalle, 'claro'],
  jardin: [cel('3:47') + jardin, 'claro'],
  noche: [cel('9:15') + hoy(true, true), 'oscuro'],
};
for (const [n, [h, tema]] of Object.entries(T)) if (!quiero.length || quiero.includes(n)) await foto(b, pagina(h, tema, EXTRA), `p-${n}.png`, { ancho: ANCHO, alto: ALTO });
await b.close();
