import { memo, useMemo } from 'react';
import type { CSSProperties } from 'react';
import { COLORES, ETIQUETAS, ORDEN_CELDAS } from '../colores';
import type { Celda } from '../types';
import './cuadricula.css';

const SEMANAS_POR_FILA = 52;
const FILAS_VACIAS = 90;
const SEPARADOR = ',';

const numero = new Intl.NumberFormat('es-PE');

// Los colores llegan de `colores.ts` como variables CSS: una sola fuente.
const VARIABLES = Object.fromEntries(
  ORDEN_CELDAS.map((tipo) => [`--c-${tipo}`, COLORES[tipo]]),
) as CSSProperties;

type PropsFila = {
  edad: number;
  /** Tipos de la fila unidos por coma: permite que `memo` compare por valor. */
  tipos: string;
};

// Al mover un deslizador solo se vuelven a dibujar las filas que cambian.
const Fila = memo(function Fila({ edad, tipos }: PropsFila) {
  const estilo = { '--fila': edad } as CSSProperties;
  return (
    <div className="cuadricula-fila" style={estilo}>
      <span className="cuadricula-edad">{edad % 10 === 0 ? edad : ''}</span>
      {tipos.split(SEPARADOR).map((tipo, i) => (
        <i key={i} className={`celda celda-${tipo}`} />
      ))}
    </div>
  );
});

const FILA_VACIA = Array.from({ length: SEMANAS_POR_FILA }, () => 'vacia').join(SEPARADOR);

function describir(celdas: Celda[]): string {
  if (celdas.length === 0) return 'Cuadrícula de semanas: todavía sin datos.';
  const cuenta = new Map<Celda, number>();
  for (const celda of celdas) cuenta.set(celda, (cuenta.get(celda) ?? 0) + 1);
  const partes = ORDEN_CELDAS.filter((tipo) => cuenta.has(tipo)).map(
    (tipo) => `${ETIQUETAS[tipo]}: ${numero.format(cuenta.get(tipo) ?? 0)}`,
  );
  return `Cuadrícula de ${numero.format(celdas.length)} semanas, una fila por año de edad. ${partes.join(', ')}.`;
}

export function Cuadricula({ celdas }: { celdas: Celda[] }) {
  const filas = useMemo(() => {
    if (celdas.length === 0) {
      return Array.from({ length: FILAS_VACIAS }, () => FILA_VACIA);
    }
    const resultado: string[] = [];
    for (let i = 0; i < celdas.length; i += SEMANAS_POR_FILA) {
      resultado.push(celdas.slice(i, i + SEMANAS_POR_FILA).join(SEPARADOR));
    }
    return resultado;
  }, [celdas]);

  const descripcion = useMemo(() => describir(celdas), [celdas]);

  return (
    <div
      className="cuadricula-semanas"
      role="img"
      aria-label={descripcion}
      data-celdas={celdas.length}
      style={VARIABLES}
    >
      {filas.map((tipos, edad) => (
        <Fila key={edad} edad={edad} tipos={tipos} />
      ))}
    </div>
  );
}
