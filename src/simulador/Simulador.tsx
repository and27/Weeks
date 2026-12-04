import { useState } from 'react';
import type { CSSProperties } from 'react';
import { COLORES, ETIQUETAS } from '../colores';
import type { Actividad, Horas } from '../types';
import './simulador.css';

export type PropsSimulador = {
  horas: Horas;
  onChange: (horas: Horas) => void;
};

const HORAS_DIA = 24;
const PASO = 0.5;
const RECUPERO_MAX = 3;
const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

type Preajuste = { id: string; nombre: string; horas: Horas };

// Cada preajuste suma 24 horas o menos.
const PREAJUSTES: Preajuste[] = [
  { id: 'oficina', nombre: 'Oficina', horas: { sueno: 7, trabajo: 9, trafico: 2, celular: 3 } },
  { id: 'remoto', nombre: 'Remoto', horas: { sueno: 8, trabajo: 8, trafico: 0, celular: 4 } },
  { id: 'estudiante', nombre: 'Estudiante', horas: { sueno: 8, trabajo: 6, trafico: 1, celular: 5 } },
];

function sumar(horas: Horas): number {
  return ACTIVIDADES.reduce((total, a) => total + horas[a], 0);
}

function redondear(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/** Horas que se emiten: el tráfico ya lleva el recupero descontado, nunca menos de 0. */
function aplicarRecupero(base: Horas, recupero: number): Horas {
  return { ...base, trafico: redondear(Math.max(0, base.trafico - recupero)) };
}

/**
 * Fija `actividad` en `valor` sin dejar que la suma pase de 24.
 * Se limita con el tráfico sin descontar, así el recupero nunca puede
 * hacer que la suma pase de 24 al moverlo después.
 */
function fijarHora(base: Horas, actividad: Actividad, valor: number): Horas {
  const otras = sumar(base) - base[actividad];
  const tope = Math.max(0, HORAS_DIA - otras);
  return { ...base, [actividad]: redondear(Math.min(Math.max(0, valor), tope)) };
}

function formatear(horas: number): string {
  return `${horas.toLocaleString('es', { maximumFractionDigits: 2 })} h`;
}

export function Simulador({ horas, onChange }: PropsSimulador) {
  // Las horas con las que se montó: las usa el botón de restablecer.
  const [iniciales] = useState<Horas>(() => ({ ...horas }));
  // Horas sin descontar el recupero (el tráfico "bruto").
  const [base, setBase] = useState<Horas>(() => ({ ...horas }));
  const [recupero, setRecupero] = useState(0);

  const emitidas = aplicarRecupero(base, recupero);
  const restantes = redondear(HORAS_DIA - sumar(emitidas));

  function actualizar(nuevaBase: Horas, nuevoRecupero: number) {
    setBase(nuevaBase);
    setRecupero(nuevoRecupero);
    onChange(aplicarRecupero(nuevaBase, nuevoRecupero));
  }

  return (
    <div className="sim">
      <p className="sim-restantes" aria-live="polite">
        <span>Te quedan</span>
        <strong>{formatear(restantes)}</strong>
        <span>de 24 al día</span>
      </p>

      <div className="sim-preajustes" role="group" aria-label="Preajustes">
        {PREAJUSTES.map((p) => (
          <button
            key={p.id}
            type="button"
            className="sim-boton-secundario"
            onClick={() => actualizar({ ...p.horas }, recupero)}
          >
            {p.nombre}
          </button>
        ))}
      </div>

      <div className="sim-deslizadores">
        {ACTIVIDADES.map((a) => {
          const tope = HORAS_DIA - (sumar(base) - base[a]);
          const valor = base[a];
          const texto =
            a === 'trafico' && recupero > 0
              ? `${formatear(emitidas.trafico)} (de ${formatear(valor)})`
              : formatear(valor);
          return (
            <Deslizador
              key={a}
              id={`sim-${a}`}
              etiqueta={ETIQUETAS[a]}
              color={COLORES[a]}
              valor={valor}
              max={HORAS_DIA}
              tope={tope}
              texto={texto}
              onInput={(v) => actualizar(fijarHora(base, a, v), recupero)}
            />
          );
        })}
      </div>

      <div className="sim-recupero">
        <Deslizador
          id="sim-recupero"
          etiqueta="Recupero"
          ayuda="Horas que le quitas al tráfico"
          color={COLORES.libre}
          valor={recupero}
          max={RECUPERO_MAX}
          tope={RECUPERO_MAX}
          texto={formatear(recupero)}
          onInput={(v) => actualizar(base, Math.min(Math.max(0, v), RECUPERO_MAX))}
        />
      </div>

      <button
        type="button"
        className="sim-boton-secundario sim-restablecer"
        onClick={() => actualizar({ ...iniciales }, 0)}
      >
        Restablecer
      </button>
    </div>
  );
}

type PropsDeslizador = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  color: string;
  valor: number;
  max: number;
  /** Valor máximo permitido ahora (el resto de la pista no se puede alcanzar). */
  tope: number;
  texto: string;
  onInput: (valor: number) => void;
};

function Deslizador({ id, etiqueta, ayuda, color, valor, max, tope, texto, onInput }: PropsDeslizador) {
  const lleno = (valor / max) * 100;
  const limite = (Math.max(valor, tope) / max) * 100;
  const estilo = {
    '--sim-color': color,
    '--sim-lleno': `${lleno}%`,
    '--sim-limite': `${limite}%`,
  } as CSSProperties;

  return (
    <div className="sim-fila" style={estilo}>
      <div className="sim-cabecera">
        <label htmlFor={id} className="sim-etiqueta">
          <span className="sim-punto" aria-hidden="true" />
          {etiqueta}
        </label>
        <output htmlFor={id} className="sim-valor">
          {texto}
        </output>
      </div>
      {ayuda && <p className="sim-ayuda">{ayuda}</p>}
      <input
        id={id}
        type="range"
        className="sim-rango"
        min={0}
        max={max}
        step={PASO}
        value={valor}
        aria-valuetext={texto}
        // En React, onChange de un range se dispara en cada movimiento (evento input).
        onChange={(e) => onInput(Number(e.currentTarget.value))}
      />
    </div>
  );
}
