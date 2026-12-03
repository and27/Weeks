# Sesión: revisora

## Contexto
Estamos completando "Tu vida en semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú escribes las pruebas de aceptación; otras sesiones hacen el cálculo, la cuadrícula y el simulador en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales.

## Archivos que puedes escribir
- Solo dentro de `tests/` (archivos `*.test.ts` o `*.test.tsx`).

No edites ningún otro archivo. No leas `src/motor/` ni `src/util/`: las pruebas salen de la especificación, no de la implementación.

## Qué recibes
- Los criterios de aceptación de `SPEC.md`.
- La interfaz `Motor` de `src/types.ts`. El código bajo prueba se importa así: `import { motor } from '../src/motor/motor'`.
- Vitest ya configurado con jsdom. `npm test` ejecuta todo lo que haya en `tests/`.

## Qué entregas
Pruebas con Vitest que cubran cada criterio de aceptación de `SPEC.md`, una por criterio como mínimo, con nombres que citen el criterio:
- Usa solo la interfaz pública `Motor`.
- "Una suma mayor a 24 horas se rechaza" significa que `motor.repartir` lanza `RangeError`.
- El criterio de los 360 px no se puede medir en jsdom: déjalo como `it.todo` de verificación manual.
- No ajustes una prueba para que pase: si falla, se reporta.

Ejecuta `npm test`. Si el motor aún no está implementado en tu rama, las pruebas fallarán; es lo esperado.

## Qué reportar al terminar
- Un resumen de 5 líneas: qué criterios cubriste, cuáles pruebas fallan y con qué valores (esperado y recibido).
- La lista de archivos tocados.
