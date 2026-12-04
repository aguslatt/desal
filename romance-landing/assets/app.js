/* El mate que te debo · Yerba Mate Romance — landing del QR */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const nf = new Intl.NumberFormat('es-AR');
  const limpio = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000B-\u001F]/g, '').trim().slice(0, n);
  const seguro = (nombre, fn) => { try { fn(); } catch (e) { console.error('[' + nombre + ']', e); } };
  const hashNum = t => String([...String(t)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9000, 7) + 1000);
  const hasGsap = !!window.gsap;
  if (!hasGsap) document.documentElement.classList.add('sin-js');
  else gsap.registerPlugin(ScrollTrigger);

  const SELLOS = ['mate', 'hoja', 'termo', 'abrazo'];
  const TEMAS = {
    crema: { bg: '#FBF7EF', ink: '#1B2A24', ac: '#C41E17', mu: '#51615A' },
    rojo: { bg: '#C41E17', ink: '#FFFFFF', ac: '#D9C300', mu: '#FFD9D6' },
    selva: { bg: '#006456', ink: '#FFFFFF', ac: '#D9C300', mu: '#CFE6E1' },
    noche: { bg: '#14201B', ink: '#F4F2EA', ac: '#57B378', mu: '#A5B4AA' },
    amarillo: { bg: '#D9C300', ink: '#14201B', ac: '#14532C', mu: '#3D3A12' },
  };

  /* ================= sonido (WebAudio, apagado por defecto) ================= */
  let actx = null, sonido = false, chorro = null;
  const tono = (f0, f1, dur, tipo = 'sine', vol = .12) => {
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  };
  const ruido = (dur, frec, vol = .2, loop = false) => {
    const n = actx.sampleRate * Math.max(dur, .5), buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), t = actx.currentTime;
    s.buffer = buf; s.loop = loop; f.type = 'bandpass'; f.frequency.value = frec; g.gain.setValueAtTime(vol, t);
    if (!loop) g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(actx.destination); s.start(t); if (!loop) s.stop(t + dur);
    return { s, g };
  };
  const sfx = tipo => {
    if (!sonido || !actx) return;
    seguro('sfx', () => {
      if (tipo === 'tic') tono(900, 700, .04, 'square', .04);
      if (tipo === 'pop') tono(280, 620, .1, 'sine', .14);
      if (tipo === 'papel') ruido(.22, 2400, .12);
      if (tipo === 'sello') { ruido(.12, 300, .5); tono(110, 50, .18, 'sine', .3); }
      if (tipo === 'ok') { tono(523, 523, .12, 'triangle', .14); setTimeout(() => tono(784, 784, .22, 'triangle', .14), 110); }
      if (tipo === 'mal') tono(180, 90, .3, 'sawtooth', .08);
    });
  };
  const chorroOn = () => { if (sonido && actx && !chorro) chorro = ruido(1, 1400, .1, true); };
  const chorroOff = () => { if (chorro) { try { chorro.s.stop(); } catch {} chorro = null; } };
  seguro('sonido', () => {
    const b = $('#snd');
    b.addEventListener('click', () => {
      sonido = !sonido; b.setAttribute('aria-pressed', sonido);
      if (sonido) { actx ??= new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); sfx('ok'); }
      toast(sonido ? 'Sonido activado' : 'Sonido apagado');
    });
  });

  /* ================= utilidades de UI ================= */
  let tt;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2400); }
  const grupo = (sel, alCambiar) => {
    const g = $(sel);
    g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !g.contains(b)) return;
      $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
      sfx('tic'); alCambiar(b.dataset.v, b);
    });
  };
  const bajar = (blob, nombre) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const compartirArchivo = async (blob, nombre) => {
    const archivo = new File([blob], nombre, { type: blob.type });
    if (!fino && navigator.canShare?.({ files: [archivo] })) { try { await navigator.share({ files: [archivo], text: '#ElMateQueTeDebo' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    bajar(blob, nombre); toast('Imagen descargada');
  };

  /* ================= scroll suave ================= */
  let lenis = null;
  seguro('lenis', () => {
    if (!hasGsap) return;
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (fino && !reduce && window.Lenis) {
      lenis = new Lenis({ lerp: .11 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  });
  const trabar = si => { document.body.classList.toggle('trabado', si); if (lenis) si ? lenis.stop() : lenis.start(); };
  const irA = el => {
    if (!el) return;
    const alto = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 64;
    if (lenis) lenis.scrollTo(el, { offset: el.id === 'inicio' || el.id === 'accion' ? 0 : -alto + 1, duration: 1.4 });
    else scrollTo({ top: el.getBoundingClientRect().top + scrollY - (el.id === 'accion' ? 0 : alto - 1), behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault(); cerrarCapas(); cerrarLibreta(); irA(el);
  });

  /* ================= cursor + botones magnéticos ================= */
  seguro('cursor', () => {
    if (!fino || !hasGsap) return;
    const c = $('#cursor'), s = $('span', c);
    const x = gsap.quickTo(c, 'x', { duration: .25, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); });
    document.addEventListener('pointerover', e => {
      const l = e.target.closest('[data-cursor]'), k = e.target.closest('a,button,input,textarea,label');
      c.classList.toggle('label', !!l && !k); c.classList.toggle('link', !!k);
      s.textContent = l && !k ? l.dataset.cursor : '';
    });
    $$('[data-mag]').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: 'power3' }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)' }));
    });
  });

  /* ================= hero: yerba que escribe ================= */
  const hero = { arrancar() {}, pausar() {} };
  seguro('hero', () => {
    const cv = $('#yerba'), ctx = cv.getContext('2d'), sec = $('#inicio');
    const FASES = [
      { l: ['TENEMOS', 'QUE VERNOS'], hora: 'mar 21:04', est: 'escribiendo…', pal: 0 },
      { l: ['DALE,', 'ARREGLAMOS'], hora: 'mar 21:06', est: 'visto ✓✓', pal: 0 },
      { l: ['LA SEMANA', 'QUE VIENE'], hora: 'dom 23:58', est: 'visto ✓✓', pal: 0 },
      { l: ['TE DEBO', 'UN MATE'], hora: 'hoy', est: 'Es momento de pagarlo', pal: 1 },
    ];
    const PAL = [['#3F7A3A', '#57B378', '#14532C', '#8A9A5B'], ['#C41E17', '#D8271F', '#9E1510', '#C41E17']];
    let W = 0, H = 0, dpr = 1, P = [], fase = 0, pal = 0, visible = true, corriendo = false, raf = 0, mx = -9999, my = -9999;
    const off = document.createElement('canvas'), octx = off.getContext('2d', { willReadFrequently: true });

    const muestrear = lineas => {
      off.width = W; off.height = H; octx.clearRect(0, 0, W, H);
      octx.font = '900 100px Montserrat, sans-serif';
      const ancho = Math.max(...lineas.map(l => octx.measureText(l).width));
      let fs = 100 * (W * (W < 700 ? .9 : .74)) / ancho;
      fs = Math.min(fs, (H * .4) / (lineas.length * .9));
      octx.font = `900 ${fs}px Montserrat, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#000';
      const cy = H * .43, lh = fs * .9;
      lineas.forEach((l, i) => octx.fillText(l, W / 2, cy + (i - (lineas.length - 1) / 2) * lh));
      const d = octx.getImageData(0, 0, W, H).data, pts = [];
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 128) pts.push(x, y);
      return pts;
    };
    const apuntar = () => {
      const pts = muestrear(FASES[fase].l), n = pts.length / 2;
      if (!n) return;
      const orden = P.map((_, i) => i).sort(() => Math.random() - .5);
      const paso = Math.max(1, n / P.length);
      orden.forEach((pi, k) => { const j = Math.floor((k * paso) % n) * 2; P[pi].tx = pts[j] + Math.random() * 1.6; P[pi].ty = pts[j + 1] + Math.random() * 1.6; });
      pal = FASES[fase].pal;
      $('#hero-hora').textContent = FASES[fase].hora; $('#hero-estado').textContent = FASES[fase].est;
      $('#hero-chat').classList.toggle('fin', fase === FASES.length - 1);
    };
    const medir = () => {
      const r = sec.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const N = W < 700 ? 1900 : 3600;
      if (P.length !== N) P = Array.from({ length: N }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, tx: W / 2, ty: H / 2, c: i % 4, s: (W < 700 ? 1.9 : 2.3) + Math.random() * 1.3 }));
      apuntar();
    };
    const dibujar = () => {
      ctx.clearRect(0, 0, W, H);
      const cols = PAL[pal];
      for (let k = 0; k < 4; k++) { ctx.fillStyle = cols[k]; for (let i = k; i < P.length; i += 4) { const p = P[i]; ctx.fillRect(p.x, p.y, p.s, p.s); } }
    };
    const cuadro = () => {
      const R = W < 700 ? 70 : 110, R2 = R * R;
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        p.vx = (p.vx + (p.tx - p.x) * .05) * .84; p.vy = (p.vy + (p.ty - p.y) * .05) * .84;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > .01) { const d = Math.sqrt(d2), f = (1 - d / R) * 5; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.x += p.vx; p.y += p.vy;
      }
      dibujar();
      raf = corriendo && visible ? requestAnimationFrame(cuadro) : 0;
    };
    const mover = () => { if (corriendo && visible && !raf) raf = requestAnimationFrame(cuadro); };
    const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointermove', e => { [mx, my] = local(e); });
    cv.addEventListener('pointerleave', () => { mx = my = -9999; });
    cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mx = my = -9999; });
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e); sfx('pop');
      for (const p of P) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d < 190) { const f = (1 - d / 190) * (14 + Math.random() * 18); p.vx += dx / d * f; p.vy += dy / d * f; } }
    });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; mover(); }).observe(sec);
    let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { const w = Math.round(sec.getBoundingClientRect().width); if (w !== W || !('ontouchstart' in window)) { medir(); if (reduce) fijar(); } }, 200); });
    const fijar = () => { P.forEach(p => { p.x = p.tx; p.y = p.ty; }); dibujar(); };
    hero.pausar = si => { corriendo = !si; mover(); };
    hero.arrancar = rapido => {
      if (reduce || rapido) { fase = FASES.length - 1; medir(); if (reduce) return fijar(); corriendo = true; return mover(); }
      fase = 0; medir(); corriendo = true; mover();
      const sig = () => { if (fase >= FASES.length - 1) return; fase++; apuntar(); setTimeout(sig, fase === FASES.length - 1 ? 0 : 2100); };
      setTimeout(sig, 2100);
    };
  });

  /* ================= loader ================= */
  const hayCarta = /^#carta=/.test(location.hash);
  seguro('loader', () => {
    const l = $('#loader'), n = $('#loader-n'), fr = $('#loader-frase');
    const fin = () => { document.body.classList.remove('cargando'); l.remove(); hero.arrancar(hayCarta); if (hasGsap) ScrollTrigger.refresh(); leerHash(); };
    const fuentes = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);
    if (reduce || !hasGsap) return fuentes.then(fin);
    const o = { v: 0 }, frases = ['Calentando el agua', 'Armando la montañita', 'Acomodando la bombilla', 'Listo para cebar'];
    const tl = gsap.timeline();
    tl.to(o, { v: 80, duration: hayCarta ? .8 : 1.7, ease: 'power2.inOut', onUpdate: () => { n.textContent = Math.round(o.v); fr.textContent = frases[Math.min(3, Math.floor(o.v / 21))]; } });
    tl.add(() => fuentes.then(() => gsap.to(l, { yPercent: -100, duration: .9, ease: 'power4.inOut', onStart: () => { document.body.classList.remove('cargando'); hero.arrancar(hayCarta); }, onComplete: () => { l.remove(); ScrollTrigger.refresh(); leerHash(); } })), '+=.15');
  });

  /* ================= animaciones de scroll ================= */
  seguro('scroll', () => {
    if (!hasGsap) return;
    const nav = $('#nav');
    gsap.to('#nav-prog', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { nav.classList.toggle('solida', s.scroll() > 40); nav.classList.toggle('oculta', s.direction === 1 && s.scroll() > innerHeight); } });

    // manifiesto: las palabras se encienden
    const mt = $('#mani-txt');
    const envolver = nodo => [...nodo.childNodes].forEach(h => {
      if (h.nodeType === 3) { const f = document.createDocumentFragment(); h.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(' '); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); } }); h.replaceWith(f); }
      else envolver(h);
    });
    envolver(mt);
    if (reduce) gsap.set($$('.w', mt), { opacity: 1 });
    else gsap.to($$('.w', mt), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: mt, start: 'top 82%', end: 'bottom 48%', scrub: .4 } });

    // cintas
    if (!reduce) {
      const cintas = [gsap.to('#cinta', { xPercent: -50, repeat: -1, duration: 24, ease: 'none' }), gsap.to('#cinta2', { xPercent: -50, repeat: -1, duration: 30, ease: 'none' })];
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { const v = 1 + Math.min(7, Math.abs(s.getVelocity()) / 260); cintas.forEach(t => { gsap.to(t, { timeScale: v, duration: .2, overwrite: true }); gsap.to(t, { timeScale: 1, duration: 1, delay: .25 }); }); } });
    }

    // sección horizontal
    const pista = $('#pista');
    if (reduce) $('#accion').classList.add('sin-pin');
    else {
      const dist = () => Math.max(0, pista.scrollWidth - innerWidth);
      const tw = gsap.to(pista, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#accion', pin: true, scrub: .6, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('.p-paso .num').forEach(n => gsap.fromTo(n, { xPercent: 30 }, { xPercent: -20, ease: 'none', scrollTrigger: { trigger: n.parentElement, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
      $$('.p-paso .ilu, .p-paso .ilu-pack').forEach(n => gsap.fromTo(n, { yPercent: 18, rotate: 2 }, { yPercent: -12, rotate: 12, ease: 'none', scrollTrigger: { trigger: n.parentElement, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    }

    // reveals
    if (!reduce) {
      const rev = $$('main section:not(.hero):not(.accion) :is(.kicker,.titulo,.bajada), .cadena, .estado, .ronda, .est-panel, .est-vista, .online, .mazo, .impresora, .j-mesa, .cierre-in > *');
      rev.forEach(el => el.classList.add('rev'));
      ScrollTrigger.batch(rev, { start: 'top 90%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .09, overwrite: true }) });
      gsap.from('#ticket', { yPercent: -102, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: '.impresora', start: 'top 72%', once: true }, onStart: () => sfx('papel') });
    }
    $('.impresora').style.clipPath = 'inset(0 -30px -60px -30px)';

    // CTA fija en mobile
    const fija = $('#fija'); let enEstudio = false;
    new IntersectionObserver(es => { enEstudio = es[0].isIntersecting; }, { threshold: .05 }).observe($('#estudio'));
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => fija.classList.toggle('on', s.scroll() > innerHeight * .9 && !enEstudio) });
  });

  /* ================= la cuenta ================= */
  const ESC = [[1, 'una semana'], [2, 'dos semanas'], [4, 'un mes'], [9, 'dos meses'], [13, 'tres meses'], [26, 'seis meses'], [39, 'nueve meses'], [52, 'un año'], [78, 'un año y medio'], [104, 'dos años'], [156, 'tres años'], [260, 'cinco años']];
  let semanas = 26, desdeTxt = 'hace seis meses', desdeTocado = false;
  const contar = (el, hasta) => {
    if (reduce || !hasGsap) return void (el.textContent = nf.format(hasta));
    const o = { v: +el.dataset.v || 0 }; el.dataset.v = hasta;
    gsap.to(o, { v: hasta, duration: .6, ease: 'power3.out', overwrite: true, onUpdate: () => { el.textContent = nf.format(Math.round(o.v)); } });
  };
  seguro('cuenta', () => {
    const r = $('#c-rango'), nom = $('#c-nombre');
    const actualizar = (primera) => {
      const [s, t] = ESC[+r.value]; semanas = s; desdeTxt = 'hace ' + t;
      $('#c-out').textContent = t; r.setAttribute('aria-valuetext', t); r.style.setProperty('--p', (+r.value / 11 * 100) + '%');
      $$('#ticket dd[data-k]').forEach(dd => contar(dd, Math.max(1, Math.round(s * +dd.dataset.k))));
      if (!desdeTocado) { $('#e-desde').value = desdeTxt; estado.s = desdeTxt; pintar(); }
      if (!primera) { sfx('tic'); if (hasGsap && !reduce) gsap.fromTo('#ticket', { y: -10 }, { y: 0, duration: .3, ease: 'power2.out', overwrite: 'auto' }); }
    };
    r.addEventListener('input', () => actualizar(false));
    nom.addEventListener('input', () => {
      const n = limpio(nom.value, 22);
      $('#t-cli').textContent = n ? 'vos y ' + n : 'vos y alguien'; $('#t-num').textContent = hashNum(n || 'x');
      if (!estado.pTocado) { $('#e-para').value = n; estado.p = n; pintar(); }
    });
    $('#c-compartir').addEventListener('click', async () => compartirArchivo(await dibujarTicket(), 'mi-cuenta-pendiente.png'));
    setTimeout(() => actualizar(true), 0);
  });
  const dibujarTicket = async () => {
    if (document.fonts) await document.fonts.ready;
    const W = 1080, H = 1350, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = cv.getContext('2d');
    x.fillStyle = '#006456'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#FFFDF6'; x.fillRect(150, 110, 780, 1130);
    x.fillStyle = '#C41E17'; x.textAlign = 'center'; x.font = '900 58px Montserrat, sans-serif'; x.fillText('CUENTA PENDIENTE', W / 2, 220);
    x.fillStyle = '#666'; x.font = '400 28px "DM Mono", monospace'; x.fillText('Romance · Mesa para 2 · N° ' + $('#t-num').textContent, W / 2, 270); x.fillText('Cliente: ' + $('#t-cli').textContent, W / 2, 310);
    const linea = y => { x.strokeStyle = '#999'; x.setLineDash([10, 8]); x.lineWidth = 2; x.beginPath(); x.moveTo(200, y); x.lineTo(880, y); x.stroke(); x.setLineDash([]); };
    linea(350); let y = 420;
    $$('#ticket dl div').forEach(d => { x.fillStyle = '#222'; x.font = '400 32px "DM Mono", monospace'; x.textAlign = 'left'; x.fillText($('dt', d).textContent, 200, y); x.textAlign = 'right'; x.font = '500 32px "DM Mono", monospace'; const dd = $('dd', d); x.fillText(dd.dataset.k ? nf.format(Math.max(1, Math.round(semanas * +dd.dataset.k))) : dd.textContent, 880, y); y += 62; });
    linea(y - 14); y += 70;
    x.fillStyle = '#222'; x.textAlign = 'left'; x.font = '900 32px Montserrat, sans-serif'; x.fillText('TOTAL A PAGAR', 200, y); x.fillStyle = '#C41E17'; x.textAlign = 'right'; x.font = '900 92px Montserrat, sans-serif'; x.fillText('1 MATE', 880, y + 10);
    x.fillStyle = '#222'; x.textAlign = 'center'; x.font = 'italic 400 50px "Instrument Serif", serif'; x.fillText('Te debía mucho más que un mate.', W / 2, y + 120); x.fillText('Por suerte se paga con uno.', W / 2, y + 178);
    for (let i = 200; i < 880; i += 9) { x.fillStyle = '#222'; x.fillRect(i, y + 230, (i * 7) % 5 + 2, 60); }
    x.fillStyle = '#D9C300'; x.font = '500 28px "DM Mono", monospace'; x.fillText('EL MATE QUE TE DEBO · YERBA MATE ROMANCE', W / 2, H - 50);
    return new Promise(ok => cv.toBlob(ok, 'image/png'));
  };

  /* ================= fechas y calendario ================= */
  const aLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const fecha = iso => { const d = new Date(iso); if (!iso || isNaN(d)) return ''; return `${d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} h`; };
  const compacto = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
  const evento = (c, con) => {
    const ini = new Date(c.w), fin = new Date(ini.getTime() + 90 * 60000);
    return { titulo: `Mate con ${con} (el mate que te debo)`, ini, fin, lugar: c.l || '', desc: 'La deuda más linda de pagar. Llevar yerba Romance. #ElMateQueTeDebo' };
  };
  const linkGoogle = ev => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.titulo)}&dates=${compacto(ev.ini)}/${compacto(ev.fin)}&details=${encodeURIComponent(ev.desc)}&location=${encodeURIComponent(ev.lugar)}`;
  const bajarIcs = ev => {
    const esc = t => t.replace(/([,;\\])/g, '\\$1');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//El mate que te debo//ES', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@elmatequetedebo', 'DTSTAMP:' + compacto(new Date()), 'DTSTART:' + compacto(ev.ini), 'DTEND:' + compacto(ev.fin), 'SUMMARY:' + esc(ev.titulo), 'DESCRIPTION:' + esc(ev.desc), 'LOCATION:' + esc(ev.lugar), 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Hoy se paga el mate', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    bajar(new Blob([ics], { type: 'text/calendar' }), 'el-mate-que-te-debo.ics'); toast('Evento descargado. Abrilo para agendarlo.');
  };

  /* ================= postal <-> link ================= */
  const codificar = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const decodificar = s => {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
      const c = { p: limpio(o.p, 22), d: limpio(o.d, 22), m: limpio(o.m, 240), s: limpio(o.s, 34), l: limpio(o.l, 34), w: /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(o.w) ? o.w : '', e: SELLOS.includes(o.e) ? o.e : 'mate', t: TEMAS[o.t] ? o.t : 'crema' };
      return c.p && c.d && c.m ? c : null;
    } catch { return null; }
  };
  const linkDe = c => location.href.split('#')[0] + '#carta=' + codificar(c);

  /* ================= estudio de postales ================= */
  const estado = { p: '', d: '', m: '', s: 'hace seis meses', w: '', l: '', e: 'mate', t: 'crema', rel: 'amigx', tono: 'tierno', pTocado: false };
  const pc = $('#pc');
  function pintar() {
    $('#pv-para').textContent = estado.p || 'Mili';
    $('#pv-msg').textContent = estado.m || 'Tu mensaje va a aparecer acá.';
    $('#pv-de').textContent = estado.d || 'Tu firma';
    $('#pv-desde').textContent = 'desde ' + (estado.s || desdeTxt);
    $('#pv-cuando').textContent = fecha(estado.w) || 'Vos decime';
    $('#pv-lugar-f').hidden = !estado.l; $('#pv-lugar').textContent = estado.l;
    $('#pv-num').textContent = hashNum((estado.p || 'x') + estado.d);
    $('#pv-sello').setAttribute('href', '#s-' + estado.e);
    pc.dataset.tema = estado.t;
  }
  const voltear = atras => { const antes = pc.classList.contains('volteada'); const ahora = atras ?? !antes; if (ahora !== antes) { pc.classList.toggle('volteada', ahora); sfx('papel'); } };
  let tabActual = 0;
  const irTab = i => {
    tabActual = i;
    $$('.tabs button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.classList.toggle('hecho', k < i); });
    $$('.tab-p').forEach((p, k) => p.classList.toggle('on', k === i));
    voltear(i === 1 || i === 3); sfx('tic');
  };
  const MOTIVO = {
    amigx: ['Desde que nos recibimos te vengo prometiendo una juntada que nunca llega.', 'Hablamos todos los días y no nos vemos nunca.'],
    abu: ['Desde que me mudé no tomamos más mates en tu cocina.', 'Te llamo menos de lo que pienso en vos.'],
    pareja: ['Vivimos bajo el mismo techo y cada uno toma mate por su lado.', 'Entre horarios cruzados y pantallas, hace rato que no nos sentamos a no hacer nada.'],
    viejx: ['Siempre digo que paso el domingo y el domingo se me pasa.', 'Me enseñaste a cebar y hace meses que no te cebo uno.'],
    hermanx: ['Nos mandamos memes todos los días, pero vernos, nada.', 'Desde que cada uno tiene su casa, la mesa nos queda lejos.'],
    compa: ['Compartimos más reuniones que mates.', 'Quedó pendiente ponernos al día y ya pasó demasiado.'],
  };
  const APERTURA = {
    tierno: ['{N}, te extraño.', '{N}, me acordé de vos y no quise que quedara en un mensaje.'],
    gracioso: ['{N}, esto es una intimación formal:', '{N}, mi deuda con vos ya genera intereses.'],
    directo: ['{N}, voy al grano.', '{N}, sin vueltas:'],
    nostalgico: ['{N}, el otro día cebé un mate y me acordé de los nuestros.', '{N}, hay mates que no saben igual sin vos.'],
  };
  const CIERRE = {
    tierno: ['Te debo un mate y un abrazo largo. Pongo la pava yo.', 'Te debo un mate. Y unas cuantas horas.'],
    gracioso: ['Propongo saldarla en una sola cuota: mates, bizcochitos y chisme.', 'Traigo la yerba. Vos traé las novedades.'],
    directo: ['Te debo un mate. Decime día y hora y voy.', 'Te debo un mate. Esta semana lo pago.'],
    nostalgico: ['Te debo un mate como los de antes. Esta vez cebo yo.', 'Te debo un mate y todas las charlas que quedaron por la mitad.'],
  };
  let semilla = 0;
  const generar = () => {
    const el = (a) => a[(semilla + a.length) % a.length]; semilla++;
    const t = `${el(APERTURA[estado.tono]).replace('{N}', estado.p || 'Che')} ${MOTIVO[estado.rel][(semilla >> 1) % 2]} ${el(CIERRE[estado.tono])}`;
    return t.slice(0, 240);
  };
  seguro('estudio', () => {
    const msg = $('#e-msg');
    const liga = (id, k, max, extra) => $(id).addEventListener('input', e => { estado[k] = limpio(e.target.value, max); extra?.(); pintar(); });
    liga('#e-para', 'p', 22, () => { estado.pTocado = true; });
    liga('#e-de', 'd', 22);
    liga('#e-desde', 's', 34, () => { desdeTocado = true; });
    liga('#e-lugar', 'l', 34);
    msg.addEventListener('input', () => { estado.m = limpio(msg.value, 240); $('#e-cont').textContent = msg.value.length + ' / 240'; pintar(); });
    grupo('#e-rel', v => { estado.rel = v; });
    grupo('#e-tono', v => { estado.tono = v; });
    grupo('#e-tema', v => { estado.t = v; voltear(false); pintar(); });
    grupo('#e-sello', v => { estado.e = v; voltear(false); pintar(); });
    $$('.tabs button').forEach(b => b.addEventListener('click', () => irTab(+b.dataset.tab)));
    $$('[data-ir]').forEach(b => b.addEventListener('click', () => irTab(+b.dataset.ir)));

    // "Escribila por mí": tipea el borrador
    let tipeo;
    $('#e-gen').addEventListener('click', e => {
      const b = e.currentTarget, t = generar(); b.classList.remove('gira'); void b.offsetWidth; b.classList.add('gira'); sfx('pop');
      $('span', b).textContent = 'Otra versión'; clearInterval(tipeo);
      const poner = v => { msg.value = v; estado.m = v; $('#e-cont').textContent = v.length + ' / 240'; pintar(); };
      if (reduce) return poner(t);
      let i = 0; tipeo = setInterval(() => { i += 3; poner(t.slice(0, i)); if (i >= t.length) clearInterval(tipeo); }, 16);
    });

    // fechas rápidas
    const rap = $('#e-rapidos'), fe = $('#e-fecha');
    const prox = (dia, hora) => { const d = new Date(); let n = (dia - d.getDay() + 7) % 7; if (n === 0) n = 7; d.setDate(d.getDate() + n); d.setHours(hora, 0, 0, 0); return d; };
    [['Viernes 18 h', prox(5, 18)], ['Sábado 17 h', prox(6, 17)], ['Domingo 17 h', prox(0, 17)], ['Vos decime', null]].forEach(([t, d], i) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t }); b.dataset.v = d ? aLocal(d) : ''; if (i === 3) b.setAttribute('aria-pressed', 'true'); rap.append(b);
    });
    grupo('#e-rapidos', v => { estado.w = v; fe.value = v; pintar(); });
    fe.min = aLocal(new Date());
    fe.addEventListener('input', () => { estado.w = /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(fe.value) ? fe.value.slice(0, 16) : ''; $$('button', rap).forEach(x => x.setAttribute('aria-pressed', x.dataset.v === estado.w)); pintar(); });

    // postal 3D
    $('#flip').addEventListener('click', () => voltear());
    pc.addEventListener('click', () => voltear());
    if (fino && !reduce) {
      const pin = $('#pc-in');
      pc.addEventListener('pointermove', e => { const r = pc.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5; pin.style.transitionDuration = '.15s'; pin.style.setProperty('--ry', nx * 22 + 'deg'); pin.style.setProperty('--rx', -ny * 16 + 'deg'); pc.style.setProperty('--brillo', nx * 220 + '%'); });
      pc.addEventListener('pointerleave', () => { pin.style.transitionDuration = ''; pin.style.setProperty('--ry', '0deg'); pin.style.setProperty('--rx', '0deg'); pc.style.setProperty('--brillo', '-120%'); });
    }

    // echar al buzón
    $('#f-est').addEventListener('submit', e => {
      e.preventDefault();
      const falta = !estado.p ? [0, '#e-para', '¿Para quién es? Falta el nombre.'] : !estado.d ? [0, '#e-de', 'Falta tu firma, así sabe quién le debe el mate.'] : !estado.m ? [1, '#e-msg', 'La postal está en blanco. Probá con «Escribila por mí».'] : null;
      if (falta) { irTab(falta[0]); toast(falta[2]); $('#e-error').textContent = falta[2]; sfx('mal'); return setTimeout(() => $(falta[1]).focus(), 60); }
      $('#e-error').textContent = '';
      const c = { p: estado.p, d: estado.d, m: estado.m, s: estado.s, w: estado.w, l: estado.l, e: estado.e, t: estado.t };
      anotar(c); abrirEnvio(c);
    });
    pintar();
  });

  /* ================= capas ================= */
  const abrirCapa = c => { $$('.capa').forEach(x => x.classList.remove('on')); c.classList.add('on'); c.scrollTop = 0; trabar(true); hero.pausar(true); $('.x', c).focus({ preventScroll: true }); };
  function cerrarCapas() {
    if (!$('.capa.on')) return;
    $$('.capa').forEach(c => c.classList.remove('on')); trabar(false); hero.pausar(false);
    if (location.hash.startsWith('#carta=')) history.replaceState(null, '', location.pathname + location.search);
  }
  $$('[data-cerrar]').forEach(b => b.addEventListener('click', cerrarCapas));
  addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarCapas(); cerrarLibreta(); } });

  /* ---- envío ---- */
  let actual = null;
  function abrirEnvio(c) {
    actual = c; const link = linkDe(c), tm = TEMAS[c.t];
    $('#l-para').textContent = c.p;
    $('#b-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${c.p}, te debo un mate. Te dejé una postal en el Buzón Romance, abrila acá:\n${link}`);
    $('#qr-caja').hidden = true; $('#cal-caja').hidden = true; $('#qr').innerHTML = '';
    $('#b-cal').disabled = !c.w;
    const fig = $('#buzon-fig'), ct = $('#cartita'), ms = $('#matasellos'), li = $('#listo');
    ct.style.setProperty('--pcbg', tm.bg); ct.style.setProperty('--pcac', tm.ac);
    [fig, ms, li].forEach(x => x.classList.remove('salta', 'on')); ct.style.animation = 'none';
    abrirCapa($('#ov-envio')); void fig.offsetWidth;
    ct.style.animation = ''; fig.classList.add('salta'); ms.classList.add('on'); li.classList.add('on');
    sfx('papel'); setTimeout(() => sfx('sello'), reduce ? 0 : 1700);
  }
  seguro('envio', () => {
    $('#b-copiar').addEventListener('click', async () => {
      const link = linkDe(actual);
      try { await navigator.clipboard.writeText(link); toast('Link copiado. Pegáselo donde quieras.'); sfx('tic'); } catch { prompt('Copiá el link de tu postal:', link); }
    });
    $('#b-qr').addEventListener('click', () => {
      const caja = $('#qr-caja'); caja.hidden = !caja.hidden; $('#cal-caja').hidden = true;
      if (!caja.hidden && !$('#qr').firstChild) { const q = qrcode(0, 'L'); q.addData(linkDe(actual)); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
      if (!caja.hidden) caja.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
    $('#b-bajar').addEventListener('click', async () => { let blob; try { blob = await dibujarPostal(actual, true); } catch { blob = await dibujarPostal(actual, false); } compartirArchivo(blob, 'el-mate-que-te-debo.png'); });
    $('#b-cal').addEventListener('click', () => { const caja = $('#cal-caja'); caja.hidden = !caja.hidden; $('#qr-caja').hidden = true; $('#cal-g').href = linkGoogle(evento(actual, actual.p)); });
    $('#cal-ics').addEventListener('click', () => bajarIcs(evento(actual, actual.p)));
    $('#b-compartir').addEventListener('click', async () => {
      const link = linkDe(actual);
      if (navigator.share) { try { await navigator.share({ title: 'El mate que te debo', text: `${actual.p}, te debo un mate. Abrí tu postal:`, url: link }); } catch {} }
      else { try { await navigator.clipboard.writeText(link); toast('Link copiado'); } catch { prompt('Copiá el link:', link); } }
    });
    $('#b-ver').addEventListener('click', () => mostrarCarta(actual, true));
  });

  /* ---- imagen de la postal (1080 x 1920, formato historia) ---- */
  const partir = (x, t, ancho) => { const out = []; for (const par of t.split('\n')) { let l = ''; for (const w of par.split(' ')) { const p = l ? l + ' ' + w : w; if (x.measureText(p).width > ancho && l) { out.push(l); l = w; } else l = p; } out.push(l); } return out; };
  async function dibujarPostal(c, conLogo) {
    if (document.fonts) await document.fonts.ready;
    const W = 1080, H = 1920, tm = TEMAS[c.t], cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = cv.getContext('2d'), M = 90;
    x.fillStyle = tm.bg; x.fillRect(0, 0, W, H);
    x.strokeStyle = tm.ac; x.globalAlpha = .35; x.lineWidth = 4; x.beginPath(); x.arc(W - 120, 1330, 250, 0, 7); x.stroke(); x.beginPath(); x.arc(W - 120, 1330, 180, 0, 7); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = tm.mu; x.font = '500 28px "DM Mono", monospace'; x.fillText('BUZÓN ROMANCE · POSTAL N° ' + hashNum(c.p + c.d), M, 170);
    x.fillStyle = '#fff'; x.fillRect(W - M - 168, 96, 168, 200); x.fillStyle = '#C41E17'; x.fillRect(W - M - 156, 108, 144, 176);
    x.fillStyle = '#F4F2EA'; x.beginPath(); x.moveTo(W - M - 120, 190); x.lineTo(W - M - 48, 190); x.lineTo(W - M - 58, 250); x.quadraticCurveTo(W - M - 60, 264, W - M - 74, 264); x.lineTo(W - M - 94, 264); x.quadraticCurveTo(W - M - 108, 264, W - M - 110, 250); x.closePath(); x.fill();
    x.strokeStyle = '#D9C300'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(W - M - 76, 188); x.lineTo(W - M - 44, 132); x.stroke();
    x.fillStyle = tm.ac; x.font = '900 170px Montserrat, sans-serif'; x.fillText('TE DEBO', M - 8, 480); x.fillText('UN MATE,', M - 8, 630);
    let fs = 280; x.font = `italic 400 ${fs}px "Instrument Serif", serif`; while (x.measureText(c.p).width > W - 2 * M && fs > 90) { fs -= 10; x.font = `italic 400 ${fs}px "Instrument Serif", serif`; }
    x.fillStyle = tm.ink; x.fillText(c.p, M, 880);
    x.font = '400 66px "Instrument Serif", serif'; let y = 1030;
    for (const l of partir(x, c.m, W - 2 * M).slice(0, 8)) { x.fillText(l, M, y); y += 80; }
    y = Math.max(y + 30, 1500); x.globalAlpha = .3; x.fillRect(M, y - 44, W - 2 * M, 2); x.globalAlpha = 1;
    const dato = (k, v) => { if (!v) return; x.fillStyle = tm.mu; x.font = '500 26px "DM Mono", monospace'; x.fillText(k, M, y); x.fillStyle = tm.ink; x.font = '800 40px Montserrat, sans-serif'; x.fillText(v, M, y + 50); y += 112; };
    dato('TE LO DEBO', c.s); dato('¿CUÁNDO LO PAGAMOS?', fecha(c.w) || 'Vos decime'); dato('¿DÓNDE?', c.l);
    x.fillStyle = tm.ac; x.textAlign = 'right'; x.font = 'italic 400 130px "Instrument Serif", serif'; x.fillText(c.d, W - M, 1740);
    x.textAlign = 'left'; x.fillStyle = tm.mu; x.font = '500 26px "DM Mono", monospace'; x.fillText('SIEMPRE HAY TIEMPO PARA UN MATE · #ElMateQueTeDebo', M, H - 70);
    if (conLogo) { const im = $('.nav-logo img'); x.drawImage(im, M, 230, 230, 230 * im.naturalHeight / im.naturalWidth); }
    return new Promise((ok, mal) => { try { cv.toBlob(b => b ? ok(b) : mal(new Error('sin blob')), 'image/png'); } catch (e) { mal(e); } });
  }

  /* ---- postal recibida ---- */
  let escribiendo;
  function mostrarCarta(c, demo) {
    clearInterval(escribiendo);
    const sobre = $('#sobre'), sw = $('#sobre-wrap'), cw = $('#carta-wrap'), num = hashNum(c.p + c.d);
    sobre.classList.remove('abierto'); sw.classList.remove('fuera'); cw.classList.remove('on'); $('#resp').classList.remove('on'); $('#aceptada').classList.remove('on'); $('#otro-caja').hidden = true;
    $('#carta').dataset.tema = c.t;
    $('#r-para-t').textContent = c.p; $('#r-para-s').textContent = c.p; $('#r-para-c').textContent = c.p; $('#r-de').textContent = c.d;
    $('#r-num').textContent = num; $('#r-num2').textContent = num;
    $('#r-sello').setAttribute('href', '#s-' + c.e);
    $('#r-desde-f').hidden = !c.s; $('#r-desde').textContent = c.s;
    $('#r-cuando-f').hidden = false; $('#r-cuando').textContent = fecha(c.w) || 'Vos decime';
    $('#r-lugar-f').hidden = !c.l; $('#r-lugar').textContent = c.l;
    $('#r-msg').textContent = '';
    $('#b-agendar').hidden = !c.w;
    $('#b-acepto').href = 'https://wa.me/?text=' + encodeURIComponent(`${c.d}, leí tu postal. Acepto el mate${c.w ? ': ' + fecha(c.w) : ''}. Vos ponés la yerba (Romance), yo la pava. #ElMateQueTeDebo`);
    $('#b-acepto').firstChild.textContent = demo ? 'Acepto el mate (así responde)' : 'Acepto el mate';
    $('#b-agendar').onclick = () => { const ev = evento(c, c.d); /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? bajarIcs(ev) : open(linkGoogle(ev), '_blank', 'noopener'); };
    $('#b-otro').onclick = () => { const caja = $('#otro-caja'); caja.hidden = !caja.hidden; if (!caja.hidden) { $('#otro-fecha').min = aLocal(new Date()); $('#otro-fecha').focus(); } };
    const prop = () => { const v = $('#otro-fecha').value; $('#otro-enviar').href = 'https://wa.me/?text=' + encodeURIComponent(`${c.d}, leí tu postal y acepto el mate. ¿Te va ${v ? 'el ' + fecha(v) : 'otro día'}? #ElMateQueTeDebo`); };
    $('#otro-fecha').oninput = prop; prop();
    abrirCapa($('#ov-carta'));
    $('#abrir').onclick = () => {
      sobre.classList.add('abierto'); sfx('papel');
      setTimeout(() => {
        sw.classList.add('fuera'); cw.classList.add('on');
        const out = $('#r-msg'), fin = () => { out.textContent = c.m; $('#resp').classList.add('on'); };
        if (reduce) return fin();
        let i = 0; const cur = Object.assign(document.createElement('span'), { className: 'cur' });
        escribiendo = setInterval(() => { i += 2; out.textContent = c.m.slice(0, i); out.append(cur); if (i >= c.m.length) { clearInterval(escribiendo); fin(); } }, 30);
      }, reduce ? 0 : 750);
    };
  }
  const confeti = () => {
    if (reduce) return;
    const cv = $('#confeti'), x = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, cols = ['#14532C', '#57B378', '#D9C300', '#F4F2EA', '#C41E17'];
    const h = Array.from({ length: 130 }, (_, i) => ({ x: Math.random() * W, y: -20 - Math.random() * H * .6, vx: (Math.random() - .5) * 2.4, vy: 2.5 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 8 + Math.random() * 12, c: cols[i % 5] }));
    const t0 = performance.now();
    const paso = t => {
      x.clearRect(0, 0, W, H);
      for (const p of h) { p.x += p.vx + Math.sin((t + p.s * 90) / 400); p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.s, p.s * .42, 0, 0, 7); x.fill(); x.restore(); }
      if (t - t0 < 4200) requestAnimationFrame(paso); else x.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(paso);
  };
  seguro('respuesta', () => {
    $('#b-acepto').addEventListener('click', () => { $('#aceptada').classList.add('on'); confeti(); sfx('sello'); setTimeout(() => sfx('ok'), 200); });
    $('#b-yo').addEventListener('click', () => { cerrarCapas(); irA($('#estudio')); });
  });
  function leerHash() { const m = location.hash.match(/^#carta=([\w-]+)$/); if (!m) return; const c = decodificar(m[1]); if (c) mostrarCarta(c, false); }
  addEventListener('hashchange', leerHash);
  if (!hasGsap) leerHash();

  /* ================= libreta de deudas (localStorage) ================= */
  const CLAVE = 'romance.deudas.v1';
  const leer = () => { try { const a = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(a) ? a : []; } catch { return []; } };
  const guardar = a => { try { localStorage.setItem(CLAVE, JSON.stringify(a.slice(0, 40))); } catch {} };
  function anotar(c) { const a = leer(); a.unshift({ id: Date.now(), c, ts: Date.now(), paga: false }); guardar(a); pintarLibreta(); }
  function pintarLibreta() {
    const a = leer(), ul = $('#lib-lista'), pend = a.filter(d => !d.paga).length;
    $('#n-deudas').textContent = pend; $('#lib-vacio').hidden = a.length > 0;
    $('#lib-res').textContent = a.length ? `${pend} pendiente${pend === 1 ? '' : 's'} · ${a.length - pend} pagada${a.length - pend === 1 ? '' : 's'}` : '';
    ul.replaceChildren(...a.map(d => {
      const c = decodificar(codificar(d.c || {})); if (!c) return null;
      const li = document.createElement('li'); li.classList.toggle('paga', !!d.paga);
      const chk = Object.assign(document.createElement('button'), { className: 'chk', textContent: '✓', type: 'button' }); chk.setAttribute('aria-label', d.paga ? 'Marcar como pendiente' : 'Marcar como pagada');
      chk.onclick = () => { const b = leer(), it = b.find(z => z.id === d.id); if (!it) return; it.paga = !it.paga; guardar(b); pintarLibreta(); if (it.paga) { toast('Deuda saldada. Así se hace.'); sfx('ok'); } };
      const b = Object.assign(document.createElement('b'), { textContent: c.p });
      const sm = Object.assign(document.createElement('small'), { textContent: `Postal del ${new Date(d.ts).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}${c.w ? ' · se paga el ' + fecha(c.w) : ''}` });
      const ops = Object.assign(document.createElement('div'), { className: 'ops' });
      const op = (t, fn) => { const x = Object.assign(document.createElement('button'), { textContent: t, type: 'button' }); x.onclick = fn; ops.append(x); };
      op('Reenviar', async () => { try { await navigator.clipboard.writeText(linkDe(c)); toast('Link copiado'); } catch { prompt('Copiá el link:', linkDe(c)); } });
      op('Ver', () => { cerrarLibreta(); mostrarCarta(c, true); });
      op('Borrar', () => { guardar(leer().filter(z => z.id !== d.id)); pintarLibreta(); });
      li.append(chk, b, sm, ops); return li;
    }).filter(Boolean));
  }
  function cerrarLibreta() { const l = $('#libreta'); if (!l.classList.contains('on')) return; l.classList.remove('on'); $('#velo').classList.remove('on'); if (!$('.capa.on')) trabar(false); }
  seguro('libreta', () => {
    $('#btn-deudas').addEventListener('click', () => { pintarLibreta(); $('#libreta').classList.add('on'); $('#velo').classList.add('on'); trabar(true); sfx('papel'); });
    $$('[data-cerrar-lib]').forEach(b => b.addEventListener('click', cerrarLibreta));
    pintarLibreta();
  });

  /* ================= mazo de historias ================= */
  seguro('mazo', () => {
    const mazo = $('#mazo'), naipes = $$('.naipe', mazo); let orden = naipes.map((_, i) => i), pos = 0;
    const set = (el, v, anim) => hasGsap ? (anim ? gsap.to(el, { ...v, duration: .55, ease: 'power3.out', overwrite: true }) : gsap.set(el, v)) : (el.style.transform = `translate(${v.x || 0}px,${v.y || 0}px) rotate(${v.rotation || 0}deg) scale(${v.scale || 1})`);
    const acomodar = anim => { orden.forEach((ni, k) => { const el = naipes[ni]; el.style.zIndex = 10 - k; el.style.pointerEvents = k ? 'none' : ''; set(el, { x: 0, y: k * 14, scale: 1 - k * .05, rotation: k ? (k % 2 ? 3 : -3) * k : 0, opacity: k > 2 ? 0 : 1 }, anim); }); $('#mazo-pos').textContent = `${pos + 1} / ${naipes.length}`; };
    const pasar = dir => {
      const el = naipes[orden[0]]; sfx('papel'); pos = (pos + 1) % naipes.length;
      const fin = () => { orden.push(orden.shift()); acomodar(true); };
      hasGsap ? gsap.to(el, { x: dir * (innerWidth * .7 + 200), y: 40, rotation: dir * 24, duration: .4, ease: 'power2.in', onComplete: fin }) : fin();
    };
    const volver = () => { pos = (pos - 1 + naipes.length) % naipes.length; orden.unshift(orden.pop()); const el = naipes[orden[0]]; set(el, { x: -innerWidth * .7, rotation: -20 }); acomodar(true); sfx('papel'); };
    let ini = null;
    mazo.addEventListener('pointerdown', e => { const el = naipes[orden[0]]; if (!el.contains(e.target)) return; ini = { x: e.clientX, y: e.clientY, el, movio: false, id: e.pointerId }; });
    addEventListener('pointermove', e => {
      if (!ini || e.pointerId !== ini.id) return; const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
      if (!ini.movio && Math.abs(dx) < 8) return;
      if (!ini.movio) { ini.movio = true; try { ini.el.setPointerCapture(ini.id); } catch {} }
      set(ini.el, { x: dx, y: dy * .25, rotation: dx / 16 });
    });
    const soltar = e => { if (!ini || e.pointerId !== ini.id) return; const dx = e.clientX - ini.x, m = ini.movio; ini = null; if (!m) return; Math.abs(dx) > 80 ? pasar(Math.sign(dx)) : acomodar(true); };
    addEventListener('pointerup', soltar); addEventListener('pointercancel', e => { if (ini && e.pointerId === ini.id) { ini = null; acomodar(true); } });
    mazo.addEventListener('click', e => { if (e.target.closest('a')) return; }, true);
    $('#mazo-sig').addEventListener('click', () => pasar(1)); $('#mazo-ant').addEventListener('click', volver);
    acomodar(false);
  });

  /* ================= yerbas ================= */
  seguro('yerbas', () => {
    const Y = [
      { id: 'tradicional', nom: 'Tradicional', tag: 'La de la campaña · 500 g y 1 kg', desc: 'Elaborada con palo. La de la ronda de siempre.', deuda: 'Para la deuda clásica: «tenemos que vernos».', col: '#C41E17' },
      { id: 'suave', nom: 'Suave', tag: 'Sabor suave', desc: 'Para rondas largas y para quien recién arranca.', deuda: 'Para la deuda con quien «no toma tanto mate».', col: '#14532C' },
      { id: 'especial', nom: 'Especial', tag: 'Molienda especial', desc: 'La del paquete metalizado. Para lucirse cebando.', deuda: 'Para la deuda grande: años sin verse.', col: '#8C1D2A' },
      { id: 'original', nom: 'Original', tag: 'Elaborada con palo', desc: 'La receta de la familia, de Misiones a tu mesa.', deuda: 'Para la deuda con la abu o el viejo.', col: '#7A4A2A' },
      { id: 'terere', nom: 'Tereré', tag: 'Molienda para tereré', desc: 'Frío, con jugo y mucho hielo.', deuda: 'Para la deuda de verano: plaza y reposera.', col: '#2F7F7C' },
    ];
    const sec = $('#yerbas'), img = $('#y-img'), pack = $('#y-pack'), tabs = $('#y-tabs'), esc = $('#y-escena'); let i = 0, ocupado = false;
    Y.forEach((y, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === 0); const im = Object.assign(new Image(), { src: `assets/pack-${y.id}.png`, alt: '' }); b.append(im, y.nom); b.onclick = () => ir(k, k > i ? 1 : -1); tabs.append(b); });
    const textos = y => { $('#y-tag').textContent = y.tag; $('#y-nom').textContent = y.nom; $('#y-desc').textContent = y.desc; $('#y-deuda').textContent = y.deuda; $('#y-fondo').textContent = y.nom.toUpperCase(); img.src = `assets/pack-${y.id}.png`; img.alt = 'Paquete de Romance ' + y.nom; };
    const ir = (k, dir) => {
      k = (k + Y.length) % Y.length; if (k === i || ocupado) return; i = k; const y = Y[k];
      $$('button', tabs).forEach((b, j) => { b.setAttribute('aria-selected', j === k); if (j === k) tabs.scrollTo({ left: b.offsetLeft - tabs.clientWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); });
      sec.style.setProperty('--yb', y.col); sfx('pop');
      if (!hasGsap || reduce) return textos(y);
      ocupado = true;
      gsap.timeline({ onComplete: () => { ocupado = false; } })
        .to(pack, { x: -dir * 160, rotation: -dir * 18, opacity: 0, duration: .28, ease: 'power2.in' })
        .to('.y-info > *, #y-fondo', { opacity: 0, y: 14, duration: .2, stagger: .02 }, 0)
        .add(() => textos(y))
        .fromTo(pack, { x: dir * 180, rotation: dir * 18, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: .6, ease: 'back.out(1.5)' })
        .to('.y-info > *, #y-fondo', { opacity: 1, y: 0, duration: .45, stagger: .05, ease: 'power3.out' }, '<.05');
    };
    $('#y-sig').addEventListener('click', () => ir(i + 1, 1)); $('#y-ant').addEventListener('click', () => ir(i - 1, -1));
    let sx = null; esc.addEventListener('pointerdown', e => { if (!e.target.closest('button')) sx = e.clientX; });
    addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) ir(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
    if (fino && !reduce) { esc.addEventListener('pointermove', e => { const r = esc.getBoundingClientRect(); img.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 34 + 'deg'); img.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 18 + 'deg'); }); esc.addEventListener('pointerleave', () => { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); }); }
    if (hasGsap && !reduce) gsap.fromTo('#y-fondo', { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: esc, start: 'top bottom', end: 'bottom top', scrub: true } });

    // armá la ronda
    const r = { per: 2, jun: 4 }, lim = { per: [2, 12], jun: [1, 12] };
    const calc = () => {
      const porJuntada = Math.ceil(r.per / 3) * 50, g = porJuntada * r.jun, paq = g > 500 ? 1000 : 500, n = Math.floor(paq / porJuntada);
      $('#r-per').textContent = r.per; $('#r-jun').textContent = r.jun; contar($('#r-gr'), g); setTimeout(() => { $('#r-gr').textContent = nf.format(g) + ' g'; }, 650);
      $('#r-txt').textContent = `de yerba por mes. Un paquete de ${paq === 1000 ? '1 kg' : '500 g'} les alcanza para ${n} juntadas.`;
    };
    $$('.paso-n button').forEach(b => b.addEventListener('click', () => { const t = b.dataset.t; r[t] = Math.min(lim[t][1], Math.max(lim[t][0], r[t] + +b.dataset.d)); sfx('tic'); calc(); }));
    calc();
  });

  /* ================= juego: cebá el mate perfecto ================= */
  seguro('juego', () => {
    const btn = $('#j-btn'), aguja = $('#j-aguja'), agua = $('#j-agua'), res = $('#j-res'), p1 = $('#j-p1'), p2 = $('#j-p2'), mate = $('.j-mate');
    let est = 'idle', temp = 40, nivel = 0, okT = false, raf = 0, t0 = 0, tAnt = 0, cebando = false, esperarSoltar = false, racha = 0;
    let mejor = 0; try { mejor = +localStorage.getItem('romance.racha') || 0; } catch {} $('#j-racha').textContent = mejor;
    const pintarAgua = () => { const h = Math.min(nivel, 1.08) * 138; agua.setAttribute('y', 210 - h); agua.setAttribute('height', h); };
    const reiniciar = () => { nivel = 0; pintarAgua(); res.textContent = ''; p1.className = 'on'; p2.className = ''; $('#j-gotas').setAttribute('opacity', 0); mate.classList.remove('tiembla'); };
    const cicloTemp = t => { if (est !== 'temp') return; temp = 70 + 30 * Math.sin((t - t0) / 330); aguja.style.left = ((temp - 40) / 60 * 100) + '%'; raf = requestAnimationFrame(cicloTemp); };
    const cicloCebar = t => {
      if (!cebando) return; const dt = Math.min(.05, (t - tAnt) / 1000); tAnt = t;
      nivel += dt * .34 * (1 + nivel * 1.3); pintarAgua();
      if (nivel >= 1.06) return terminar();
      raf = requestAnimationFrame(cicloCebar);
    };
    const terminar = () => {
      cebando = false; chorroOff(); $('#j-chorro').setAttribute('opacity', 0); est = 'fin';
      const okN = nivel >= .735 && nivel <= .86, volco = nivel >= 1.06; let m;
      p2.className = okN ? 'ok' : 'mal';
      if (volco) { $('#j-gotas').setAttribute('opacity', 1); mate.classList.add('tiembla'); }
      if (okT && okN) m = 'Mate perfecto. Ya podés pagar la deuda.';
      else if (!okT) m = temp > 82 ? `Agua a ${Math.round(temp)}°: quemaste la yerba.` : `Agua a ${Math.round(temp)}°: mate lavado antes de empezar.`;
      else m = volco ? 'Se volcó. Pedí un repasador.' : nivel < .735 ? 'Quedó corto: eso es medio mate.' : 'Al ras: se toma, pero con cuidado.';
      res.textContent = m; btn.textContent = 'Otra vez';
      if (okT && okN) { racha++; sfx('ok'); if (racha > mejor) { mejor = racha; try { localStorage.setItem('romance.racha', mejor); } catch {} $('#j-racha').textContent = mejor; } } else { racha = 0; sfx('mal'); }
    };
    const apretar = () => {
      if (esperarSoltar) return;
      if (est === 'idle' || est === 'fin') { reiniciar(); est = 'temp'; t0 = performance.now(); btn.textContent = 'Frenar el agua'; esperarSoltar = true; raf = requestAnimationFrame(cicloTemp); return sfx('tic'); }
      if (est === 'temp') { est = 'cebar'; cancelAnimationFrame(raf); okT = temp >= 70 && temp <= 82; p1.className = okT ? 'ok' : 'mal'; p2.className = 'on'; btn.textContent = 'Mantené apretado para cebar'; esperarSoltar = true; return sfx(okT ? 'ok' : 'mal'); }
      if (est === 'cebar' && !cebando) { cebando = true; tAnt = performance.now(); $('#j-chorro').setAttribute('opacity', 1); chorroOn(); raf = requestAnimationFrame(cicloCebar); }
    };
    const soltar = () => { if (esperarSoltar) { esperarSoltar = false; return; } if (cebando) { cancelAnimationFrame(raf); terminar(); } };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); apretar(); });
    addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); apretar(); } });
    btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') soltar(); });
    btn.addEventListener('contextmenu', e => e.preventDefault());
  });

  /* ================= estado de las islas + cuenta regresiva ================= */
  seguro('estado', () => {
    const INI = new Date(2027, 3, 5), FIN = new Date(2027, 5, 27, 23, 59), caja = $('#estado'), t = $('#est-t'), s = $('#est-s'), reloj = $('#reloj');
    const celdas = ['días', 'hs', 'min', 'seg'].map(n => { const d = document.createElement('div'), b = document.createElement('b'), sm = document.createElement('small'); sm.textContent = n; d.append(b, sm); reloj.append(d); return b; });
    const tic = () => {
      const a = new Date();
      if (a < INI) {
        let r = Math.floor((INI - a) / 1000); const v = [Math.floor(r / 86400), Math.floor(r % 86400 / 3600), Math.floor(r % 3600 / 60), r % 60];
        celdas.forEach((c, i) => { c.textContent = String(v[i]).padStart(2, '0'); });
        t.textContent = 'El primer buzón abre el 5 de abril de 2027'; s.textContent = 'Mientras tanto, el buzón digital ya está abierto.'; reloj.hidden = false;
      } else if (a <= FIN) {
        reloj.hidden = true; const hoy = a.getDay() === 3 || a.getDay() === 4; caja.classList.toggle('hoy', hoy);
        if (hoy) { t.textContent = 'Hoy hay isla Buzón Romance'; s.textContent = 'En Coto y Jumbo del AMBA. Dejá tu postal y llevate la muestra.'; }
        else { const p = new Date(a); p.setDate(p.getDate() + ((3 - p.getDay() + 7) % 7 || 7)); t.textContent = 'Próxima isla: ' + p.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }); s.textContent = 'Miércoles y jueves en Coto y Jumbo del AMBA.'; }
      } else { reloj.hidden = true; t.textContent = 'La campaña en la calle terminó'; s.textContent = 'El buzón digital sigue abierto: la deuda no prescribe.'; }
    };
    tic(); setInterval(tic, 1000);
  });
})();
