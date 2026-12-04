import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { COLORES, ETIQUETAS, ORDEN_CELDAS } from '../colores';
import { TOTAL_SEMANAS } from '../types';
import type { Celda } from '../types';
import './cuadricula.css';

export type PropsCuadricula = {
  celdas: Celda[];
  /** Fecha en que empieza la semana `indice`. La entrega App a partir del motor. */
  fechaDeCelda?: (indice: number) => Date;
};

const COLUMNAS = 52;
const FILAS = TOTAL_SEMANAS / COLUMNAS; // 90
const ANCHO_EDADES = 22; // px de la columna de edades
const CELDA_MAXIMA = 11; // px; en laptop la cuadrícula no crece más
const CELDA_RESPALDO = 5; // px si no se puede medir el contenedor
const COLOR_VACIO = '#272c35'; // semana vivida aún no rellenada por la animación
const DURACION_MAXIMA = 2200; // ms

type Fase = 'espera' | 'animando' | 'lista';

function prefiereMenosMovimiento(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** "4680" → "4.680", como en el título de la app. */
function formatear(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fechaSegura(fechaDeCelda: PropsCuadricula['fechaDeCelda'], indice: number): string | null {
  if (!fechaDeCelda) return null;
  try {
    const fecha = fechaDeCelda(indice);
    if (!(fecha instanceof Date) || Number.isNaN(fecha.getTime())) return null;
    return fecha.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return null;
  }
}

export function Cuadricula({ celdas, fechaDeCelda }: PropsCuadricula) {
  const raizRef = useRef<HTMLDivElement>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const celdasRef = useRef(celdas);
  const progresoRef = useRef(0); // semanas vividas ya rellenadas por la animación

  const [ancho, setAncho] = useState(0);
  const [fase, setFase] = useState<Fase>(() => (prefiereMenosMovimiento() ? 'lista' : 'espera'));
  const [seleccion, setSeleccion] = useState<number | null>(null);

  const total = Math.min(celdas.length, TOTAL_SEMANAS);
  const celda =
    ancho > ANCHO_EDADES
      ? Math.min(CELDA_MAXIMA, (ancho - ANCHO_EDADES) / COLUMNAS)
      : CELDA_RESPALDO;
  const anchoGrilla = celda * COLUMNAS;
  const altoGrilla = celda * FILAS;

  // Primera celda que no es `vivida`: el marcador de "hoy".
  const hoy = useMemo(() => {
    const i = celdas.findIndex((c) => c !== 'vivida');
    return i === -1 || i >= TOTAL_SEMANAS ? null : i;
  }, [celdas]);

  const conteo = useMemo(() => {
    const c = Object.fromEntries(ORDEN_CELDAS.map((t) => [t, 0])) as Record<Celda, number>;
    for (let i = 0; i < total; i++) {
      const t = celdas[i];
      if (t in c) c[t]++;
    }
    return c;
  }, [celdas, total]);

  // Mide el ancho disponible.
  useLayoutEffect(() => {
    const raiz = raizRef.current;
    if (!raiz) return;
    const medir = () => setAncho(raiz.clientWidth);
    medir();
    if (typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(medir);
    ro.observe(raiz);
    return () => ro.disconnect();
  }, []);

  // Dibuja en el canvas: una pasada de 4.680 rectángulos, barata en cada cambio.
  const dibujar = () => {
    const lienzo = lienzoRef.current;
    if (!lienzo) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = lienzo.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(anchoGrilla * dpr);
    const h = Math.round(altoGrilla * dpr);
    if (lienzo.width !== w) lienzo.width = w;
    if (lienzo.height !== h) lienzo.height = h;
    ctx.clearRect(0, 0, w, h);

    const datos = celdasRef.current;
    const progreso = fase === 'lista' ? TOTAL_SEMANAS : progresoRef.current;
    const paso = celda * dpr;
    const hueco = Math.max(1, Math.round(paso * 0.18));
    for (let i = 0; i < TOTAL_SEMANAS; i++) {
      const tipo = i < datos.length ? datos[i] : undefined;
      let color = tipo ? (COLORES[tipo] ?? COLOR_VACIO) : COLOR_VACIO;
      if (tipo === 'vivida' && i >= progreso) color = COLOR_VACIO;
      const x0 = Math.round((i % COLUMNAS) * paso);
      const y0 = Math.round(Math.floor(i / COLUMNAS) * paso);
      const x1 = Math.round(((i % COLUMNAS) + 1) * paso) - hueco;
      const y1 = Math.round((Math.floor(i / COLUMNAS) + 1) * paso) - hueco;
      ctx.fillStyle = color;
      ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
    }
  };
  const dibujarRef = useRef(dibujar);

  // Recolorea en vivo: cada `celdas` nuevo solo redibuja, sin repetir la entrada.
  useLayoutEffect(() => {
    celdasRef.current = celdas;
    dibujarRef.current = dibujar;
    dibujar();
  });

  // La entrada arranca cuando hay datos y la cuadrícula está a la vista.
  const hayDatos = celdas.length > 0;
  useEffect(() => {
    if (fase !== 'espera' || !hayDatos) return;
    const raiz = raizRef.current;
    if (!raiz || typeof IntersectionObserver !== 'function') {
      setFase('animando');
      return;
    }
    const io = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) {
        io.disconnect();
        setFase('animando');
      }
    });
    io.observe(raiz);
    return () => io.disconnect();
  }, [fase, hayDatos]);

  // Llenado semana a semana, desde el nacimiento hasta hoy.
  useEffect(() => {
    if (fase !== 'animando') return;
    const vividas = () => {
      const i = celdasRef.current.findIndex((c) => c !== 'vivida');
      return i === -1 ? celdasRef.current.length : i;
    };
    const duracion = Math.min(DURACION_MAXIMA, 500 + vividas() * 0.6);
    const inicio = performance.now();
    let cuadro = 0;
    const avanzar = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / duracion);
      const suave = 1 - Math.pow(1 - t, 2); // frena al llegar a hoy
      progresoRef.current = Math.floor(vividas() * suave);
      dibujarRef.current();
      if (t < 1) cuadro = requestAnimationFrame(avanzar);
      else setFase('lista');
    };
    progresoRef.current = 0;
    cuadro = requestAnimationFrame(avanzar);
    return () => cancelAnimationFrame(cuadro);
  }, [fase]);

  const indiceEn = (e: PointerEvent<HTMLCanvasElement>): number | null => {
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return null;
    const col = Math.floor(((e.clientX - r.left) / r.width) * COLUMNAS);
    const fila = Math.floor(((e.clientY - r.top) / r.height) * FILAS);
    if (col < 0 || col >= COLUMNAS || fila < 0 || fila >= FILAS) return null;
    const i = fila * COLUMNAS + col;
    return i < total ? i : null;
  };

  const alTocar = (e: PointerEvent<HTMLCanvasElement>) => {
    const i = indiceEn(e);
    setSeleccion((actual) => (i === null || i === actual ? null : i));
  };

  const alTeclear = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (total === 0) return;
    const pasos: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -COLUMNAS,
      ArrowDown: COLUMNAS,
    };
    if (e.key === 'Escape') {
      setSeleccion(null);
      return;
    }
    const paso = pasos[e.key];
    if (paso === undefined) return;
    e.preventDefault();
    setSeleccion((actual) => {
      const base = actual ?? hoy ?? 0;
      if (actual === null) return base;
      return Math.max(0, Math.min(total - 1, base + paso));
    });
  };

  const seleccionValida = seleccion !== null && seleccion < total ? seleccion : null;
  const posicion = (i: number) => ({
    left: (i % COLUMNAS) * celda,
    top: Math.floor(i / COLUMNAS) * celda,
    width: celda,
    height: celda,
  });

  let detalle = 'Toca una semana para ver cuándo empieza.';
  if (total === 0) detalle = 'Aún no hay semanas que mostrar.';
  else if (seleccionValida !== null) {
    const edad = Math.floor(seleccionValida / COLUMNAS);
    const semana = (seleccionValida % COLUMNAS) + 1;
    const fecha = fechaSegura(fechaDeCelda, seleccionValida);
    const tipo = ETIQUETAS[celdas[seleccionValida]] ?? '';
    detalle =
      `Semana ${formatear(seleccionValida + 1)} · ${edad} ${edad === 1 ? 'año' : 'años'}, semana ${semana} de 52` +
      (fecha ? ` · empieza el ${fecha}` : '') +
      (tipo ? ` · ${tipo}` : '');
  }

  const resumen = ORDEN_CELDAS.filter((t) => conteo[t] > 0)
    .map((t) => `${ETIQUETAS[t]}: ${formatear(conteo[t])}`)
    .join(', ');

  return (
    <div className="cq" ref={raizRef}>
      <div className="cq-marco" style={{ width: ANCHO_EDADES + anchoGrilla }}>
        <div className="cq-edades" aria-hidden="true" style={{ height: altoGrilla }}>
          {Array.from({ length: FILAS / 10 }, (_, k) => (
            <span key={k} style={{ top: k * 10 * celda, lineHeight: `${celda}px` }}>
              {k * 10}
            </span>
          ))}
        </div>
        <div className="cq-grilla" style={{ width: anchoGrilla, height: altoGrilla }}>
          <canvas
            ref={lienzoRef}
            className="cq-lienzo"
            style={{ width: anchoGrilla, height: altoGrilla }}
            role="img"
            tabIndex={0}
            aria-label={`Tu vida en ${formatear(TOTAL_SEMANAS)} semanas, 52 por fila.${resumen ? ` ${resumen}.` : ''} Usa las flechas para recorrer las semanas.`}
            onPointerDown={alTocar}
            onKeyDown={alTeclear}
          />
          {fase === 'lista' && hoy !== null && (
            <span className="cq-hoy" style={posicion(hoy)} aria-hidden="true" />
          )}
          {seleccionValida !== null && (
            <span className="cq-seleccion" style={posicion(seleccionValida)} aria-hidden="true" />
          )}
        </div>
      </div>

      <p className="cq-detalle" aria-live="polite">
        {detalle}
      </p>

      <ul className="cq-leyenda">
        {ORDEN_CELDAS.map((t) => (
          <li key={t}>
            <span className="cq-muestra" style={{ background: COLORES[t] }} aria-hidden="true" />
            <span className="cq-etiqueta">{ETIQUETAS[t]}</span>
            <span className="cq-numero">{formatear(conteo[t])}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
