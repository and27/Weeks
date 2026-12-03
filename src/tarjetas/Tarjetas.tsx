const SEMANAS_POR_ANIO = 52;
const ANIOS_ENTRE_MUNDIALES = 4;
const LIBROS_POR_ANIO = 12;

const numero = new Intl.NumberFormat('es-PE');

export function Tarjetas({ libres }: { libres: number }) {
  const anios = Math.max(0, libres) / SEMANAS_POR_ANIO;
  const tarjetas = [
    {
      clave: 'veranos',
      valor: Math.floor(anios),
      titulo: 'veranos',
      texto: 'para pasarlos como tú quieras.',
    },
    {
      clave: 'mundiales',
      valor: Math.floor(anios / ANIOS_ENTRE_MUNDIALES),
      titulo: 'Mundiales de fútbol',
      texto: 'para verlos completos, con quien elijas.',
    },
    {
      clave: 'libros',
      valor: Math.floor(anios * LIBROS_POR_ANIO),
      titulo: 'libros',
      texto: 'si lees uno al mes.',
    },
  ];

  return (
    <section className="tarjetas" aria-label="Lo que cabe en tu tiempo libre">
      <h2>Tu tiempo libre alcanza para</h2>
      <ul>
        {tarjetas.map((t) => (
          <li key={t.clave} className="tarjeta">
            <strong>{numero.format(t.valor)}</strong>
            <span className="tarjeta-titulo">{t.titulo}</span>
            <span className="tarjeta-texto">{t.texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
