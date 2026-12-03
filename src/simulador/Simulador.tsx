import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { COLORES, ETIQUETAS } from '../colores';
import type { Actividad, Horas } from '../types';
import './simulador.css';

export type PropsSimulador = {
  horas: Horas;
  onChange: (horas: Horas) => void;
};

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];
const HORAS_DIA = 24;
const PASO = 0.5;
const RECUPERO_MAX = 3;

const PREAJUSTES: { nombre: string; horas: Horas }[] = [
  { nombre: 'Oficina', horas: { sueno: 7, trabajo: 9, trafico: 2, celular: 3 } }, // 21
  { nombre: 'Remoto', horas: { sueno: 7.5, trabajo: 8, trafico: 0, celular: 4 } }, // 19.5
  { nombre: 'Estudiante', horas: { sueno: 8, trabajo: 6, trafico: 1.5, celular: 5 } }, // 20.5
];

/** Horas que se emiten: el tráfico ya lleva el recupero descontado, nunca menos de 0. */
function aplicarRecupero(base: Horas, recupero: number): Horas {
  return { ...base, trafico: Math.max(0, base.trafico - recupero) };
}

function sumar(horas: Horas): number {
  return ACTIVIDADES.reduce((total, a) => total + horas[a], 0);
}

function formato(valor: number): string {
  return `${valor.toLocaleString('es-PE', { maximumFractionDigits: 1 })} h`;
}

export function Simulador({ horas, onChange }: PropsSimulador) {
  // Horas con las que se montó: el restablecer vuelve aquí.
  const iniciales = useRef<Horas>({ ...horas });
  // Estado interno: tráfico sin descontar y recupero.
  const [base, setBase] = useState<Horas>(() => ({ ...horas }));
  const [recupero, setRecupero] = useState(0);

  const emitidas = aplicarRecupero(base, recupero);
  const restantes = HORAS_DIA - sumar(emitidas);

  function emitir(nuevaBase: Horas, nuevoRecupero: number) {
    setBase(nuevaBase);
    setRecupero(nuevoRecupero);
    onChange(aplicarRecupero(nuevaBase, nuevoRecupero));
  }

  function moverActividad(a: Actividad, valor: number) {
    const otras = sumar(emitidas) - emitidas[a];
    const libre = HORAS_DIA - otras;
    // El tope se calcula sobre las horas emitidas; en tráfico el recupero da margen extra.
    const tope = a === 'trafico' ? libre + recupero : libre;
    const nuevo = Math.max(0, Math.min(valor, tope));
    emitir({ ...base, [a]: nuevo }, recupero);
  }

  function moverRecupero(valor: number) {
    // Bajar el recupero sube el tráfico: no dejar que la suma pase de 24.
    const otras = sumar(emitidas) - emitidas.trafico;
    const minimo = Math.max(0, base.trafico - (HORAS_DIA - otras));
    emitir(base, Math.min(RECUPERO_MAX, Math.max(valor, minimo)));
  }

  return (
    <div className="sim">
      <p className={`sim-restantes${restantes === 0 ? ' sim-restantes--cero' : ''}`} aria-live="polite">
        <strong>{formato(restantes)}</strong> libres al día
      </p>

      <div className="sim-preajustes" role="group" aria-label="Preajustes">
        {PREAJUSTES.map((p) => (
          <button key={p.nombre} type="button" className="sim-boton" onClick={() => emitir({ ...p.horas }, 0)}>
            {p.nombre}
          </button>
        ))}
      </div>

      {ACTIVIDADES.map((a) => {
        const id = `sim-${a}`;
        return (
          <div key={a} className="sim-fila" style={{ '--sim-color': COLORES[a] } as CSSProperties}>
            <div className="sim-cabecera">
              <label htmlFor={id}>{ETIQUETAS[a]}</label>
              <output htmlFor={id}>
                {a === 'trafico' && recupero > 0
                  ? `${formato(base.trafico)} − ${formato(recupero)} = ${formato(emitidas.trafico)}`
                  : formato(base[a])}
              </output>
            </div>
            <input
              id={id}
              type="range"
              min={0}
              max={HORAS_DIA}
              step={PASO}
              value={base[a]}
              onChange={(e) => moverActividad(a, Number(e.target.value))}
            />
          </div>
        );
      })}

      <div className="sim-fila sim-fila--recupero" style={{ '--sim-color': COLORES.libre } as CSSProperties}>
        <div className="sim-cabecera">
          <label htmlFor="sim-recupero">Recupero (se descuenta de tráfico)</label>
          <output htmlFor="sim-recupero">{formato(recupero)}</output>
        </div>
        <input
          id="sim-recupero"
          type="range"
          min={0}
          max={RECUPERO_MAX}
          step={PASO}
          value={recupero}
          onChange={(e) => moverRecupero(Number(e.target.value))}
        />
      </div>

      <button
        type="button"
        className="sim-boton sim-restablecer"
        onClick={() => emitir({ ...iniciales.current }, 0)}
      >
        Restablecer
      </button>
    </div>
  );
}
