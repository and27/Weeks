# Sesión: cuadrícula

## Contexto
Estamos completando "Tu vida en semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú dibujas la cuadrícula; otras cinco sesiones hacen el cálculo, el simulador, las tarjetas, el botón de compartir y las pruebas en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales.

## Archivos que puedes escribir
- Solo dentro de `src/cuadricula/` (puedes agregar archivos ahí, por ejemplo un CSS o datos simulados).

No edites ningún otro archivo.

## Qué recibes
- El tipo `Celda` de `src/types.ts`.
- Los colores y etiquetas por tipo de celda en `src/colores.ts` (solo lectura: impórtalos, no los copies).
- Un esqueleto en `src/cuadricula/Cuadricula.tsx` con la firma `Cuadricula({ celdas, fechaDeCelda }: PropsCuadricula)`. `src/App.tsx` ya te pasa `fechaDeCelda(indice)`, que devuelve la fecha en que empieza esa semana.
- El motor todavía no existe: trabaja con datos simulados que generes dentro de `src/cuadricula/`.

## Qué entregas
El componente `Cuadricula` terminado, con la misma firma y exportación:
- Dibuja las 4.680 celdas, 52 por fila (90 filas, una por año de edad).
- Un color por tipo de celda.
- Edades marcadas cada 10 años al costado (0, 10, 20… 80).
- Relleno animado fila por fila al entrar, respetando `prefers-reduced-motion`.
- Marcador visible de "hoy": la primera celda que no es `vivida`.
- Leyenda con el número de semanas de cada color.
- Al tocar una celda, muestra su fecha usando `fechaDeCelda`. Si `fechaDeCelda` no llega, no muestra fecha y no se rompe.
- Se ve completa, sin desplazamiento horizontal, a 360 px de ancho; también se ve bien en laptop.
- Si `celdas` llega vacío, no se rompe.

Sin librerías nuevas. Verifica con `npm run build` y míralo con `npm run dev`.

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
