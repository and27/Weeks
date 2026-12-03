# Sesión: compartir

## Contexto
Estamos completando "Tu vida en semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú haces el botón que descarga la imagen; otras cinco sesiones hacen el cálculo, la cuadrícula, el simulador, las tarjetas y las pruebas en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales.

## Archivos que puedes escribir
- Solo dentro de `src/compartir/` (puedes agregar archivos ahí, por ejemplo un CSS).

No edites ningún otro archivo.

## Qué recibes
- Un esqueleto en `src/compartir/Compartir.tsx` con la firma `Compartir({ celdas }: { celdas: Celda[] })`.
- `src/App.tsx` ya te pasa `celdas`; mientras el motor no exista llega vacío, así que prueba con datos simulados.
- Los colores y etiquetas por tipo de celda en `src/colores.ts` (solo lectura: impórtalos, no los copies).

## Qué entregas
El componente `Compartir` terminado, con la misma firma y exportación:
- Un botón que dibuja la cuadrícula en un `<canvas>` (4.680 celdas, 52 por fila, un color por tipo) y descarga un PNG.
- La imagen lleva un título y una leyenda de colores.
- La imagen nunca incluye la fecha de nacimiento: el componente solo recibe `celdas` y no debe pedir ni leer nada más.
- Todo ocurre en el navegador: sin red, sin subir la imagen a ningún lado.
- Si `celdas` llega vacío, no se rompe.
- Una nota breve junto al botón aclara que la imagen no incluye la fecha de nacimiento.

Sin librerías nuevas. Verifica con `npm run build` y pruébalo con `npm run dev`.

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
