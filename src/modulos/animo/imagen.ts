import { descargar } from '../../base/archivos';
import { contar, type Dia } from './cuentas';
import { CLIMAS } from './climas';
import { LANAS } from '../dibujos/Cometa';

/** Lo que el dibujo toma de los estilos de la app: por fuera de ella no los tiene. */
const ESTILOS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity'];

/** El mismo dibujo, con sus estilos puestos: así se puede sacar de la pantalla. Las letras se escriben aparte. */
function suelto(dibujo: SVGSVGElement, ancho: number, alto: number): string {
  const copia = dibujo.cloneNode(true) as SVGSVGElement;
  const [de, a] = [dibujo, copia].map((x) => [...x.querySelectorAll<SVGElement>('path, rect, circle, g')]);
  de.forEach((x, i) => {
    const suyo = getComputedStyle(x);
    for (const e of ESTILOS) a[i].style.setProperty(e, suyo.getPropertyValue(e));
  });
  for (const t of copia.querySelectorAll('text')) t.remove();
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.setAttribute('width', String(ancho));
  copia.setAttribute('height', String(alto));
  return new XMLSerializer().serializeToString(copia);
}

const [ANCHO, ALTO] = [1080, 1500];

/** La ruana en una imagen, para guardarla o mandarla: con su título, sus fechas y qué quiere decir cada lana. */
export async function pintarRuana(dibujo: SVGSVGElement, dias: readonly Dia[], fechas: string): Promise<Blob> {
  const color = getComputedStyle(dibujo);
  const [fondo, texto, texto2] = ['--fondo', '--texto', '--texto-2'].map((v) => color.getPropertyValue(v).trim());
  const lienzo = document.createElement('canvas');
  [lienzo.width, lienzo.height] = [ANCHO, ALTO];
  const c = lienzo.getContext('2d')!;
  c.fillStyle = fondo;
  c.fillRect(0, 0, ANCHO, ALTO);

  const escribir = (que: string, x: number, y: number, letra: string, tinta: string, donde: CanvasTextAlign = 'center') => {
    c.font = `${letra} 'Nunito App', system-ui, sans-serif`;
    c.fillStyle = tinta;
    c.textAlign = donde;
    c.fillText(que, x, y);
  };
  escribir('Mi ruana', ANCHO / 2, 116, '900 68px', texto);
  escribir(fechas, ANCHO / 2, 172, '600 34px', texto2);

  const [x, y, w] = [76, 210, 928];
  const talla = w / 340;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(suelto(dibujo, w, 404 * talla))}`;
  await img.decode();
  c.drawImage(img, x, y, w, 404 * talla);
  for (const t of dibujo.querySelectorAll('text')) escribir(t.textContent, x + Number(t.getAttribute('x')) * talla, y + Number(t.getAttribute('y')) * talla, '700 30px', texto2, 'left');

  // Los climas que hubo, del que más al que menos, repartidos en renglones de cuatro.
  const hubo = contar(dias).filter((k) => k.dias);
  hubo.forEach(({ clima }, i) => {
    const enEste = Math.min(4, hubo.length - Math.floor(i / 4) * 4);
    const cx = ANCHO / 2 + ((i % 4) - (enEste - 1) / 2) * 250;
    const cy = 1392 + Math.floor(i / 4) * 56;
    c.font = "700 27px 'Nunito App', system-ui, sans-serif";
    const mide = c.measureText(CLIMAS[clima].nombre).width + 38;
    c.fillStyle = LANAS[clima];
    c.beginPath();
    c.arc(cx - mide / 2 + 13, cy - 9, 13, 0, Math.PI * 2);
    c.fill();
    escribir(CLIMAS[clima].nombre, cx - mide / 2 + 38, cy, '700 27px', texto, 'left');
  });
  return new Promise((bien, mal) => lienzo.toBlob((b) => (b ? bien(b) : mal(new Error('no se pudo pintar la ruana'))), 'image/png'));
}

export async function guardarRuana(dibujo: SVGSVGElement, dias: readonly Dia[], fechas: string, hasta: string): Promise<string> {
  const nombre = `ruana-${hasta}.png`;
  descargar(nombre, await pintarRuana(dibujo, dias, fechas), 'image/png');
  return nombre;
}
