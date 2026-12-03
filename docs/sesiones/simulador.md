# Sesión: simulador

## Contexto
Estamos completando "4.680 semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú haces los deslizadores de horas; otras cinco sesiones hacen el cálculo, la cuadrícula, las tarjetas, el botón de compartir y las pruebas en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales. No agregues dependencias.

## Archivos que puedes escribir
- Solo dentro de `src/simulador/` (puedes agregar archivos ahí, por ejemplo un CSS).

No edites ningún otro archivo.

## Qué recibes
- Los tipos `Horas` y `Actividad` de `src/types.ts`.
- Los colores y etiquetas por actividad en `src/colores.ts` (solo lectura).
- Un esqueleto en `src/simulador/Simulador.tsx` con la firma `Simulador({ horas, onChange }: PropsSimulador)`.
- `src/App.tsx` ya guarda el estado de `Horas` y te lo pasa; tú no lo editas.

## Qué entregas
El componente `Simulador` terminado, con la misma firma y exportación:
- Cuatro deslizadores de horas al día: sueño, trabajo, tráfico y celular.
- Un deslizador "recupero" de 0 a 3 horas que se descuenta de tráfico. Es estado interno del simulador: las `Horas` que emites ya llevan el tráfico con el recupero descontado (nunca menos de 0).
- Impide que la suma de horas pase de 24.
- Horas restantes del día siempre visibles.
- Tres preajustes de un toque: "oficina", "remoto" y "estudiante", cada uno con una suma de 24 horas o menos.
- Botón de restablecer: vuelve a las horas con las que se montó el componente y deja el recupero en 0.
- Emite `Horas` con `onChange` en tiempo real, mientras se mueve el deslizador y no al soltarlo; también al aplicar un preajuste o restablecer.
- Cada deslizador muestra su etiqueta y su valor, y se puede usar con el dedo a 360 px de ancho.

Sin librerías nuevas. Verifica con `npm run build` y míralo con `npm run dev`.

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
