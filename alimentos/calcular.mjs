// Hace las cuentas: de las listas escritas a mano y los datos del USDA salen los valores de cada alimento, por 100 g.
// También revisa que todo cuadre. Lo que no cuadra sale en `problemas` y la base no se arma.

import { NUTRIENTES } from './leer.mjs';

/** Datos del USDA que están mal o que faltan, y lo que se usa en su lugar. */
const ARREGLOS = {
  // Dice 13,8 g de fibra, y con 16 g de carbohidratos una papa no puede tener tanta. Se usa la de la papa cocida (170440).
  2346403: { fibra: 1.8 },
  // El carbohidrato se saca restando y dio −0,7. Es cero.
  2727576: { carbohidratos: 0, fibra: 0 },
  // Carnes y quesos sin dato de fibra: no tienen.
  746781: { fibra: 0 },
  2647442: { fibra: 0 },
  2647443: { fibra: 0 },
  175179: { fibra: 0 },
  175180: { fibra: 0 },
};

/** Lo que aporta cada gramo, para comprobar que las calorías cuadran con el resto. */
const energiaDe = (v) =>
  4 * v.proteinas + 4 * (v.carbohidratos - (v.fibra ?? 0)) + 2 * (v.fibra ?? 0) + 9 * v.grasas + 7 * (v.alcohol ?? 0);

/**
 * Alimentos a los que las calorías no les cuadran con la cuenta de 4-4-9, y está bien:
 * el USDA usa factores propios para el cacao, el café, el limón, la fibra o los polialcoholes.
 */
const CUENTA_APARTE = new Set(['cocoa', 'pastilla-chocolate-amargo', 'salvado']);

export function calcular({ sencillos, ingredientes, recetas, usda }) {
  const problemas = [];
  const avisar = (quien, que) => problemas.push(`${quien}: ${que}`);

  const delUsda = (fdc, quien) => {
    const dato = usda.get(fdc);
    if (!dato) {
      avisar(quien, `el ${fdc} no está en usda.csv; falta correr sacar-del-usda.mjs`);
      return Object.fromEntries(NUTRIENTES.map((k) => [k, 0]));
    }
    const v = Object.fromEntries(NUTRIENTES.map((k) => [k, ARREGLOS[fdc]?.[k] ?? dato[k]]));
    for (const k of ['kcal', 'proteinas', 'carbohidratos', 'grasas']) {
      if (v[k] === null || v[k] < 0) avisar(quien, `el ${fdc} no trae «${k}» en el USDA`);
    }
    if (v.alcohol === null) v.alcohol = 0;
    return v;
  };

  const hechos = new Map();
  for (const a of sencillos) {
    if (hechos.has(a.id)) avisar(a.id, 'el código está repetido');
    hechos.set(a.id, { ...a, valores: delUsda(a.usda, a.id), fuente: a.parecidoA ? 'parecido' : 'usda' });
  }

  const porHacer = new Map();
  for (const r of recetas) {
    if (hechos.has(r.id) || porHacer.has(r.id)) avisar(r.id, 'el código está repetido');
    porHacer.set(r.id, r);
  }

  const enCurso = new Set();
  const receta = (id) => {
    if (hechos.has(id)) return hechos.get(id);
    const r = porHacer.get(id);
    if (!r) return null;
    if (enCurso.has(id)) throw new Error(`La receta «${id}» se necesita a sí misma`);
    enCurso.add(id);

    const suma = Object.fromEntries(NUTRIENTES.map((k) => [k, 0]));
    let entra = 0;
    const lleva = r.lleva.map(({ gramos, que }) => {
      const ing = ingredientes.get(que);
      const otro = ing ? null : receta(que);
      if (!ing && !otro) avisar(id, `no sé qué es «${que}»`);
      const v = ing ? delUsda(ing.usda, id) : otro ? otro.valores : null;
      entra += gramos;
      for (const k of NUTRIENTES) {
        if (suma[k] !== null) suma[k] = v?.[k] == null ? null : suma[k] + (v[k] * gramos) / 100;
      }
      return { gramos, que, nombre: ing ? que : (otro?.nombre ?? que), usda: ing?.usda ?? null, parecidoA: ing?.parecidoA ?? null, deLaBase: !ing };
    });

    // Lo que falta entre lo que entra y lo que queda es agua que se fue en vapor.
    const vapor = entra - r.queda;
    if (vapor < -0.5) avisar(id, `quedan ${r.queda} g y solo entran ${entra} g`);
    if (suma.agua !== null) {
      suma.agua -= vapor;
      if (suma.agua < 0) avisar(id, `se evaporan ${vapor} g y no hay tanta agua`);
    }
    const valores = Object.fromEntries(NUTRIENTES.map((k) => [k, suma[k] === null ? null : (suma[k] / r.queda) * 100]));
    enCurso.delete(id);
    const hecho = { ...r, lleva, entra, valores, fuente: 'receta', usda: null, parecidoA: null };
    hechos.set(id, hecho);
    return hecho;
  };
  for (const r of recetas) receta(r.id);

  const alimentos = [...hechos.values()];
  revisar(alimentos, usda, avisar);
  return { alimentos, problemas };
}

