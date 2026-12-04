# El mate que te debo · landing del QR (Yerba Mate Romance)

Landing de la campaña (TIF Publicidad, UADE). Es a donde lleva el QR de los streamings, el Kiosco itinerante y las islas "Buzón Romance".

- `index.html`: todo el sitio (HTML + CSS + JS, sin dependencias ni build).
- `assets/`: logo, paquetes y tipografías (Montserrat, Caveat).

## Cómo funciona la carta
No hay servidor. La postal se guarda dentro del link (`#carta=...`): quien la recibe abre el link y ve el sobre con su nombre. Por eso el QR y los links solo sirven con la página publicada (GitHub Pages, Vercel, etc.).

## Para editar
- Supermercados y links de compra: sección `#donde` de `index.html`.
- Productos: sección `#productos`.
- Frases de "No sé cómo arrancar": array `arranques` en el script.
