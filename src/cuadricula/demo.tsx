// Banco de pruebas de la cuadrícula con datos simulados.
// Con `npm run dev`, abre /src/cuadricula/demo.html. No entra en el build de producción.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import type { Actividad, Horas } from '../types';
import { Cuadricula } from './Cuadricula';
import { celdasSimuladas, fechaSimulada } from './datosSimulados';

const NACIMIENTO = { anio: 1996, mes: 1 };

function Demo() {
  const [vividas, setVividas] = useState(1560);
  const [horas, setHoras] = useState<Horas>({ sueno: 8, trabajo: 8, trafico: 2, celular: 3 });
  const [vacio, setVacio] = useState(false);
  const [conFecha, setConFecha] = useState(true);

  const celdas = vacio ? [] : celdasSimuladas(vividas, horas);

  function cambiar(a: Actividad, valor: number) {
    const otras = Object.entries(horas).reduce((s, [k, h]) => (k === a ? s : s + h), 0);
    setHoras({ ...horas, [a]: Math.min(valor, 24 - otras) });
  }

  return (
    <main>
      <section>
        <h2>Demo de la cuadrícula</h2>
        <label>
          Semanas vividas: {vividas}
          <input type="range" min={0} max={4680} value={vividas} onChange={(e) => setVividas(Number(e.target.value))} />
        </label>
        {(Object.keys(horas) as Actividad[]).map((a) => (
          <label key={a}>
            {a}: {horas[a]} h
            <input type="range" min={0} max={24} step={0.5} value={horas[a]} onChange={(e) => cambiar(a, Number(e.target.value))} />
          </label>
        ))}
        <label>
          <span>
            <input type="checkbox" checked={vacio} onChange={(e) => setVacio(e.target.checked)} /> celdas vacías
          </span>
        </label>
        <label>
          <span>
            <input type="checkbox" checked={conFecha} onChange={(e) => setConFecha(e.target.checked)} /> con fechaDeCelda
          </span>
        </label>
      </section>
      <section className="cuadricula">
        <Cuadricula celdas={celdas} fechaDeCelda={conFecha ? (i) => fechaSimulada(NACIMIENTO, i) : undefined} />
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
