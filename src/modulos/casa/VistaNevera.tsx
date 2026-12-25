import type { CSSProperties } from 'react';
import { fechaCorta } from '../../base/fechas';
import Icono from '../../piezas/Icono';
import { useCasa } from './contexto';
import { enLaPuerta } from './cuentas';
import { EnLetras, Iman, LETRAS } from './Imanes';
import { OFICIOS } from './surtido';
import { cuantoQueda } from './textos';

/** La nevera: los papeles de las garantías arriba, y los teléfonos en imanes abajo. */
export default function VistaNevera() {
  const { datos, hoy, abrir, volver } = useCasa();
  const papeles = enLaPuerta(datos.garantias, hoy);
  return (
    <>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={volver} aria-label="Volver">
          <Icono nombre="atras" />
        </button>
        <h1>La nevera</h1>
      </header>
      <main className="contenido v-nevera">
        <div className="n-nevera">
          <section className="n-puerta">
            <i className="n-manija" />
            <EnLetras>Garantías</EnLetras>
            {papeles.length ? (
              <ul className="n-papeles">
                {papeles.map((g, i) => (
                  <li key={g.id} style={{ '--gira': `${[-3, 2.4, -1.5][i % 3]}deg` } as CSSProperties}>
                    <button type="button" className="n-papel" data-vencida={g.hasta < hoy || undefined} onClick={() => abrir({ que: 'garantia', id: g.id })}>
                      <i className="n-boton" style={{ background: LETRAS[(i * 2 + 3) % 5] }} />
                      <b>{g.nombre}</b>
                      <span>Hasta el {fechaCorta(g.hasta, hoy)}</span>
                      <strong>{cuantoQueda(g, hoy)}</strong>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <button type="button" className="n-hueco" onClick={() => abrir({ que: 'garantia' })}>
                <Icono nombre="mas" />
                Lo que compraste y todavía responde
              </button>
            )}
          </section>
          <section className="n-puerta">
            <i className="n-manija" />
            <EnLetras>Teléfonos</EnLetras>
            {datos.contactos.length ? (
              <ul className="n-imanes" data-largo={datos.contactos.some((c) => /\S{11}/.test(c.nombre)) || undefined}>
                {datos.contactos.map((c, i) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => abrir({ que: 'contacto', id: c.id })} style={{ '--gira': `${[-5, 4, -2, 6, -4, 3][i % 6]}deg` } as CSSProperties}>
                      <Iman oficio={c.oficio} />
                      <b>{c.nombre}</b>
                      <small>{OFICIOS[c.oficio]}</small>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <button type="button" className="n-hueco" onClick={() => abrir({ que: 'telefono' })}>
                <Icono nombre="mas" />
                El plomero, quien hace el aseo, la droguería…
              </button>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
