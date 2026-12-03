import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { COLORES, ETIQUETAS, ORDEN_CELDAS } from '../colores';
import { TOTAL_SEMANAS } from '../types';
import type { Celda } from '../types';
import './Cuadricula.css';

export type PropsCuadricula = {
  celdas: Celda[];
  /** Fecha en que empieza la semana `indice`. La entrega App a partir del motor. */
  fechaDeCelda?: (indice: number) => Date;
};

const POR_FILA = 52;
const FILAS = TOTAL_SEMANAS / POR_FILA; // 90
const DECADAS = Array.from({ length: Math.ceil(FILAS / 10) }, (_, i) => i * 10);

/** Duración del llenado de las semanas vividas, en ms. Nunca más de 2,2 s. */
function duracionLlenado(vividas: number): number {
  return vividas <= 0 ? 0 : Math.min(2200, 400 + vividas * 0.9);
}

function prefiereMenosMovimiento(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** 4680 → "4.680" sin depender del locale del navegador. */
function formatear(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

const FORMATO_FECHA = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function fechaSegura(fn: PropsCuadricula['fechaDeCelda'], indice: number): string | null {
  if (typeof fn !== 'function') return null;
  try {
    const fecha = fn(indice);
    if (!(fecha instanceof Date) || Number.isNaN(fecha.getTime())) return null;
    return FORMATO_FECHA.format(fecha);
  } catch {
    return null;
  }
}

// Variables CSS con los colores de src/colores.ts (se importan, no se copian).
const VARIABLES_COLOR = Object.fromEntries(
  ORDEN_CELDAS.map((tipo) => [`--c-${tipo}`, COLORES[tipo]]),
) as CSSProperties;

const SIN_CELDAS: Celda[] = [];

type Fase = 'espera' | 'entrando' | 'lista';

export function Cuadricula({ celdas, fechaDeCelda }: PropsCuadricula) {
  const lista = Array.isArray(celdas) ? celdas : SIN_CELDAS;
  const total = Math.min(lista.length, TOTAL_SEMANAS);
  const hayDatos = total > 0;

  const vividas = useMemo(() => {
    let n = 0;
    while (n < total && lista[n] === 'vivida') n++;
    return n;
  }, [lista, total]);

  // "Hoy": la primera celda que no es `vivida`.
  const hoy = useMemo(() => {
    for (let i = 0; i < total; i++) if (lista[i] !== 'vivida') return i;
    return -1;
  }, [lista, total]);

  const conteo = useMemo(() => {
    const c = Object.fromEntries(ORDEN_CELDAS.map((t) => [t, 0])) as Record<Celda, number>;
    for (let i = 0; i < total; i++) {
      const tipo = lista[i];
      if (tipo in c) c[tipo]++;
    }
    return c;
  }, [lista, total]);

  // La animación de entrada se juega una sola vez: cuando llegan datos por primera vez.
  const [fase, setFase] = useState<Fase>(hayDatos ? 'entrando' : 'espera');
  const [duracion, setDuracion] = useState(() => duracionLlenado(vividas));
  if (fase === 'espera' && hayDatos) {
    setFase('entrando');
    setDuracion(duracionLlenado(vividas));
  }

  useEffect(() => {
    if (fase !== 'entrando') return;
    const espera = prefiereMenosMovimiento() ? 0 : duracion + 700;
    const t = window.setTimeout(() => setFase('lista'), espera);
    return () => window.clearTimeout(t);
  }, [fase, duracion]);

  const [elegida, setElegida] = useState<number | null>(null);
  const seleccion = elegida !== null && elegida < TOTAL_SEMANAS ? elegida : null;

  function elegirDesdeEvento(e: MouseEvent<HTMLDivElement>) {
    const objetivo = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (!objetivo) return;
    const i = Number(objetivo.dataset.i);
    if (Number.isInteger(i)) setElegida((prev) => (prev === i ? null : i));
  }

  function moverConTeclado(e: KeyboardEvent<HTMLDivElement>) {
    const pasos: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: POR_FILA,
      ArrowUp: -POR_FILA,
    };
    if (e.key === 'Escape') {
      setElegida(null);
      return;
    }
    const paso = pasos[e.key];
    if (paso === undefined) return;
    e.preventDefault();
    setElegida((prev) => {
      const base = prev ?? (hoy >= 0 ? hoy : 0);
      if (prev === null) return base;
      return Math.max(0, Math.min(TOTAL_SEMANAS - 1, base + paso));
    });
  }

  // Siempre se dibujan las 4.680 casillas; sin datos quedan vacías.
  const casillas = useMemo(() => {
    const out = new Array(TOTAL_SEMANAS);
    for (let i = 0; i < TOTAL_SEMANAS; i++) {
      const tipo = i < total ? lista[i] : undefined;
      let clase = tipo ? `celda celda--${tipo}` : 'celda celda--vacia';
      if (i === hoy) clase += ' celda--hoy';
      if (i === seleccion) clase += ' celda--elegida';
      out[i] = <span key={i} className={clase} data-i={i} style={{ '--i': i } as CSSProperties} />;
    }
    return out;
  }, [lista, total, hoy, seleccion]);

  const estilo = {
    ...VARIABLES_COLOR,
    '--llenado': `${duracion}ms`,
    '--paso': `${vividas > 0 ? duracion / vividas : 0}ms`,
  } as CSSProperties;

  let detalle: ReactNode = 'Toca una semana para ver su fecha.';
  if (seleccion !== null) {
    const tipo = seleccion < total ? lista[seleccion] : undefined;
    const fecha = fechaSegura(fechaDeCelda, seleccion);
    const edad = Math.floor(seleccion / POR_FILA);
    detalle = (
      <>
        <strong>Semana {formatear(seleccion + 1)}</strong>
        {' · '}
        {edad} {edad === 1 ? 'año' : 'años'}
        {fecha && <> · empieza el {fecha}</>}
        {tipo && (
          <>
            {' · '}
            <span className="cuadricula__punto" style={{ background: COLORES[tipo] }} />
            {ETIQUETAS[tipo]}
          </>
        )}
      </>
    );
  }

  return (
    <div className={`cuadricula__marco cuadricula--${fase}`} style={estilo}>
      <h2>Tu vida en semanas</h2>

      <ul className="cuadricula__leyenda" aria-label="Semanas por tipo">
        {ORDEN_CELDAS.map((tipo) => (
          <li key={tipo}>
            <span className="cuadricula__punto" style={{ background: COLORES[tipo] }} />
            <span>{ETIQUETAS[tipo]}</span>
            <strong>{formatear(conteo[tipo])}</strong>
          </li>
        ))}
      </ul>

      <div className="cuadricula__cuerpo">
        <div className="cuadricula__edades" aria-hidden="true">
          {DECADAS.map((edad) => (
            <span key={edad} style={{ gridRow: edad + 1 }}>
              {edad}
            </span>
          ))}
        </div>
        <div
          className="cuadricula__celdas"
          role="img"
          tabIndex={0}
          aria-label={
            hayDatos
              ? `Cuadrícula de ${formatear(TOTAL_SEMANAS)} semanas, 52 por fila: ${ORDEN_CELDAS.map(
                  (t) => `${ETIQUETAS[t]} ${formatear(conteo[t])}`,
                ).join(', ')}. Usa las flechas para recorrer las semanas.`
              : 'Cuadrícula de semanas, sin datos todavía.'
          }
          onClick={elegirDesdeEvento}
          onKeyDown={moverConTeclado}
        >
          {casillas}
        </div>
      </div>

      <p className="cuadricula__detalle" aria-live="polite">
        {detalle}
      </p>
    </div>
  );
}
