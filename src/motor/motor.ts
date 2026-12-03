import type { Motor } from '../types';

// Esqueleto: la sesión "motor" lo implementa según SPEC.md.
export const motor: Motor = {
  semanasVividas: () => 0,
  fechaDeSemana: () => new Date(0),
  repartir: () => ({ sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 }),
  construirCeldas: () => [],
};