function revisar(alimentos, usda, avisar) {
  const nombres = new Set();
  for (const a of alimentos) {
    const v = a.valores;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.id)) avisar(a.id, 'el código solo lleva letras sin tilde, números y guiones');
    if (!a.categoria) avisar(a.id, 'no tiene categoría');
    if (nombres.has(a.nombre.toLowerCase())) avisar(a.id, `el nombre «${a.nombre}» está repetido`);
    nombres.add(a.nombre.toLowerCase());

    if (!a.porciones.length) avisar(a.id, 'no tiene porciones');
    const vistas = new Set();
    for (const p of a.porciones) {
      if (!(p.gramos > 0 && p.gramos <= 1000)) avisar(a.id, `la porción «${p.nombre}» pesa ${p.gramos} g`);
      if (vistas.has(p.nombre)) avisar(a.id, `la porción «${p.nombre}» está repetida`);
      vistas.add(p.nombre);
      if (p.delUsda && !pesaAsi(usda.get(a.usda), p.gramos)) avisar(a.id, `el USDA no trae una porción de ${p.gramos} g`);
    }

    if (v.kcal < 0 || v.kcal > 905) avisar(a.id, `tiene ${v.kcal} kcal por 100 g`);
    const peso = v.proteinas + v.carbohidratos + v.grasas + (v.agua ?? 0) + (v.alcohol ?? 0);
    if (peso > 103) avisar(a.id, `los nutrientes suman ${peso.toFixed(1)} g en 100 g`);
    const cuenta = energiaDe(v);
    if (!CUENTA_APARTE.has(a.id) && Math.abs(cuenta - v.kcal) > Math.max(15, v.kcal * 0.15)) {
      avisar(a.id, `dice ${v.kcal.toFixed(0)} kcal y por sus nutrientes daría ${cuenta.toFixed(0)}`);
    }
  }
}

/** ¿El USDA trae una medida que pese esto? Vale como viene («3 oz = 85 g»), una sola («10 uvas = 49 g» → 4,9), la mitad o el doble. */
function pesaAsi(dato, gramos) {
  return (dato?.porciones ?? []).some((p) =>
    [1, 1 / p.cantidad, 0.5, 2].some((veces) => Math.abs(p.gramos * veces - gramos) <= Math.max(0.06, gramos * 0.006)),
  );
}

const SIN_DECIRLO = new Set(['agua', 'sal']);
const COCCION = / (crud[oa]s?|cocid[oa]s?|sec[oa]s?|en hojuelas|exprimid[oa]|precocida)$/;

/** Los ingredientes en una frase corta, del que más pesa al que menos: «Arroz, pollo sin piel, zanahoria…». */
export function llevaEnPalabras(a) {
  const pesos = new Map();
  for (const { que, nombre, gramos } of a.lleva) {
    if (SIN_DECIRLO.has(que)) continue;
    const corto = (nombre[0].toLowerCase() + nombre.slice(1)).replace(COCCION, '');
    pesos.set(corto, (pesos.get(corto) ?? 0) + gramos);
  }
  return [...pesos].sort((x, y) => y[1] - x[1]).map(([nombre]) => nombre);
}
