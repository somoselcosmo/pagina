import Hoja from './Hoja';

interface Props {
  titulo: string;
  texto: string;
  accion: string;
  peligro?: boolean;
  alConfirmar: () => void;
  alCerrar: () => void;
}

export default function Confirmar({ titulo, texto, accion, peligro, alConfirmar, alCerrar }: Props) {
  return (
    <Hoja
      titulo={titulo}
      alCerrar={alCerrar}
      pie={
        <>
          <button className={peligro ? 'boton-principal peligro' : 'boton-principal'} onClick={alConfirmar}>{accion}</button>
          <button className="boton-secundario" onClick={alCerrar}>Cancelar</button>
        </>
      }
    >
      <p>{texto}</p>
    </Hoja>
  );
}
