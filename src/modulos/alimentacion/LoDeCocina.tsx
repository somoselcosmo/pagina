import { mayuscula } from '../../base/fechas';
import Icono from '../../piezas/Icono';
import { loDeHoy, platosDe } from './cocina/cambios';
import { useCoccion } from './cocina/coccion';
import { juntas } from './cocina/decir';
import { Plato } from './cocina/Dibujos';
import { duracion } from './cocina/receta';
import { recetario } from './cocina/recetas';
import type { DatosCocina } from './cocina/tipos';
import './tarjeta.css';

interface Props {
  cocina: DatosCocina;
  hoy: string;
  conPerfil: boolean;
  alAbrirEn: (vista: string) => void;
}

/**
 * Lo de la Cocina que se ve en Inicio: lo que está al fuego o, si no, lo que toca cocinar hoy. Sin perfil siempre está,
 * porque es la única entrada: por el módulo se llega a la bienvenida de Avocado, que pide los datos.
 */
export default function LoDeCocina({ cocina, hoy, conPerfil, alAbrirEn }: Props) {
  const coccion = useCoccion();
  const recetas = recetario(cocina);
  const alFuego = coccion && recetas.get(coccion.receta);
  const toca = loDeHoy(cocina, hoy, recetas);
  const plato = alFuego || (toca && recetas.get(toca.receta));
  if (!plato && conPerfil) return null;

  const faltan = platosDe(cocina, hoy).flatMap((p) => (p.hecho ? [] : (recetas.get(p.receta) ?? [])));
  const [titulo, detalle] = alFuego
    ? [`Estás cocinando ${alFuego.corto}`, `Vas en el paso ${Math.min(coccion.paso + 1, alFuego.pasos.length)} de ${alFuego.pasos.length}`]
    : toca
      ? [`Hoy: ${juntas(faltan)}`, mayuscula([...(plato!.minutos && faltan.length === 1 ? [duracion(plato!.minutos)] : []), `para ${toca.personas}`].join(', '))]
      : ['Recetas y el menú de la semana', 'Sin poner tus datos'];
  return (
    <div className="co-en-inicio">
      <button type="button" className="co-en-inicio-plato" onClick={() => alAbrirEn('cocina')}>
        <Plato receta={plato ?? recetas.get('ajiaco')!} />
        <span>
          <b>{titulo}</b>
          <small>{detalle}</small>
        </span>
        {!plato && <Icono nombre="adelante" tamano={18} grosor={2.6} />}
      </button>
      {plato && (
        <button type="button" className="boton boton-corto" onClick={() => alAbrirEn('cocinar')} aria-label={`${alFuego ? 'Seguir con' : 'Cocinar'} ${plato.corto}`}>
          {alFuego ? 'Seguir' : 'Cocinar'}
        </button>
      )}
    </div>
  );
}
