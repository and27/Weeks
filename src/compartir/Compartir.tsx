import { useEffect, useRef } from 'react';
import type { PropsCompartir } from '../App';
import { ALTO, ANCHO, dibujarPoster, formatear } from './poster';
import './compartir.css';

const NOMBRE_ARCHIVO = '4680-semanas.png';

// Póster de 1080 × 1350 dibujado en un <canvas>, todo en el navegador.
// No recibe ni lee la fecha de nacimiento: solo celdas y contadores.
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
      enlace.download = NOMBRE_ARCHIVO;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    }, 'image/png');
  };

  return (
    <section className="compartir">
      <h2>Compartir</h2>
      <canvas
        ref={lienzo}
        className="compartir-lienzo"
        width={ANCHO}
        height={ALTO}
        role="img"
        aria-label={`Póster 4.680 semanas: ${formatear(vividas)} semanas vividas y ${formatear(libres)} semanas libres.`}
      />
      <button type="button" className="compartir-boton" onClick={descargar}>
        Descargar PNG
      </button>
      <p className="nota">La imagen se crea en tu dispositivo y no incluye tu fecha de nacimiento.</p>
    </section>
  );
}
