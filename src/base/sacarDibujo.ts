/** Lo que un dibujo toma de los estilos de la app: por fuera de ella no los tiene. */
const ESTILOS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity'];

/** El mismo dibujo, con sus estilos puestos: así se puede sacar de la pantalla y pintar en una imagen. Las letras se escriben aparte. */
export function sacarDibujo(dibujo: SVGSVGElement, ancho: number, alto: number): string {
  const copia = dibujo.cloneNode(true) as SVGSVGElement;
  const [de, a] = [dibujo, copia].map((x) => [...x.querySelectorAll<SVGElement>('path, rect, circle, ellipse, g')]);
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

/** El dibujo, listo para pintarlo en un lienzo. */
export async function comoImagen(dibujo: SVGSVGElement, ancho: number, alto: number): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sacarDibujo(dibujo, ancho, alto))}`;
  await img.decode();
  return img;
}
export const comoPng = (lienzo: HTMLCanvasElement): Promise<Blob> => new Promise((bien, mal) => lienzo.toBlob((b) => (b ? bien(b) : mal(new Error('no se pudo pintar la imagen'))), 'image/png'));
