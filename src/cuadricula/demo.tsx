// Página de demostración, solo para `npm run dev`:
//   http://localhost:5173/src/cuadricula/demo.html         datos simulados
//   http://localhost:5173/src/cuadricula/demo.html?vacio   `celdas` vacío
// No entra en `npm run build` (la única entrada es index.html).
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { Cuadricula } from './Cuadricula';
import { celdasSimuladas } from './datosSimulados';

const vacio = new URLSearchParams(window.location.search).has('vacio');

// oxlint-disable-next-line react/only-export-components -- punto de entrada, no módulo
function Demo() {
  const [sueno, setSueno] = useState(8);
  const celdas = vacio
    ? []
    : celdasSimuladas(undefined, { sueno, trabajo: 8, trafico: 2, celular: 3 });
  return (
    <main>
      <label>
        Sueño (demo): {sueno} h
        <input
          type="range"
          min={0}
          max={11}
          value={sueno}
          onChange={(e) => setSueno(Number(e.target.value))}
        />
      </label>
      <section className="cuadricula">
        <Cuadricula celdas={celdas} />
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
