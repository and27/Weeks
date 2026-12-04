import { COLORES, ETIQUETAS, ORDEN_CELDAS } from '../colores';
import type { Celda } from '../types';
import { TOTAL_SEMANAS } from '../types';

/** Tamaño del póster, en píxeles. */
export const ANCHO = 1080;
export const ALTO = 1350;

const COLUMNAS = 52;
const FILAS = TOTAL_SEMANAS / COLUMNAS; // 90 años

const MARGEN = 72;
const PASO = 11; // distancia entre celdas
const LADO = 9; // lado de cada celda
const GRILLA_X = MARGEN;
const GRILLA_Y = 252;
const GRILLA_ANCHO = COLUMNAS * PASO - (PASO - LADO);
const COLUMNA_X = GRILLA_X + GRILLA_ANCHO + 60;

const FONDO = '#14171c';
const TEXTO = '#f2f4f7';
const TEXTO_SUAVE = '#a4acb9';
const VACIA = '#2c323c';
const FUENTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export type DatosPoster = {
  celdas: Celda[];
  vividas: number;
  libres: number;
};

/** Escribe un número con punto de miles: 4680 → "4.680". */
export function formatear(n: number): string {
  const entero = Math.max(0, Math.trunc(Number.isFinite(n) ? n : 0));
  return String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Dibuja el póster completo. Solo usa los datos recibidos: no hay fecha de
 * nacimiento ni nada que identifique a la persona.
 */
export function dibujarPoster(ctx: CanvasRenderingContext2D, { celdas, vividas, libres }: DatosPoster) {
  ctx.save();
  ctx.fillStyle = FONDO;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.textBaseline = 'alphabetic';

  // Encabezado
  ctx.fillStyle = TEXTO;
  ctx.textAlign = 'left';
  ctx.font = `700 76px ${FUENTE}`;
  ctx.fillText('4.680 semanas', MARGEN, 150);
  ctx.fillStyle = TEXTO_SUAVE;
  ctx.font = `400 28px ${FUENTE}`;
  ctx.fillText('Una vida de 90 años. Una celda por semana.', MARGEN, 198);

  dibujarGrilla(ctx, celdas);
  dibujarColumna(ctx, vividas, libres);
  ctx.restore();
}

function dibujarGrilla(ctx: CanvasRenderingContext2D, celdas: Celda[]) {
  for (let i = 0; i < TOTAL_SEMANAS; i++) {
    const celda = celdas[i];
    ctx.fillStyle = celda && celda in COLORES ? COLORES[celda] : VACIA;
    const x = GRILLA_X + (i % COLUMNAS) * PASO;
    const y = GRILLA_Y + Math.floor(i / COLUMNAS) * PASO;
    ctx.fillRect(x, y, LADO, LADO);
  }

  // Marcas de edad cada 10 años, a la izquierda de la grilla
  ctx.fillStyle = TEXTO_SUAVE;
  ctx.font = `400 15px ${FUENTE}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let anio = 10; anio < FILAS; anio += 10) {
    ctx.fillText(String(anio), GRILLA_X - 12, GRILLA_Y + anio * PASO + LADO / 2);
  }
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

function dibujarColumna(ctx: CanvasRenderingContext2D, vividas: number, libres: number) {
  let y = GRILLA_Y + 20;

  const cifra = (etiqueta: string, valor: number, color: string) => {
    ctx.fillStyle = TEXTO_SUAVE;
    ctx.font = `400 26px ${FUENTE}`;
    ctx.fillText(etiqueta, COLUMNA_X, y);
    y += 92;
    ctx.fillStyle = color;
    ctx.font = `700 88px ${FUENTE}`;
    ctx.fillText(formatear(valor), COLUMNA_X, y);
    y += 96;
  };

  cifra('Semanas vividas', vividas, TEXTO);
  cifra('Semanas libres', libres, COLORES.libre);

  // Leyenda
  y += 10;
  ctx.font = `400 24px ${FUENTE}`;
  for (const tipo of ORDEN_CELDAS) {
    ctx.fillStyle = COLORES[tipo];
    ctx.fillRect(COLUMNA_X, y - 20, 22, 22);
    ctx.fillStyle = TEXTO;
    ctx.fillText(ETIQUETAS[tipo], COLUMNA_X + 36, y);
    y += 44;
  }

  // Pie
  ctx.fillStyle = TEXTO_SUAVE;
  ctx.font = `400 20px ${FUENTE}`;
  const pieY = GRILLA_Y + FILAS * PASO - (PASO - LADO);
  ctx.fillText('Cada fila es un año', COLUMNA_X, pieY - 28);
  ctx.fillText('de 52 semanas.', COLUMNA_X, pieY);
}
