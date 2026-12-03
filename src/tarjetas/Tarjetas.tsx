import type { PropsTarjetas } from '../App';

// Esqueleto: la sesión "tarjetas" lo implementa según docs/sesiones/tarjetas.md.
export function Tarjetas({ libres }: PropsTarjetas) {
  return (
    <section className="tarjetas">
      <p className="pendiente" data-libres={libres}>
        Tarjetas pendiente
      </p>
    </section>
  );
}
