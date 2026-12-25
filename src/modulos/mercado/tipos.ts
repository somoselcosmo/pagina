/** Dónde se busca cada cosa. Son los mismos en un supermercado, en la plaza o en la tienda. */
export type Pasillo = 'verduras' | 'carnes' | 'lacteos' | 'despensa' | 'panaderia' | 'bebidas' | 'aseo' | 'otros';

export type Unidad =
  | '' | 'lb' | 'kg' | 'g' | 'L' | 'ml' | 'paquete' | 'bolsa' | 'botella' | 'caja' | 'lata' | 'frasco' | 'docena' | 'cubeta' | 'atado' | 'rollo' | 'barra';

/** Algo que se compra en la casa. Se queda guardado aunque no esté en la lista: así se sabe su pasillo y cuánto costó. */
export interface Cosa {
  id: string;
  nombre: string;
  pasillo: Pasillo;
  /** 0: no se dijo cuánto */
  cantidad: number;
  unidad: Unidad;
  /** Lo que cuesta cada una: cada libra, cada bolsa. 0 si no se sabe */
  precio: number;
  nota: string;
  /** '' no está en la lista; 'falta': hay que comprarla; 'lleva': ya está en la bolsa */
  lista: '' | 'falta' | 'lleva';
}

export type Comprado = Pick<Cosa, 'nombre' | 'pasillo' | 'cantidad' | 'unidad' | 'precio'>;

export interface Compra {
  id: string;
  fecha: string;
  lugar: string;
  total: number;
  cosas: Comprado[];
  /** El gasto que se anotó en Finanzas */
  gasto?: string;
}

export interface DatosMercado {
  version: 1;
  cosas: Cosa[];
  /** De la más vieja a la más nueva */
  compras: Compra[];
}

export const LARGO = { nombre: 60, nota: 80, lugar: 40 };
