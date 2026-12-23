import { useEffect, useMemo, useState } from 'react';
import {
  guardarAgua, guardarPerfil, guardarPesos, guardarPropios, guardarRegistros, guardarSuplementos, guardarTema, guardarTomas,
  leerAgua, leerPerfil, leerPesos, leerPropios, leerRegistros, leerSuplementos, leerTema, leerTomas,
  type Agua, type DatosRestaurados,
} from './lib/almacen';
import { ALIMENTOS } from './datos/alimentos';
import { calcularMeta } from './lib/calculos';
import { hoyISO } from './lib/fechas';
import { crearRegistro } from './lib/nutricion';
import { listaPesos, ultimoPeso } from './lib/peso';
import { alternarToma } from './lib/suplementos';
import { colorBarraEstado } from './lib/pantalla';
import { useCapa } from './lib/useCapa';
import type { Alimento, Comida, Perfil, Pesos, Registro, Suplemento, Tema, Tomas } from './lib/tipos';
import Bienvenida from './componentes/Bienvenida';
import Hoy from './componentes/Hoy';
import Progreso from './componentes/Progreso';
import Ajustes from './componentes/Ajustes';
import Agregar from './componentes/Agregar';
import DetalleAlimento from './componentes/DetalleAlimento';
import Hoja from './componentes/Hoja';
import BarraNavegacion, { type Pestana } from './componentes/BarraNavegacion';
import { ProveedorAvisos, useAviso } from './componentes/aviso';

export default function App() {
  return (
    <ProveedorAvisos>
      <Aplicacion />
    </ProveedorAvisos>
  );
}

