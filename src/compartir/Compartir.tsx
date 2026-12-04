import { useEffect, useRef } from 'react';
import type { PropsCompartir } from '../App';
import './Compartir.css';
import { ALTO, ANCHO, dibujarPoster, formatear } from './poster';

const ARCHIVO = '4680-semanas.png';

/**
 * Póster para compartir, dibujado en un <canvas> de 1080 × 1350 px.
 * Todo ocurre en el navegador: no recibe la fecha de nacimiento y la imagen
 * nunca sale del dispositivo salvo que la persona la descargue.
 */
export function Compartir({ celdas, vividas, libres }: PropsCompartir) {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = lienzo.current?.getContext('2d');
    if (!ctx) return;
    dibujarPoster(ctx, { celdas: celdas ?? [], vividas, libres });
  }, [celdas, vividas, libres]);

  const descargar = () => {
    const canvas = lienzo.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = ARCHIVO;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    }, 'image/png');
  };

  return (
    <section className="compartir">
      <h2>Compártelo</h2>
      <canvas
        ref={lienzo}
        className="compartir-lienzo"
        width={ANCHO}
        height={ALTO}
        role="img"
        aria-label={`Póster 4.680 semanas: ${formatear(vividas)} semanas vividas y ${formatear(libres)} semanas libres.`}
      />
      <button type="button" onClick={descargar}>
        Descargar imagen (PNG)
      </button>
      <p className="nota">La imagen se crea en tu dispositivo y no incluye tu fecha de nacimiento.</p>
    </section>
  );
}
