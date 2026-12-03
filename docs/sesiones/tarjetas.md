# Sesión: tarjetas

## Contexto
Estamos completando "Tu vida en semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú haces las tarjetas de tiempo libre; otras cinco sesiones hacen el cálculo, la cuadrícula, el simulador, el botón de compartir y las pruebas en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales.

## Archivos que puedes escribir
- Solo dentro de `src/tarjetas/` (puedes agregar archivos ahí, por ejemplo un CSS).

No edites ningún otro archivo.

## Qué recibes
- Un esqueleto en `src/tarjetas/Tarjetas.tsx` con la firma `Tarjetas({ libres }: { libres: number })`.
- `libres` es el número de semanas libres que quedan. `src/App.tsx` ya te lo pasa; mientras el motor no exista llega 0, así que prueba con valores simulados.
- Los colores en `src/colores.ts` (solo lectura).

## Qué entregas
El componente `Tarjetas` terminado, con la misma firma y exportación. Muestra tres tarjetas, redactadas en positivo (lo que sí cabe en ese tiempo, nunca lo que se pierde):
- Veranos: uno por cada 52 semanas libres.
- Mundiales de fútbol: uno cada 4 años de tiempo libre.
- Libros: 12 por año de tiempo libre.

Además:
- Números enteros, redondeados hacia abajo, con separador de miles.
- Con 0 semanas libres no se rompe ni muestra números negativos.
- Una columna a 360 px de ancho y tres columnas en laptop.

Sin librerías nuevas. Verifica con `npm run build` y míralo con `npm run dev`.

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
