import { useCajon } from '../../base/cajon';
import { diasEntre } from '../../base/fechas';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import Librito from '../dibujos/Librito';
import { enLugar, laDeAhora, parteDe, porDevolver, seAcaba } from './cuentas';
import { estanteria } from './datos';
import { enFrase, lo, vasEn } from './textos';

/** Con cuántos días se avisa en Inicio que hay que devolver algo. */
const PRONTO = 3;

/** Lo de La estantería que se ve en Inicio: en qué se va, y el contorno del librito, que es hasta dónde va la cinta. */
export default function TarjetaEstanteria({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const { cosas } = useCajon(estanteria);
  const x = laDeAhora(cosas);
  const [apuro] = porDevolver(cosas, hoy, PRONTO);
  const dia = x && seAcaba(x, hoy);
  const pila = enLugar(cosas, 'pila').length;
  return (
    <TarjetaModulo
      id="estanteria"
      accion={x ? 'Mover la cinta' : 'Agregar'}
      {...botones}
      dibujo={<Librito cara={apuro ? 'pensando' : 'bien'} parte={x ? parteDe(x) : cosas.length ? 1 : 0} />}
      frente={
        <>
          {x ? (
            <>
              <p className="suave">Vas en {vasEn(x)} de</p>
              <strong className="e-en-inicio">{x.titulo}</strong>
            </>
          ) : (
            <p className="suave">{pila ? `No vas en nada. En la pila ${pila === 1 ? 'hay algo que te espera' : `hay ${pila} cosas que te esperan`}.` : cosas.length ? '¿Qué sigue? Pon algo en la pila.' : 'Lo que lees, ves y oyes, en su repisa. Y una pila con lo que sigue.'}</p>
          )}
          {apuro ? (
            <p className="suave">
              {apuro === x ? '' : `«${apuro.titulo}» `}
              {apuro === x ? 'Se' : 'se'} {diasEntre(hoy, apuro.ajeno!.para) < 0 ? 'devolvía' : 'devuelve'} {enFrase(apuro.ajeno!.para, hoy)}
            </p>
          ) : (
            dia && (
              <p className="suave">
                A tu paso, {lo(x!)} acabas {enFrase(dia, hoy)}
              </p>
            )
          )}
        </>
      }
    />
  );
}
