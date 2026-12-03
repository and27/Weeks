// Esqueleto: la sesión "tarjetas" lo implementa según docs/sesiones/tarjetas.md.
export function Tarjetas({ libres }: { libres: number }) {
  return (
    <section className="tarjetas">
      <p className="pendiente" data-libres={libres}>
        Tarjetas pendiente
      </p>
    </section>
  );
}
