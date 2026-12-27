import { nuevoId } from '../../base/formato';
import type { Pendiente } from '../ficha';
import { ponerVez } from './cambios';
import { faltan, porTurno } from './cuentas';
import { cuando, minuscula } from './textos';
import type { DatosCasa, Vez } from './tipos';

/** Lo que ya le toca a la casa. Con «Listo» queda hecho hoy; quién fue y cuánto costó se pueden decir después, en La casa. */
export const paraHoy = (d: DatosCasa, hoy: string): Pendiente<DatosCasa>[] =>
  porTurno(d.tareas, hoy)
    .filter((t) => faltan(t, hoy) <= 0)
    .map((t) => {
      const vez: Vez = { id: nuevoId(), fecha: hoy, quien: '', costo: 0 };
      return { id: t.id, que: t.nombre, dato: cuando(t, hoy), boton: 'Listo', hacer: (a) => ponerVez(a, t.id, vez), aviso: `Listo. Le toca otra vez ${minuscula(cuando({ ...t, veces: [...t.veces, vez] }, hoy))}` };
    });
