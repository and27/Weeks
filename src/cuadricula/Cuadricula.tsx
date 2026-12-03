import type { Celda } from '../types';

// Esqueleto: la sesión "cuadricula" lo implementa según SPEC.md.
export function Cuadricula({ celdas }: { celdas: Celda[] }) {
  return (
    <p className="pendiente" data-celdas={celdas.length}>
      Cuadrícula pendiente
    </p>
  );
}
