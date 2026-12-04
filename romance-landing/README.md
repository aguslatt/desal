# El mate que te debo · landing del QR

Landing de la campaña «El mate que te debo» (Yerba Mate Romance, TIF Publicidad UADE). Es el destino del QR de los streamings, las islas BTL y el Kiosco Romance.

Sitio estático, sin backend ni build: se sirve la carpeta tal cual (Vercel, Netlify, GitHub Pages).

## Qué tiene

- **Hero**: el sillón de las gráficas, vacío; al bajar se llena con las parejas de la campaña y cambian titular y bajadas (textos del key visual).
- **La cuenta**: nombre + tiempo sin verse imprimen un ticket con todo lo que se perdieron. Se comparte como imagen.
- **La acción**: recorrido horizontal por la mecánica (postal, muestra de 100 g, entrega) y dónde hay un Buzón Romance.
- **Estudio de postales**: postal 3D con vista previa en vivo, 5 diseños, 4 estampillas, redactor automático por vínculo y tono, fecha y lugar.
- **Envío**: link por WhatsApp, copiar link, QR, imagen para historias, agendar (Google Calendar / .ics), compartir nativo.
- **Recepción**: quien abre el link ve el sobre, lee la postal y responde (acepta, propone otro día, agenda).
- **Mis deudas**: libreta local (localStorage) para marcar deudas pagadas.
- **Yerbas**: las 5 variedades con selector animado y calculadora de ronda.
- **Excusas vencidas**: un muro de excusas para tachar con un toque hasta quedarse sin ninguna.
- **El plan**: tragamonedas que sortea cuándo, dónde y con qué; se puede trabar cada rodillo y cargar el plan en la postal.
- **Dónde conseguirla**: estado de las islas (cuenta regresiva al 5/4/2027, miércoles y jueves), Coto, Jumbo y compra online.
- Sonido opcional, cursor propio en desktop, scroll suave, respeto de `prefers-reduced-motion`.

## Cómo funciona la postal

La postal viaja codificada en el hash de la URL (`#carta=...`), así que no se guarda nada en ningún servidor.

## Estructura

- `index.html`: contenido y estructura.
- `assets/style.css`: estilos.
- `assets/app.js`: toda la interacción.
- `assets/vendor/`: GSAP + ScrollTrigger, Lenis, qrcode-generator.
- `assets/fonts/`: Montserrat (local). Es la única tipografía en uso.
- `assets/sillon-*.jpg`, `assets/kiosco.jpg`: fotos de las gráficas de la campaña (sin los textos encima).
- `assets/logo-verde.png`, `assets/logo-blanco.png`: logotipo en los colores del key visual.

## Probar

```bash
python3 -m http.server 8765
```

## Look

Sigue el key visual: fondo cálido de estudio, titulares en rojo (Montserrat Black), bajadas en verde (Montserrat Light), fotos del sillón y rojo pleno para la acción de calle.

## Pendiente de datos reales

- Listado de las 70 sucursales adheridas (hoy: Coto y Jumbo con link a la más cercana).
- Links de producto definitivos en Rappi, PedidosYa y Mercado Libre.
- Textos de cada variedad validados por la marca.

Proyecto académico. No es un sitio oficial de Yerba Mate Romance ni de Gerula S.A.
