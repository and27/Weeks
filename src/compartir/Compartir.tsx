import type { PropsCompartir } from '../App';

// Esqueleto: la sesión "compartir" lo implementa según docs/sesiones/compartir.md.
export function Compartir({ celdas, vividas, libres }: PropsCompartir) {
  return (
    <section className="compartir">
      <p className="pendiente" data-celdas={celdas.length} data-vividas={vividas} data-libres={libres}>
        Compartir pendiente
      </p>
    </section>
  );
}
