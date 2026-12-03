import type { Celda } from '../types';

export type PropsCuadricula = {
  celdas: Celda[];
  /** Fecha en que empieza la semana `indice`. La entrega App a partir del motor. */
  fechaDeCelda?: (indice: number) => Date;
};

// Esqueleto: la sesión "cuadricula" lo implementa según docs/sesiones/cuadricula.md.
export function Cuadricula({ celdas, fechaDeCelda }: PropsCuadricula) {
  void fechaDeCelda;
  return (
    <p className="pendiente" data-celdas={celdas.length}>
      Cuadrícula pendiente
    </p>
  );
}
