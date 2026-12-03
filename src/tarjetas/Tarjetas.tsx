import type { CSSProperties } from 'react';
import type { PropsTarjetas } from '../App';
import { COLORES } from '../colores';
import './tarjetas.css';

const HORAS_POR_SEMANA = 168;
const HORAS_POR_LIBRO = 6;
const HORAS_POR_PELICULA = 2;

/** Entero hacia abajo, nunca negativo, con punto como separador de miles (4.680). */
function formatear(valor: number): string {
  const entero = Number.isFinite(valor) && valor > 0 ? Math.floor(valor) : 0;
  return String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Se calcula en cada render a partir de `libres`: sin estado propio, así sigue a los deslizadores.
export function Tarjetas({ libres }: PropsTarjetas) {
  const semanas = Number.isFinite(libres) && libres > 0 ? Math.floor(libres) : 0;
  const horas = semanas * HORAS_POR_SEMANA;

  const tarjetas = [
    { clave: 'libros', valor: horas / HORAS_POR_LIBRO, texto: 'libros que podrías leer', detalle: '6 horas por libro' },
    { clave: 'peliculas', valor: horas / HORAS_POR_PELICULA, texto: 'películas que podrías ver', detalle: '2 horas por película' },
    { clave: 'viajes', valor: semanas, texto: 'viajes de una semana que podrías hacer', detalle: 'uno por semana libre' },
  ];

  return (
    <section className="tarjetas" aria-labelledby="tarjetas-titulo">
      <h2 id="tarjetas-titulo">Con tu tiempo libre</h2>
      <p className="tarjetas-resumen">
        {semanas === 1
          ? `1 semana libre son ${formatear(horas)} horas.`
          : `${formatear(semanas)} semanas libres son ${formatear(horas)} horas.`}
      </p>
      <ul className="tarjetas-lista" style={{ '--color-libre': COLORES.libre } as CSSProperties}>
        {tarjetas.map((t) => (
          <li key={t.clave} className="tarjeta" data-tarjeta={t.clave}>
            <span className="tarjeta-numero">{formatear(t.valor)}</span>
            <span className="tarjeta-texto">{t.texto}</span>
            <span className="tarjeta-detalle">{t.detalle}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
