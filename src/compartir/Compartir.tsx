import { COLORES, ETIQUETAS, ORDEN_CELDAS } from '../colores';
import { TOTAL_SEMANAS } from '../types';
import type { Celda } from '../types';

const COLUMNAS = 52;
const FILAS = TOTAL_SEMANAS / COLUMNAS;
const PASO = 16;
const LADO = 12;
const MARGEN = 48;
const CABECERA = 96;
const PIE = 96;
const FONDO = '#14171c';
const TEXTO = '#f2f4f7';

// La imagen se arma solo con las celdas: aquí nunca llega la fecha de nacimiento.
function dibujar(celdas: Celda[]): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = MARGEN * 2 + COLUMNAS * PASO;
  canvas.height = CABECERA + FILAS * PASO + PIE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = FONDO;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = TEXTO;
  ctx.font = '600 36px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Mi vida en semanas', MARGEN, CABECERA / 2);

  for (let i = 0; i < TOTAL_SEMANAS; i++) {
    const x = MARGEN + (i % COLUMNAS) * PASO;
    const y = CABECERA + Math.floor(i / COLUMNAS) * PASO;
    ctx.fillStyle = COLORES[celdas[i] ?? 'libre'];
    ctx.fillRect(x, y, LADO, LADO);
  }

  ctx.font = '20px system-ui, sans-serif';
  let x = MARGEN;
  const y = CABECERA + FILAS * PASO + PIE / 2;
  for (const tipo of ORDEN_CELDAS) {
    ctx.fillStyle = COLORES[tipo];
    ctx.fillRect(x, y - 8, 16, 16);
    ctx.fillStyle = TEXTO;
    ctx.fillText(ETIQUETAS[tipo], x + 24, y);
    x += 24 + ctx.measureText(ETIQUETAS[tipo]).width + 28;
  }

  return canvas;
}

export function Compartir({ celdas }: { celdas: Celda[] }) {
  function descargar() {
    dibujar(celdas).toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = 'mi-vida-en-semanas.png';
      enlace.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  }

  return (
    <section className="compartir">
      <button type="button" onClick={descargar}>
        Descargar imagen
      </button>
      <p className="nota">La imagen no incluye tu fecha de nacimiento.</p>
    </section>
  );
}
