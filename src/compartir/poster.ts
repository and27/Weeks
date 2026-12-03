import { COLORES, ETIQUETAS, ORDEN_CELDAS } from '../colores';
import { TOTAL_SEMANAS } from '../types';
import type { Celda } from '../types';

export const ANCHO = 1080;
export const ALTO = 1350;

const COLUMNAS = 52;
const FILAS = TOTAL_SEMANAS / COLUMNAS; // 90

const FONDO = '#14171c';
const TEXTO = '#f2f4f7';
const TEXTO_SUAVE = '#a4acb9';
const SIN_DATO = '#2c323c';
const FUENTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const MARGEN = 80;
const CELDA = 9;
const PASO = 11;
const GRILLA_Y = 236;

/** Formato con punto de miles, como en "4.680", sin depender del locale. */
export function formatear(n: number): string {
  const entero = Math.max(0, Math.round(Number.isFinite(n) ? n : 0));
  return String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export type DatosPoster = {
  celdas: readonly Celda[];
  vividas: number;
  libres: number;
};

/** Dibuja el póster completo de 1080 × 1350 en el contexto dado. */
export function dibujarPoster(ctx: CanvasRenderingContext2D, { celdas, vividas, libres }: DatosPoster) {
  ctx.save();
  ctx.fillStyle = FONDO;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Encabezado
  ctx.fillStyle = TEXTO;
  ctx.font = `800 76px ${FUENTE}`;
  ctx.fillText('4.680 semanas', MARGEN, 136);
  ctx.fillStyle = TEXTO_SUAVE;
  ctx.font = `400 28px ${FUENTE}`;
  ctx.fillText('Una vida de 90 años, una fila por año.', MARGEN, 186);

  // Cuadrícula: 52 columnas × 90 filas, en el mismo orden que la app.
  for (let i = 0; i < TOTAL_SEMANAS; i++) {
    const celda = celdas[i];
    ctx.fillStyle = celda && celda in COLORES ? COLORES[celda] : SIN_DATO;
    const x = MARGEN + (i % COLUMNAS) * PASO;
    const y = GRILLA_Y + Math.floor(i / COLUMNAS) * PASO;
    ctx.fillRect(x, y, CELDA, CELDA);
  }

  // Columna derecha: cifras y leyenda.
  const columnaX = MARGEN + COLUMNAS * PASO + 56;
  let y = GRILLA_Y + 40;

  const cifra = (valor: number, etiqueta: string, color: string) => {
    ctx.fillStyle = color;
    ctx.font = `800 72px ${FUENTE}`;
    ctx.fillText(formatear(valor), columnaX, y + 56);
    ctx.fillStyle = TEXTO_SUAVE;
    ctx.font = `500 26px ${FUENTE}`;
    ctx.fillText(etiqueta, columnaX, y + 96);
    y += 170;
  };
  cifra(vividas, 'semanas vividas', TEXTO);
  cifra(libres, 'semanas libres', COLORES.libre);

  y += 20;
  ctx.font = `500 24px ${FUENTE}`;
  for (const tipo of ORDEN_CELDAS) {
    ctx.fillStyle = COLORES[tipo];
    ctx.fillRect(columnaX, y, 22, 22);
    ctx.fillStyle = TEXTO;
    ctx.fillText(ETIQUETAS[tipo], columnaX + 36, y + 19);
    y += 44;
  }

  // Pie
  ctx.fillStyle = TEXTO_SUAVE;
  ctx.font = `400 22px ${FUENTE}`;
  ctx.fillText('Cada celda es una semana.', columnaX, GRILLA_Y + FILAS * PASO - 2);

  ctx.restore();
}
