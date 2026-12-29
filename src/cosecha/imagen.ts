import { comoImagen, comoPng } from '../base/sacarDibujo';

/** El ancho de la imagen, en puntos: cuatro veces el dibujo. */
const TALLA = 4;

/** La postal en una imagen. El dibujo sale de la pantalla, y las letras se vuelven a escribir encima. */
export async function pintarPostal(postal: SVGSVGElement): Promise<Blob> {
  const { width, height } = postal.viewBox.baseVal;
  const lienzo = document.createElement('canvas');
  [lienzo.width, lienzo.height] = [width * TALLA, height * TALLA];
  const c = lienzo.getContext('2d')!;
  c.drawImage(await comoImagen(postal, lienzo.width, lienzo.height), 0, 0);
  await document.fonts.load("27px 'Rotulo'");
  c.textAlign = 'center';
  const base = postal.getScreenCTM()!.inverse();
  for (const t of postal.querySelectorAll('text')) {
    // Dónde quedó en la postal, contando los dibujos en los que va metido.
    const m = base.multiply(t.getScreenCTM()!);
    const { fontSize, fontFamily, fill } = getComputedStyle(t);
    const [x, y] = [Number(t.getAttribute('x')), Number(t.getAttribute('y'))];
    c.font = `${parseFloat(fontSize) * m.a * TALLA}px ${fontFamily}`;
    c.fillStyle = fill;
    c.fillText(t.textContent, (m.a * x + m.e) * TALLA, (m.d * y + m.f) * TALLA);
  }
  return comoPng(lienzo);
}
