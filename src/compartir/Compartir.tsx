import type { Celda } from '../types';

// Esqueleto: la sesión "compartir" lo implementa según docs/sesiones/compartir.md.
export function Compartir({ celdas }: { celdas: Celda[] }) {
  return (
    <section className="compartir">
      <p className="pendiente" data-celdas={celdas.length}>
        Compartir pendiente
      </p>
    </section>
  );
}
