import { ALIMENTOS } from './base';

/** De dónde salió la lista de alimentos. El USDA pide que se le nombre como la fuente. */
export default function Fuentes() {
  return (
    <details className="tabla">
      <summary>De dónde salen los {ALIMENTOS.length} alimentos</summary>
      <p>
        Los valores salen de FoodData Central, la base pública de alimentos del Departamento de Agricultura de Estados Unidos (USDA). Los platos colombianos son
        recetas caseras promedio que calculamos para esta app con esos datos.
      </p>
      <p>Son aproximados: cambian con la marca, el tamaño y la forma de preparar. Al tocar un alimento se ve su fuente.</p>
      <p className="ayuda" lang="en">
        U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. fdc.nal.usda.gov
      </p>
    </details>
  );
}
