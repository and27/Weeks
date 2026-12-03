# 4.680 semanas — especificación

Una vida son 90 años de 52 semanas: 4.680 celdas, una fila por año de edad.

## Entradas
- Mes y año de nacimiento (dos selectores; sin día, sin nombre).
- Cuatro deslizadores de horas al día: sueño, trabajo, tráfico, celular.
- Un deslizador "recupero" de 0 a 3 horas, que se descuenta de tráfico.

## Salidas
- Lista de 4.680 celdas: `vivida`, una actividad o `libre`.
- Contadores: semanas vividas, por actividad, libres y recuperadas.

## Reglas
1. El nacimiento es el día 1 del mes elegido, en la hora local del usuario.
2. Semanas vividas = años cumplidos × 52 + semanas completas desde el último
   aniversario (máximo 51). Nunca menos de 0 ni más de 4.680.
3. La semana `i` empieza en: aniversario número `floor(i / 52)` más
   `(i % 52) × 7` días.
4. Semanas de una actividad = parte entera de restantes × horas / 24.
   Las libres son el resto.
5. La suma de horas no puede pasar de 24; los deslizadores lo impiden.
6. Nada se envía ni se guarda. El enlace solo lleva los deslizadores.
7. Sin audio, sin texto libre, sin red después de cargar.

## Criterios de aceptación (zona horaria America/Lima)
- La semana 0 empieza el día 1 del mes de nacimiento, hora local.
  Ejemplo: nacido en enero de 1990.
- Nacido este mes: 0 semanas vividas. Nacido hace un año exacto: 52.
- Vividas + actividades + libres = 4.680 siempre.
- 24 horas en una actividad dejan 0 libres; 0 horas en todo deja todo libre.
- Una suma mayor a 24 horas se rechaza. Si la suma de horas supera 24, `motor.repartir` lanza `RangeError`.
- La cuadrícula se ve completa, sin desplazamiento horizontal, a 360 px.
