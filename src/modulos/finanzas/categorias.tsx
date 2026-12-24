import { sinTildes } from '../../base/formato';
import { useFinanzas } from './contexto';
import Dibujo, { type NombreDibujo } from './piezas/Dibujo';
import type { DatosFinanzas, TipoMovimiento } from './tipos';

/** Cómo se ve cada categoría: su dibujo y su color. */

export const COLORES = ['verde', 'naranja', 'azul', 'morado', 'dorado', 'rojo', 'turquesa', 'magenta', 'rosado', 'cafe', 'oliva', 'gris'] as const;
export type Color = (typeof COLORES)[number];

/** Los dibujos que se pueden escoger para una categoría o una meta. */
export const ICONOS = [
  'mercado', 'restaurantes', 'cafe', 'transporte', 'carro', 'moto', 'gasolina', 'vivienda', 'servicios', 'internet', 'celular', 'tele',
  'salud', 'deporte', 'belleza', 'ropa', 'bebe', 'mascota', 'educacion', 'computador', 'entretenimiento', 'musica', 'juegos', 'viaje',
  'regalos', 'arreglos', 'seguro', 'recibo', 'salario', 'trabajo', 'etiqueta', 'sube', 'banco', 'ahorro', 'moneda', 'estrella',
] as const satisfies readonly NombreDibujo[];

/** Palabras que aparecen en el nombre de una categoría, y lo que les va. Las del comienzo ganan. */
const PISTAS: readonly [RegExp, NombreDibujo, Color][] = [
  [/\b(mercado|tienda|fruver|aseo|supermercado)/, 'mercado', 'verde'],
  [/\b(restaurante|domicilio|comida|almuerzo)/, 'restaurantes', 'naranja'],
  [/\b(cafe|onces|panaderia|antojo|mecato)/, 'cafe', 'cafe'],
  [/\b(gasolina|combustible)/, 'gasolina', 'cafe'],
  [/\bmoto\b/, 'moto', 'azul'],
  [/\b(carro|taxi|peaje|parqueadero)s?\b/, 'carro', 'azul'],
  [/\b(transporte|bus|metro|pasaje)s?\b/, 'transporte', 'azul'],
  [/\b(vivienda|arriendo|casa|hogar|apartamento)\b/, 'vivienda', 'morado'],
  [/\b(internet|wifi)\b/, 'internet', 'dorado'],
  [/\b(celular|telefono)\b/, 'celular', 'dorado'],
  [/\b(servicios?|luz|agua|gas)\b/, 'servicios', 'dorado'],
  [/\b(gimnasio|deporte|ejercicio)/, 'deporte', 'turquesa'],
  [/\b(salud|farmacia|medic|odontolog|drogueria)/, 'salud', 'rojo'],
  [/\b(viaje|vacacion|paseo|hotel)/, 'viaje', 'turquesa'],
  [/\b(suscripcion|television|series)/, 'tele', 'magenta'],
  [/\b(entretenimiento|cine|salidas|rumba|fiesta)/, 'entretenimiento', 'magenta'],
  [/\b(ropa|zapato)/, 'ropa', 'rosado'],
  [/\b(belleza|peluqueria|barberia|unas)\b/, 'belleza', 'rosado'],
  [/\b(educacion|estudio|universidad|colegio|curso|libro)/, 'educacion', 'turquesa'],
  [/\b(mascota|perr|gat[oa]|veterinari)/, 'mascota', 'cafe'],
  [/\b(bebe|hij[oa]|panal|nin[oa])/, 'bebe', 'rosado'],
  [/\b(arreglo|reparacion|herramienta|ferreteria|mantenimiento)/, 'arreglos', 'gris'],
  [/\b(computador|portatil|tablet|tecnologia)/, 'computador', 'azul'],
  [/\b(emergencia|imprevisto)/, 'seguro', 'turquesa'],
  [/\b(seguro|poliza)/, 'seguro', 'turquesa'],
  [/\b(impuesto|multa|tramite)/, 'recibo', 'oliva'],
  [/\b(deuda|credito|tarjeta|prestamo|cuota)/, 'tarjeta', 'rojo'],
  [/\b(ahorro|meta|fondo)/, 'ahorro', 'verde'],
  [/\b(inversion|intereses|rendimiento|dividendo)/, 'sube', 'verde'],
  [/\b(salario|sueldo|nomina|honorario|quincena|pension|prima|mesada)/, 'salario', 'verde'],
  [/\b(trabajo|proyecto|cliente)/, 'trabajo', 'azul'],
  [/\b(ventas?|negocio)\b/, 'etiqueta', 'naranja'],
  [/\b(regalo|donacion|diezmo|cumpleanos|navidad)/, 'regalos', 'magenta'],
  [/^otr[oa]s?$/, 'otros', 'gris'],
];

const esIcono = (x: string | undefined): x is NombreDibujo => (ICONOS as readonly string[]).includes(x!);
const esColor = (x: string | undefined): x is Color => (COLORES as readonly string[]).includes(x!);

/** El dibujo y el color de un nombre. El dibujo queda vacío si no se reconoce: ahí va su primera letra. */
export function aspecto(nombre: string, propio: { icono?: string; color?: string } = {}): { icono: NombreDibujo | ''; color: Color } {
  const n = sinTildes(nombre);
  const pista = PISTAS.find(([palabras]) => palabras.test(n));
  // Sin pista, el color sale de las letras del nombre: así siempre es el mismo.
  const suyo = COLORES[[...n].reduce((t, c) => (t * 31 + c.codePointAt(0)!) % 9973, 7) % (COLORES.length - 1)];
  return { icono: esIcono(propio.icono) ? propio.icono : (pista?.[1] ?? ''), color: esColor(propio.color) ? propio.color : (pista?.[2] ?? suyo) };
}

export const aspectoDe = (d: DatosFinanzas, tipo: TipoMovimiento, nombre: string) =>
  aspecto(nombre, Object.hasOwn(d.apariencia[tipo], nombre) ? d.apariencia[tipo][nombre] : {});

interface PropsFicha {
  nombre: string;
  icono: NombreDibujo | '';
  color: Color;
  tamano?: number;
}

/** El dibujo sobre su color. */
export function Ficha({ nombre, icono, color, tamano = 22 }: PropsFicha) {
  return (
    <span className="ficha" data-color={color} aria-hidden="true">
      {icono ? <Dibujo nombre={icono} tamano={tamano} /> : <b>{[...nombre][0]?.toLocaleUpperCase('es')}</b>}
    </span>
  );
}

export function FichaCategoria({ tipo, nombre, tamano }: { tipo: TipoMovimiento; nombre: string; tamano?: number }) {
  const { datos } = useFinanzas();
  return <Ficha nombre={nombre} tamano={tamano} {...aspectoDe(datos, tipo, nombre)} />;
}
