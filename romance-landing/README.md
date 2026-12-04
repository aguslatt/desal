# El mate que te debo · landing del QR

Landing de la campaña «El mate que te debo» (Yerba Mate Romance, TIF Publicidad UADE). Es el destino del QR de los streamings, las islas BTL y el Kiosco Romance.

Sitio estático, sin backend ni build: se sirve la carpeta tal cual (Vercel, Netlify, GitHub Pages).

## Qué tiene

- **Hero interactivo**: partículas de yerba que escriben las excusas de siempre y terminan en «Te debo un mate». Reaccionan al cursor y al toque.
- **La cuenta**: nombre + tiempo sin verse imprimen un ticket con todo lo que se perdieron. Se comparte como imagen.
- **La acción**: recorrido horizontal por la mecánica (postal, muestra de 100 g, entrega) y dónde hay un Buzón Romance.
- **Estudio de postales**: postal 3D con vista previa en vivo, 5 diseños, 4 estampillas, redactor automático por vínculo y tono, fecha y lugar.
- **Envío**: link por WhatsApp, copiar link, QR, imagen para historias, agendar (Google Calendar / .ics), compartir nativo.
- **Recepción**: quien abre el link ve el sobre, lee la postal y responde (acepta, propone otro día, agenda).
- **Mis deudas**: libreta local (localStorage) para marcar deudas pagadas.
- **Yerbas**: las 5 variedades con selector animado y calculadora de ronda.
- **Juego**: cebá el mate perfecto (temperatura + nivel), con racha guardada.
- **Dónde conseguirla**: estado de las islas (cuenta regresiva al 5/4/2027, miércoles y jueves), Coto, Jumbo y compra online.
- Sonido opcional, cursor propio en desktop, scroll suave, respeto de `prefers-reduced-motion`.

## Cómo funciona la postal

La postal viaja codificada en el hash de la URL (`#carta=...`), así que no se guarda nada en ningún servidor.

## Estructura

- `index.html`: contenido y estructura.
- `assets/style.css`: estilos.
- `assets/app.js`: toda la interacción.
- `assets/vendor/`: GSAP + ScrollTrigger, Lenis, qrcode-generator.
- `assets/fonts/`: Montserrat, Instrument Serif, DM Mono (locales).

## Probar

```bash
python3 -m http.server 8765
```

## Pendiente de datos reales

- Listado de las 70 sucursales adheridas (hoy: Coto y Jumbo con link a la más cercana).
- Links de producto definitivos en Rappi, PedidosYa y Mercado Libre.
- Textos de cada variedad validados por la marca.

Proyecto académico. No es un sitio oficial de Yerba Mate Romance ni de Gerula S.A.
