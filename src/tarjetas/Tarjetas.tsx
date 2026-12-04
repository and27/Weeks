import type { CSSProperties } from 'react';
import type { PropsTarjetas } from '../App';
import { COLORES } from '../colores';
import './tarjetas.css';

const HORAS_POR_SEMANA = 168;
const HORAS_POR_LIBRO = 6;
const HORAS_POR_PELICULA = 2;

/** Entero ≥ 0, redondeado hacia abajo; cualquier valor raro (NaN, negativo) da 0. */
function enteroSeguro(valor: number): number {
  if (!Number.isFinite(valor) || valor <= 0) return 0;
  return Math.floor(valor);
}

/** Separador de miles con punto, como "4.680" en el resto de la app. */
function formatearEntero(valor: number): string {
  return String(enteroSeguro(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function calcularTarjetas(libres: number) {
  const semanas = enteroSeguro(libres);
  const horas = semanas * HORAS_POR_SEMANA;
  return {
    libros: enteroSeguro(horas / HORAS_POR_LIBRO),
    peliculas: enteroSeguro(horas / HORAS_POR_PELICULA),
    viajes: semanas,
  };
}

export function Tarjetas({ libres }: PropsTarjetas) {
  // Se calcula en cada render a partir de la prop: sin estado propio.
  const { libros, peliculas, viajes } = calcularTarjetas(libres);
  const tarjetas = [
    { clave: 'libros', numero: libros, texto: 'libros que podrías leer', detalle: '6 horas cada uno' },
    { clave: 'peliculas', numero: peliculas, texto: 'películas que podrías ver', detalle: '2 horas cada una' },
    { clave: 'viajes', numero: viajes, texto: 'viajes de una semana que podrías hacer', detalle: 'uno por semana libre' },
  ];

  return (
    <section className="tarjetas" aria-label="Lo que cabe en tu tiempo libre">
      <h2>Con tu tiempo libre</h2>
      <ul className="tarjetas-lista" style={{ '--color-libre': COLORES.libre } as CSSProperties}>
        {tarjetas.map((t) => (
          <li key={t.clave} className="tarjeta">
            <span className="tarjeta-numero">{formatearEntero(t.numero)}</span>
            <span className="tarjeta-texto">{t.texto}</span>
            <span className="tarjeta-detalle">{t.detalle}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
