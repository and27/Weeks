# Sesión: motor

## Contexto
Estamos completando "4.680 semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú implementas el cálculo; otras cinco sesiones hacen la cuadrícula, el simulador, las tarjetas, el botón de compartir y las pruebas en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales. No agregues dependencias.

## Archivos que puedes escribir
- Solo `src/motor/motor.ts`.

No edites ningún otro archivo. En particular, `src/types.ts` y `src/util/fecha.ts` están congelados.

## Qué recibes
- La interfaz `Motor` y los tipos de `src/types.ts`.
- `parseNacimiento` de `src/util/fecha.ts`, que convierte un `Nacimiento` en `Date`. Debes usarla para obtener la fecha de nacimiento; no la reimplementes ni la modifiques.
- Un esqueleto en `src/motor/motor.ts` que exporta `motor: Motor` con valores vacíos.

## Qué entregas
`src/motor/motor.ts` exportando `motor: Motor` con las cuatro funciones implementadas según las reglas de `SPEC.md`:
- `semanasVividas(n, hoy)`: regla 2.
- `fechaDeSemana(n, indice)`: regla 3.
- `repartir(restantes, horas)`: regla 4. Si la suma de horas supera 24, `motor.repartir` lanza `RangeError`.
- `construirCeldas(vividas, r)`: 4.680 celdas en este orden: vividas, sueño, trabajo, tráfico, celular, libres.

Mantén el nombre y la forma de la exportación: `src/App.tsx` ya la importa. Verifica con `npm run build`.

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
