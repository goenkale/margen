# Margen · Crónicas de Wall Street

Juego de estrategia financiera para una persona. Dirige un fondo vecinal en Nueva York y decide cada enero qué financiar y cómo invertir el resto. Para ganar hay que mantener 100.000 dólares de poder adquisitivo inicial y alcanzar un promedio de dos puntos de impacto por año.

## Partidas

- Histórica permite seleccionar el año inicial. Al azar y A ciegas sortean una ventana de 6, 8 o 12 años consecutivos entre 1928 y 2025.
- El modo a ciegas oculta las fechas y las crónicas específicas hasta el balance final. La serie se incluye en el cliente y el modo está pensado para practicar de buena fe.
- Elige seis dígitos en Semilla. Con el mismo modo, duración y año inicial cuando proceda, la partida tendrá el mismo barrio, proyectos, costes y retos. Los modos Al azar y A ciegas comparten el sorteo.
- El planificador calcula por bisección la rentabilidad real constante necesaria para cubrir los pagos programados y el objetivo final. Los escenarios de Ensayar son ficticios.
- Una partida en curso, las últimas veinte fichas de resultados y la preferencia de sonido se guardan en localStorage del navegador. La música se inicia al interactuar. No hay cuentas de jugador ni métricas remotas.

## Método y datos

- [NYU Stern, Aswath Damodaran](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html). Tabla actualizada en enero de 2026. Rendimientos anuales de grandes compañías con dividendos, decil de pequeñas compañías, bono del Tesoro a diez años y tipo medio de las letras a tres meses. Se usan los valores publicados con dos decimales. Puede haber pequeñas diferencias frente a los acumulados calculados con mayor precisión.
- [BLS vía FRED, CPIAUCNS](https://fred.stlouisfed.org/series/CPIAUCNS). Se toma el IPC urbano de diciembre sin ajuste estacional, desde diciembre de 1927.
- [FRED, USREC](https://fred.stlouisfed.org/series/USREC). Suma de meses en recesión según la convención del mes posterior al máximo hasta el mínimo. Solo se muestra en las crónicas de cierre y el archivo.
- Las fichas de Fuentes incluyen las lecturas sobre historia financiera y riesgos. Las ilustraciones y las historias vecinales son originales y ficticias.

Cada proyecto se paga antes de invertir y su coste se indexa al IPC del cierre anterior. La ayuda del mecenas cubre el 30 % si se responde correctamente. El saldo nominal final es el capital invertido multiplicado por uno más la rentabilidad ponderada. El saldo real se expresa en dólares del diciembre previo a la primera decisión. Se comparan carteras reequilibradas anualmente con los mismos flujos. No se simulan comisiones, impuestos, liquidez intranual ni restricciones de contratación históricas. Las clases de activos son referencias, incluidas las series retrospectivas anteriores al lanzamiento del S&P 500.

## Ejecución y comprobaciones

El juego es estático y no necesita compilarse. Abre `dist/index.html` con sus recursos en la misma carpeta o sirve `dist` desde un servidor web estático. Usa `node pruebas.cjs` para verificar las series, los pesos, el planificador, las comparaciones de rentabilidad, la generación por semilla y las condiciones de victoria.


## GitHub Pages

[Abre Margen](https://goenkale.github.io/margen/). Pages publica automáticamente desde `main` y la carpeta raíz. El punto de entrada usa los recursos originales de `dist/`; `.nojekyll` permite servirlos directamente. El workflow de GitHub Actions comprueba el motor con `node pruebas.cjs`.
