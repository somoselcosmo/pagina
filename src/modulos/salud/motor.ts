/* Lo que mueve un cuerpo en su sitio y le deja la estela: el piso corre, el cuerpo no. */
import type { Cosas } from './actividades';
import type { Cuerpo, Lado, Punto } from './cuerpo';
import { dCosas, pinta } from './Dibujo';
import { curva, figura } from './figura';

/** De un cuerpo a otro, para que no salte al cambiar de postura. */
export function pasa(a: Cuerpo, b: Cuerpo, t: number): Cuerpo {
  const m = (p: Punto, q: Punto): Punto => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  const l = (p: Lado, q: Lado) => Object.fromEntries(Object.keys(p).map((k) => [k, m(p[k as keyof Lado], q[k as keyof Lado])])) as unknown as Lado;
  return { cerca: l(a.cerca, b.cerca), lejos: l(a.lejos, b.lejos), cadera: m(a.cadera, b.cadera), hombros: m(a.hombros, b.hombros), cuello: m(a.cuello, b.cuello), cabeza: a.cabeza + (b.cabeza - a.cabeza) * t };
}
export const alPasar = (u: number) => { const t = Math.min(1, Math.max(0, u)); return t * t * (3 - 2 * t); };

export class Motor {
  camara = 0;
  private fotos: { el: SVGPathElement; x: number }[] = [];
  private sigue = 0;
  private hora = -1e9;

  /** `g` lleva tres cosas: lo que no es el cuerpo, la estela y el cuerpo. */
  constructor(private g: SVGGElement, private alto: number, private x: number, private piso: number) {}

  /** `dx` es lo que avanzó desde el cuadro anterior. Sin `deja`, no suelta estela nueva; con `soloEje`, el brazo no la deja. */
  cuadro(c: Cuerpo, cosas: Cosas | undefined, dx: number, ms: number, deja = true, soloEje = false) {
    const [otras, estela, vivo] = this.g.children as unknown as [SVGPathElement, SVGGElement, SVGGElement];
    const f = figura(c);
    this.camara += dx;
    otras.setAttribute('d', dCosas(cosas, this.alto, this.x, this.piso));
    pinta(vivo, f, this.alto, this.x, this.piso);
    const n = estela.children.length;
    if (deja && (dx > 0 ? this.camara - (this.fotos[0]?.x ?? -1e9) >= this.alto * 0.06 : ms - this.hora >= 80)) {
      const el = estela.children[this.sigue++ % n] as SVGPathElement;
      el.setAttribute('d', f.estela.slice(0, soloEje ? 1 : 2).map((l) => curva(l, this.alto, this.x, this.piso)).join(''));
      this.fotos = [{ el, x: this.camara }, ...this.fotos.filter((q) => q.el !== el)].slice(0, n);
      this.hora = ms;
    }
    this.fotos.forEach(({ el, x }, i) => {
      el.setAttribute('transform', `translate(${(x - this.camara).toFixed(1)})`);
      el.setAttribute('opacity', (0.5 * (1 - i / n) ** 1.7).toFixed(2));
    });
  }
}
