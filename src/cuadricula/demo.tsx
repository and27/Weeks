// Página de prueba de la cuadrícula con datos simulados (no entra en el build de la app).
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import type { Actividad, Horas } from '../types';
import { Cuadricula } from './Cuadricula';
import { celdasSimuladas, fechaSimulada } from './datosSimulados';

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

function Demo() {
  const [vividas, setVividas] = useState(30 * 52 + 47);
  const [horas, setHoras] = useState<Horas>({ sueno: 8, trabajo: 8, trafico: 2, celular: 3 });
  const [conFecha, setConFecha] = useState(true);
  const [vacio, setVacio] = useState(false);

  const celdas = vacio ? [] : celdasSimuladas(vividas, horas);
  const suma = ACTIVIDADES.reduce((t, a) => t + horas[a], 0);

  return (
    <main>
      <section>
        <label>
          Semanas vividas: {vividas}
          <input type="range" min={0} max={4680} value={vividas} onChange={(e) => setVividas(Number(e.target.value))} />
        </label>
        {ACTIVIDADES.map((a) => (
          <label key={a}>
            {a}: {horas[a]} h
            <input
              type="range"
              min={0}
              max={24}
              step={0.5}
              value={horas[a]}
              onChange={(e) => {
                const nuevo = { ...horas, [a]: Number(e.target.value) };
                if (ACTIVIDADES.reduce((t, k) => t + nuevo[k], 0) <= 24) setHoras(nuevo);
              }}
            />
          </label>
        ))}
        <p className="nota">Suma: {suma} h</p>
        <label>
          <span>
            <input type="checkbox" checked={conFecha} onChange={(e) => setConFecha(e.target.checked)} /> Con fechaDeCelda
          </span>
        </label>
        <label>
          <span>
            <input type="checkbox" checked={vacio} onChange={(e) => setVacio(e.target.checked)} /> Celdas vacías
          </span>
        </label>
      </section>
      <section className="cuadricula">
        <Cuadricula celdas={celdas} fechaDeCelda={conFecha ? fechaSimulada(1996, 1) : undefined} />
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
