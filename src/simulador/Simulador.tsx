import type { Horas } from '../types';

export type PropsSimulador = {
  horas: Horas;
  onChange: (horas: Horas) => void;
};

// Esqueleto: la sesión "simulador" lo implementa según SPEC.md.
export function Simulador({ horas, onChange }: PropsSimulador) {
  void horas;
  void onChange;
  return <p className="pendiente">Simulador pendiente</p>;
}
