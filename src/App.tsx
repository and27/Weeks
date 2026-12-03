import { useEffect, useMemo, useState } from 'react';
import { Compartir } from './compartir/Compartir';
import { Cuadricula } from './cuadricula/Cuadricula';
import { motor } from './motor/motor';
import { Simulador } from './simulador/Simulador';
import { Tarjetas } from './tarjetas/Tarjetas';
import { TOTAL_SEMANAS } from './types';
import type { Actividad, Celda, Horas, Nacimiento, Reparto } from './types';

// Contrato de Tarjetas y Compartir: App los llama con estas props y con ninguna otra.
export type PropsTarjetas = {
  /** Semanas libres que quedan: `reparto.libre`. */
  libres: Reparto['libre'];
};

export type PropsCompartir = {
  /** Las 4.680 celdas, en el mismo orden que la cuadrícula. */
  celdas: Celda[];
  /** Semanas vividas. */
  vividas: number;
  /** Semanas libres que quedan: `reparto.libre`. */
  libres: Reparto['libre'];
};

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const HORAS_INICIALES: Horas = { sueno: 8, trabajo: 8, trafico: 2, celular: 3 };

// El enlace solo lleva los deslizadores (regla 6): nunca el nacimiento.
const CLAVES: Record<Actividad, string> = {
  sueno: 's',
  trabajo: 't',
  trafico: 'f',
  celular: 'c',
};
const ACTIVIDADES = Object.keys(CLAVES) as Actividad[];

function leerHoras(hash: string): Horas {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const horas = { ...HORAS_INICIALES };
  for (const a of ACTIVIDADES) {
    const crudo = params.get(CLAVES[a]);
    if (crudo === null) continue;
    const valor = Number(crudo);
    if (!Number.isFinite(valor) || valor < 0 || valor > 24) return HORAS_INICIALES;
    horas[a] = valor;
  }
  const suma = ACTIVIDADES.reduce((total, a) => total + horas[a], 0);
  return suma > 24 ? HORAS_INICIALES : horas;
}

function escribirHoras(horas: Horas): string {
  const params = new URLSearchParams();
  for (const a of ACTIVIDADES) params.set(CLAVES[a], String(horas[a]));
  return `#${params.toString()}`;
}

export default function App() {
  const [hoy] = useState(() => new Date());
  const [nacimiento, setNacimiento] = useState<Nacimiento>({
    anio: hoy.getFullYear() - 30,
    mes: 1,
  });
  const [horas, setHoras] = useState<Horas>(() => leerHoras(window.location.hash));

  useEffect(() => {
    window.history.replaceState(null, '', escribirHoras(horas));
  }, [horas]);

  const anios = useMemo(() => {
    const ultimo = hoy.getFullYear();
    return Array.from({ length: 91 }, (_, i) => ultimo - i);
  }, [hoy]);

  const vividas = motor.semanasVividas(nacimiento, hoy);
  const reparto = motor.repartir(TOTAL_SEMANAS - vividas, horas);
  const celdas = motor.construirCeldas(vividas, reparto);

  return (
    <main>
      <header>
        <h1>4.680 semanas</h1>
        <p>90 años de 52 semanas: 4.680 celdas. Mira en qué se van y cuántas quedan para ti.</p>
      </header>

      <section className="nacimiento">
        <h2>¿Cuándo naciste?</h2>
        <div className="selectores">
          <label>
            Mes
            <select
              value={nacimiento.mes}
              onChange={(e) => setNacimiento({ ...nacimiento, mes: Number(e.target.value) })}
            >
              {MESES.map((nombre, i) => (
                <option key={nombre} value={i + 1}>
                  {nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Año
            <select
              value={nacimiento.anio}
              onChange={(e) => setNacimiento({ ...nacimiento, anio: Number(e.target.value) })}
            >
              {anios.map((anio) => (
                <option key={anio} value={anio}>
                  {anio}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="nota">Nada se envía ni se guarda. Todo ocurre en tu dispositivo.</p>
      </section>

      <section className="simulador">
        <h2>Tus horas al día</h2>
        <Simulador horas={horas} onChange={setHoras} />
      </section>

      <section className="cuadricula">
        <Cuadricula
          celdas={celdas}
          fechaDeCelda={(indice) => motor.fechaDeSemana(nacimiento, indice)}
        />
      </section>

      <Tarjetas libres={reparto.libre} />

      <Compartir celdas={celdas} vividas={vividas} libres={reparto.libre} />
    </main>
  );
}
