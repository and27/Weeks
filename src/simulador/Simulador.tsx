import { useId, useState } from 'react';
import type { CSSProperties } from 'react';
import { COLORES, ETIQUETAS } from '../colores';
import type { Actividad, Horas } from '../types';
import './Simulador.css';

export type PropsSimulador = {
  horas: Horas;
  onChange: (horas: Horas) => void;
};

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];
const MAX_HORAS = 24;
const MAX_RECUPERO = 3;
const PASO = 0.5;

const numero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
const enHoras = (valor: number) => `${numero.format(valor)} h`;

const limitar = (valor: number, minimo: number, maximo: number) =>
  Math.min(Math.max(valor, minimo), maximo);

const traficoNeto = (bruto: number, recupero: number) => Math.max(0, bruto - recupero);

type PropsDeslizador = {
  etiqueta: string;
  valor: number;
  maximo: number;
  color: string;
  detalle?: string;
  onCambio: (valor: number) => void;
};

function Deslizador({ etiqueta, valor, maximo, color, detalle, onCambio }: PropsDeslizador) {
  const id = useId();
  const estilo = {
    '--sim-color': color,
    '--sim-avance': `${(limitar(valor, 0, maximo) / maximo) * 100}%`,
  } as CSSProperties;

  return (
    <div className="sim-fila" style={estilo}>
      <div className="sim-cabecera">
        <label className="sim-etiqueta" htmlFor={id}>
          <span className="sim-muestra" aria-hidden="true" />
          {etiqueta}
        </label>
        <output className="sim-valor" htmlFor={id}>
          {enHoras(valor)}
        </output>
      </div>
      <input
        id={id}
        className="sim-rango"
        type="range"
        min={0}
        max={maximo}
        step={PASO}
        value={valor}
        aria-valuetext={`${numero.format(valor)} horas`}
        onChange={(e) => onCambio(Number(e.target.value))}
      />
      {detalle && <p className="sim-detalle">{detalle}</p>}
    </div>
  );
}

export function Simulador({ horas, onChange }: PropsSimulador) {
  // El recupero y el tráfico "bruto" (antes de descontarlo) viven aquí:
  // hacia afuera solo sale el tráfico ya descontado.
  const [recupero, setRecupero] = useState(0);
  const [traficoBruto, setTraficoBruto] = useState(horas.trafico);

  // Si las horas cambian desde fuera, el bruto se reajusta a lo recibido.
  let bruto = traficoBruto;
  if (traficoNeto(bruto, recupero) !== horas.trafico) {
    bruto = horas.trafico + recupero;
    setTraficoBruto(bruto);
  }

  const suma = ACTIVIDADES.reduce((total, a) => total + horas[a], 0);
  const disponibles = Math.max(0, MAX_HORAS - suma);
  // Lo que pueden ocupar las demás actividades deja el tope de cada una.
  const tope = (a: Actividad) => Math.max(0, MAX_HORAS - (suma - horas[a]));

  function cambiarActividad(actividad: Actividad, pedido: number) {
    const valor = limitar(pedido, 0, tope(actividad));
    if (valor !== horas[actividad]) onChange({ ...horas, [actividad]: valor });
  }

  function cambiarTrafico(pedido: number) {
    // El tope aplica al tráfico ya descontado, así que el bruto puede pasarlo
    // en lo que el recupero devuelve.
    const nuevoBruto = limitar(pedido, 0, Math.min(MAX_HORAS, tope('trafico') + recupero));
    setTraficoBruto(nuevoBruto);
    const neto = traficoNeto(nuevoBruto, recupero);
    if (neto !== horas.trafico) onChange({ ...horas, trafico: neto });
  }

  function cambiarRecupero(pedido: number) {
    // Bajar el recupero devuelve horas al tráfico: no puede empujar la suma
    // por encima de 24.
    const minimo = Math.max(0, bruto - tope('trafico'));
    const nuevoRecupero = limitar(pedido, Math.min(minimo, MAX_RECUPERO), MAX_RECUPERO);
    setRecupero(nuevoRecupero);
    const neto = traficoNeto(bruto, nuevoRecupero);
    if (neto !== horas.trafico) onChange({ ...horas, trafico: neto });
  }

  const recuperadas = bruto - horas.trafico;

  return (
    <div className="sim">
      {ACTIVIDADES.map((actividad) =>
        actividad === 'trafico' ? (
          <Deslizador
            key={actividad}
            etiqueta={ETIQUETAS.trafico}
            valor={bruto}
            maximo={MAX_HORAS}
            color={COLORES.trafico}
            detalle={
              recupero > 0 ? `Con el recupero cuentan ${enHoras(horas.trafico)}.` : undefined
            }
            onCambio={cambiarTrafico}
          />
        ) : (
          <Deslizador
            key={actividad}
            etiqueta={ETIQUETAS[actividad]}
            valor={horas[actividad]}
            maximo={MAX_HORAS}
            color={COLORES[actividad]}
            onCambio={(valor) => cambiarActividad(actividad, valor)}
          />
        ),
      )}

      <div className="sim-recupero">
        <Deslizador
          etiqueta="Recupero"
          valor={recupero}
          maximo={MAX_RECUPERO}
          color={COLORES.libre}
          detalle={
            recuperadas > 0
              ? `Le quitas ${enHoras(recuperadas)} al día al tráfico.`
              : 'Horas al día que le quitas al tráfico.'
          }
          onCambio={cambiarRecupero}
        />
      </div>

      <p className={disponibles === 0 ? 'sim-suma sim-suma-llena' : 'sim-suma'} aria-live="polite">
        <span>
          Suma: <strong>{numero.format(suma)}</strong> de {MAX_HORAS} h
        </span>
        <span>
          {disponibles === 0 ? 'El día está completo' : `Libres: ${enHoras(disponibles)}`}
        </span>
      </p>
    </div>
  );
}
