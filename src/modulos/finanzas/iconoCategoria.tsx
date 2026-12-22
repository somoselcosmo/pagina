import { sinTildes } from '../../base/formato';
import Icono, { type NombreIcono } from '../../piezas/Icono';

/** Palabras que aparecen en el nombre de una categoría y el ícono que les va. */
const PISTAS: readonly [RegExp, NombreIcono][] = [
  [/\b(mercado|tienda|fruver|aseo)/, 'mercado'],
  [/\b(restaurante|domicilio|comida|almuerzo|cafe)/, 'restaurantes'],
  [/\b(transporte|gasolina|carro|moto|taxi|bus|peaje|parqueadero)s?\b/, 'transporte'],
  [/\b(vivienda|arriendo|casa|hogar)\b/, 'vivienda'],
  [/\b(servicios?|luz|agua|gas|internet|celular)\b/, 'servicios'],
  [/\b(salud|farmacia|medic|gimnasio)/, 'salud'],
  [/\b(entretenimiento|cine|salidas|viaje|suscripcion)/, 'entretenimiento'],
  [/\b(ropa|zapatos?)\b/, 'ropa'],
  [/\b(educacion|estudio|universidad|colegio|curso|libro)/, 'educacion'],
  [/\b(salario|sueldo|nomina|honorario)/, 'salario'],
  [/\b(ventas?|negocio)\b/, 'etiqueta'],
  [/\bregalo/, 'regalos'],
  [/^otr[oa]s?$/, 'otros'],
];

/** El ícono de una categoría; si es propia y no se reconoce, su primera letra. */
export default function IconoCategoria({ nombre, tamano = 20 }: { nombre: string; tamano?: number }) {
  const n = sinTildes(nombre);
  const pista = PISTAS.find(([palabras]) => palabras.test(n));
  if (pista) return <Icono nombre={pista[1]} tamano={tamano} />;
  return (
    <span className="letra-categoria" aria-hidden="true">
      {[...nombre][0]?.toLocaleUpperCase('es')}
    </span>
  );
}