function Aplicacion() {
  const avisar = useAviso();
  const [perfil, setPerfil] = useState<Perfil | null>(leerPerfil);
  const [registros, setRegistros] = useState<Registro[]>(leerRegistros);
  const [propios, setPropios] = useState<Alimento[]>(leerPropios);
  const [agua, setAgua] = useState<Agua>(leerAgua);
  const [pesos, setPesos] = useState<Pesos>(leerPesos);
  const [suplementos, setSuplementos] = useState<Suplemento[]>(leerSuplementos);
  const [tomas, setTomas] = useState<Tomas>(leerTomas);
  const [tema, setTema] = useState<Tema>(leerTema);
  const [pestana, setPestana] = useState<Pestana>('hoy');
  const [fecha, setFecha] = useState(hoyISO);
  const [agregarA, setAgregarA] = useState<Comida | null>(null);
  const [editando, setEditando] = useState<Registro | null>(null);

  const alimentos = useMemo(() => [...propios, ...ALIMENTOS], [propios]);

  // Tema claro/oscuro, y color de la barra de estado del celular a juego.
  useEffect(() => {
    const raiz = document.documentElement;
    if (tema === 'sistema') raiz.removeAttribute('data-tema');
    else raiz.setAttribute('data-tema', tema);
    guardarTema(tema);
    const consulta = window.matchMedia('(prefers-color-scheme: dark)');
    const aplicar = () => colorBarraEstado(tema === 'oscuro' || (tema === 'sistema' && consulta.matches));
    aplicar();
    consulta.addEventListener('change', aplicar);
    return () => consulta.removeEventListener('change', aplicar);
  }, [tema]);

  // Si la app queda abierta de un día para otro, vuelve a "hoy" al regresar.
  useEffect(() => {
    let ultimoHoy = hoyISO();
    const alVolver = () => {
      const h = hoyISO();
      if (document.visibilityState === 'visible' && h !== ultimoHoy) {
        setFecha((f) => (f === ultimoHoy ? h : f));
        ultimoHoy = h;
      }
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => document.removeEventListener('visibilitychange', alVolver);
  }, []);

  // Cada sección empieza arriba.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pestana]);

  // Desde Progreso o Ajustes, el gesto "atrás" vuelve a Hoy en vez de cerrar la app.
  useCapa(!!perfil && pestana !== 'hoy', () => setPestana('hoy'));

  const cambiarPerfil = (p: Perfil | null) => {
    guardarPerfil(p);
    setPerfil(p);
    if (!p) {
      guardarRegistros([]);
      setRegistros([]);
      guardarPropios([]);
      setPropios([]);
      guardarAgua({});
      setAgua({});
      guardarPesos({});
      setPesos({});
      guardarSuplementos([]);
      setSuplementos([]);
      guardarTomas({});
      setTomas({});
      // Al empezar de nuevo (o al restaurar una copia), la app vuelve a abrir en Hoy.
      setPestana('hoy');
      setFecha(hoyISO());
    }
  };

  /** Pone el agua de un día (en ml); con 0 el día queda sin agua. */
  const cambiarAgua = (dia: string, ml: number) => {
    setAgua((prev) => {
      const nueva = { ...prev };
      if (ml > 0) nueva[dia] = ml;
      else delete nueva[dia];
      guardarAgua(nueva);
      return nueva;
    });
  };

  /** Al crear el perfil, su peso queda como el primer registro de peso. */
  const crearPerfil = (p: Perfil) => {
    cambiarPerfil(p);
    anotarPeso(hoyISO(), p.pesoKg);
  };

  const actualizarPesos = (cambio: (p: Pesos) => Pesos) => {
    setPesos((prev) => {
      const nuevos = cambio(prev);
      guardarPesos(nuevos);
      return nuevos;
    });
  };
  const anotarPeso = (dia: string, kg: number) => actualizarPesos((p) => ({ ...p, [dia]: kg }));
  const borrarPeso = (dia: string) =>
    actualizarPesos((p) => {
      const nuevos = { ...p };
      delete nuevos[dia];
      return nuevos;
    });

  // El peso del perfil es siempre el último que se anotó: con él se calculan la meta y el agua.
  useEffect(() => {
    const ultimo = ultimoPeso(listaPesos(pesos), hoyISO());
    if (perfil && ultimo && ultimo.kg !== perfil.pesoKg) {
      const nuevo = { ...perfil, pesoKg: ultimo.kg };
      guardarPerfil(nuevo);
      setPerfil(nuevo);
    }
  }, [pesos, perfil]);

  const actualizarSuplementos = (cambio: (s: Suplemento[]) => Suplemento[]) => {
    setSuplementos((prev) => {
      const nuevos = cambio(prev);
      guardarSuplementos(nuevos);
      return nuevos;
    });
  };
  const guardarSuplemento = (s: Suplemento) =>
    actualizarSuplementos((lista) => (lista.some((x) => x.id === s.id) ? lista.map((x) => (x.id === s.id ? s : x)) : [...lista, s]));
  const quitarSuplemento = (s: Suplemento) => {
    const posicion = suplementos.findIndex((x) => x.id === s.id);
    actualizarSuplementos((lista) => lista.filter((x) => x.id !== s.id));
    // Lo que ya se había marcado se queda guardado: si se deshace, vuelve con su racha.
    avisar({
      texto: `${s.nombre}: quitado de tus suplementos`,
      deshacer: () => actualizarSuplementos((lista) => [...lista.slice(0, posicion), s, ...lista.slice(posicion)]),
    });
  };
  const alternarSuplemento = (dia: string, id: string) => {
    setTomas((prev) => {
      const nuevas = alternarToma(prev, dia, id);
      guardarTomas(nuevas);
      return nuevas;
    });
  };

  const actualizarRegistros = (cambio: (r: Registro[]) => Registro[]) => {
    setRegistros((prev) => {
      const nuevos = cambio(prev);
      guardarRegistros(nuevos);
      return nuevos;
    });
  };

  const agregarRegistros = (nuevos: Registro[]) => actualizarRegistros((r) => [...r, ...nuevos]);
  const quitarRegistros = (ids: string[]) => actualizarRegistros((lista) => lista.filter((x) => !ids.includes(x.id)));
  const reemplazarRegistro = (r: Registro) => actualizarRegistros((lista) => lista.map((x) => (x.id === r.id ? r : x)));

  const actualizarPropios = (cambio: (a: Alimento[]) => Alimento[]) => {
    setPropios((prev) => {
      const nuevos = cambio(prev);
      guardarPropios(nuevos);
      return nuevos;
    });
  };

  /** Guarda un alimento propio: uno nuevo queda de primero; uno que ya existe se cambia en su lugar. */
  const guardarAlimento = (a: Alimento) =>
    actualizarPropios((lista) => (lista.some((x) => x.id === a.id) ? lista.map((x) => (x.id === a.id ? a : x)) : [a, ...lista]));

  const borrarAlimento = (a: Alimento) => {
    const posicion = propios.findIndex((x) => x.id === a.id);
    actualizarPropios((lista) => lista.filter((x) => x.id !== a.id));
    avisar({
      texto: `${a.nombre}: borrado de tus alimentos`,
      deshacer: () => actualizarPropios((lista) => [...lista.slice(0, posicion), a, ...lista.slice(posicion)]),
    });
  };

  const restaurar = (d: DatosRestaurados) => {
    setPerfil(d.perfil);
    setRegistros(d.registros);
    setPropios(d.alimentosPropios);
    setAgua(d.agua);
    setPesos(d.pesos);
    setSuplementos(d.suplementos);
    setTomas(d.tomas);
  };

  if (!perfil) return <Bienvenida alTerminar={crearPerfil} alRestaurar={restaurar} />;

  const meta = calcularMeta(perfil);
  const alimentoDe = (r: Registro) => alimentos.find((a) => a.id === r.alimentoId);

  return (
    <div className="app">
      <main className="contenido">
        {pestana === 'hoy' && (
          <Hoy
            perfil={perfil}
            fecha={fecha}
            alCambiarFecha={setFecha}
            registros={registros}
            aguaMl={agua[fecha] ?? 0}
            alCambiarAgua={(ml) => cambiarAgua(fecha, ml)}
            suplementos={suplementos}
            tomas={tomas}
            alAlternarSuplemento={(id) => alternarSuplemento(fecha, id)}
            alAgregar={setAgregarA}
            alEditar={setEditando}
            alCopiar={agregarRegistros}
            alQuitar={quitarRegistros}
          />
        )}
        {pestana === 'progreso' && (
          <Progreso
            perfil={perfil}
            registros={registros}
            pesos={pesos}
            alAnotarPeso={anotarPeso}
            alBorrarPeso={borrarPeso}
            alIrAHoy={() => setPestana('hoy')}
          />
        )}
        {pestana === 'ajustes' && (
          <Ajustes
            perfil={perfil}
            alCambiarPerfil={cambiarPerfil}
            alAnotarPeso={(kg) => anotarPeso(hoyISO(), kg)}
            suplementos={suplementos}
            alGuardarSuplemento={guardarSuplemento}
            alQuitarSuplemento={quitarSuplemento}
            propios={propios}
            alGuardarAlimento={guardarAlimento}
            alBorrarAlimento={borrarAlimento}
            alRestaurar={restaurar}
            tema={tema}
            alCambiarTema={setTema}
          />
        )}
      </main>
      <BarraNavegacion actual={pestana} alCambiar={setPestana} />

      {agregarA && (
        <Agregar
          alimentos={alimentos}
          registros={registros}
          fecha={fecha}
          metaKcal={meta.kcal}
          comidaInicial={agregarA}
          alAgregar={(r) => agregarRegistros([r])}
          alQuitar={quitarRegistros}
          alGuardarAlimento={guardarAlimento}
          alBorrarAlimento={borrarAlimento}
          alCerrar={() => setAgregarA(null)}
        />
      )}

      {editando && alimentoDe(editando) && (
        <DetalleAlimento
          alimento={alimentoDe(editando)!}
          registro={editando}
          comida={editando.comida}
          metaKcal={meta.kcal}
          alConfirmar={(porcion, cantidad, comida) => {
            reemplazarRegistro(crearRegistro(alimentoDe(editando)!, editando.fecha, comida, porcion, cantidad, editando.id));
            setEditando(null);
          }}
          alQuitar={() => {
            const quitado = editando;
            quitarRegistros([quitado.id]);
            setEditando(null);
            avisar({ texto: `${quitado.nombre}: quitado del diario`, deshacer: () => agregarRegistros([quitado]) });
          }}
          alCerrar={() => setEditando(null)}
        />
      )}
      {editando && !alimentoDe(editando) && (
        <Hoja
          titulo={editando.nombre}
          subtitulo="Este alimento ya no está en tu lista, así que solo se puede quitar del diario."
          alCerrar={() => setEditando(null)}
          pie={
            <button
              className="boton-principal peligro"
              onClick={() => {
                quitarRegistros([editando.id]);
                setEditando(null);
              }}
            >
              Quitar del diario
            </button>
          }
        >
          <p>
            {Math.round(editando.kcal)} kcal, anotado en {editando.comida}.
          </p>
        </Hoja>
      )}
    </div>
  );
}
