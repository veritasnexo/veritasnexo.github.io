/* =========================================================
   Veritas Nexo · Interacciones y animaciones (sin librerías)
   ========================================================= */

/* ---- DATOS DE CONTACTO (PENDIENTE: rellenar antes de publicar) ----
   whatsapp: solo números, con el 502 delante. Ej.: '50212345678'
   correo:   ej. 'hola@veritasnexo.com'                                  */
const CONTACTO = {
  whatsapp: '50237653725',
  correo: 'veritasnexo@gmail.com'
};

(() => {
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Enlaces de WhatsApp y correo ---------- */
  const enlaceWa = (texto) =>
    `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`;
  $$('[data-wa]').forEach((a) => {
    a.href = enlaceWa(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
    if (a.hasAttribute('data-wa-texto') && CONTACTO.whatsapp) {
      a.textContent = 'WhatsApp: +' + CONTACTO.whatsapp.replace(/^502(\d{4})(\d{4})$/, '502 $1 $2');
    }
  });
  $$('[data-correo]').forEach((a) => {
    if (!CONTACTO.correo) return;
    a.href = 'mailto:' + CONTACTO.correo;
    a.textContent = CONTACTO.correo;
    a.hidden = false;
  });
  const anio = $('#anio');
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- Titular palabra por palabra ---------- */
  const titulo = $('[data-split]');
  if (titulo) {
    let i = 0;
    const partir = (nodo) => {
      [...nodo.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((trozo) => {
            if (!trozo) return;
            if (/^\s+$/.test(trozo)) { frag.append(' '); return; }
            const p = document.createElement('span');
            p.className = 'palabra';
            const s = document.createElement('span');
            s.style.setProperty('--i', i++);
            s.textContent = trozo;
            p.append(s);
            frag.append(p);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          partir(n);
        }
      });
    };
    titulo.setAttribute('aria-label', titulo.textContent.replace(/\s+/g, ' ').trim());
    partir(titulo);
    $$('.palabra', titulo).forEach((p) => p.setAttribute('aria-hidden', 'true'));
    requestAnimationFrame(() => requestAnimationFrame(() => titulo.classList.add('listo')));
  }

  /* ---------- Apariciones al hacer scroll (escalonadas) ---------- */
  const grupos = new Map();
  $$('[data-r]').forEach((el) => {
    const padre = el.parentElement;
    const n = grupos.get(padre) || 0;
    el.style.setProperty('--d', n);
    grupos.set(padre, n + 1);
  });
  if ('IntersectionObserver' in window && !reducido) {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('[data-r]').forEach((el) => io.observe(el));
  } else {
    $$('[data-r]').forEach((el) => el.classList.add('visto'));
  }

  /* ---------- Cabecera, progreso, menú activo, scroll ---------- */
  const cab = $('#cabecera');
  const barra = $('.progreso');
  const flotante = $('.wa-flotante');
  const hero = $('#inicio');
  const puente = $('.puente');
  const pasos = $('#pasos');
  const listaPasos = pasos ? $$('.paso', pasos) : [];
  const secciones = $$('main section[id]');
  const linksMenu = $$('.menu > a[href^="#"]:not(.boton)');

  const progresoEn = (el, inicio = 0.85, fin = 0.35) => {
    const r = el.getBoundingClientRect();
    const vh = innerHeight;
    const a = vh * inicio - r.top;
    const total = r.height + vh * (inicio - fin);
    return Math.min(1, Math.max(0, a / total));
  };

  let pendiente = false;
  const alHacerScroll = () => {
    pendiente = false;
    const y = scrollY;
    cab.classList.toggle('scrolled', y > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (flotante) flotante.classList.toggle('visible', y > (hero ? hero.offsetHeight * 0.6 : 320));

    if (puente && !reducido) {
      const p = progresoEn(puente, 0.95, 0.5);
      puente.style.setProperty('--dibujo', (1 - Math.min(1, p * 1.6)).toFixed(4));
      puente.style.setProperty('--luz', p > 0.55 ? 1 : 0);
    }
    if (pasos) {
      const p = reducido ? 1 : progresoEn(pasos, 0.75, 0.45);
      pasos.style.setProperty('--avance', p.toFixed(4));
      listaPasos.forEach((paso, i) => {
        const umbral = listaPasos.length > 1 ? i / (listaPasos.length - 1) : 0;
        paso.classList.toggle('encendido', p >= umbral * 0.98 && p > 0.01 || reducido);
      });
    }
    // enlace activo del menú
    let actual = '';
    secciones.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) actual = s.id; });
    linksMenu.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + actual));
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alHacerScroll); } }, { passive: true });
  addEventListener('resize', alHacerScroll);
  alHacerScroll();

  /* ---------- Menú móvil ---------- */
  const ham = $('#hamburguesa');
  const menu = $('#menu');
  const cerrarMenu = () => {
    ham.setAttribute('aria-expanded', 'false');
    ham.setAttribute('aria-label', 'Abrir menú');
    menu.classList.remove('abierto');
    document.body.style.overflow = '';
  };
  ham.addEventListener('click', () => {
    const abrir = ham.getAttribute('aria-expanded') !== 'true';
    ham.setAttribute('aria-expanded', String(abrir));
    ham.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('abierto', abrir);
    document.body.style.overflow = abrir ? 'hidden' : '';
  });
  $$('a', menu).forEach((a) => a.addEventListener('click', cerrarMenu));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrarMenu(); ham.focus(); } });

  /* ---------- Efectos de puntero (solo escritorio) ---------- */
  if (punteroFino && !reducido) {
    // foco de luz
    $$('[data-luz]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
    // botones magnéticos
    $$('[data-magnet]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * 0.18}px`);
        b.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * 0.3}px`);
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
    // inclinación 3D de la imagen del hero
    const tilt = $('[data-tilt]');
    const visual = $('.hero__visual');
    if (tilt && visual) {
      visual.addEventListener('pointermove', (e) => {
        const r = visual.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty('--ry', `${x * 12}deg`);
        tilt.style.setProperty('--rx', `${-y * 12}deg`);
      });
      visual.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
    }
  }

  /* ---------- Red de nodos del hero (canvas) ---------- */
  const canvas = $('#red');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, nodos = [], raton = { x: -9999, y: -9999 }, activo = true, rafId = 0;
    const DIST = 150;

    const crear = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cantidad = w < 640
        ? Math.round(Math.min(26, Math.max(16, (w * h) / 22000)))
        : Math.round(Math.min(90, Math.max(28, (w * h) / 16000)));
      nodos = Array.from({ length: cantidad }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.8 + 1,
        luz: Math.random() < 0.22
      }));
    };

    const dibujar = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodos.length; i++) {
        const a = nodos[i];
        if (!reducido) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < -20) a.x = w + 20; else if (a.x > w + 20) a.x = -20;
          if (a.y < -20) a.y = h + 20; else if (a.y > h + 20) a.y = -20;
          // atracción suave al ratón
          const dxm = raton.x - a.x, dym = raton.y - a.y, dm = Math.hypot(dxm, dym);
          if (dm < 180) { a.x += dxm * 0.004; a.y += dym * 0.004; }
        }
        for (let j = i + 1; j < nodos.length; j++) {
          const b = nodos[j];
          const dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < DIST * DIST) {
            const o = 1 - Math.sqrt(d) / DIST;
            ctx.strokeStyle = `rgba(30,70,110,${o * 0.22})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        // líneas al ratón
        const dr = Math.hypot(raton.x - a.x, raton.y - a.y);
        if (dr < 190) {
          ctx.strokeStyle = `rgba(14,165,198,${(1 - dr / 190) * 0.5})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(raton.x, raton.y); ctx.stroke();
        }
      }
      for (const n of nodos) {
        if (n.luz) {
          ctx.shadowColor = 'rgba(34,211,238,.9)'; ctx.shadowBlur = 10;
          ctx.fillStyle = 'rgba(34,211,238,.95)';
        } else {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(30,58,95,.55)';
        }
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const bucle = () => { dibujar(); if (activo && !reducido) rafId = requestAnimationFrame(bucle); };
    crear(); bucle();

    let t;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { crear(); if (reducido) dibujar(); }, 150); });
    if (punteroFino) {
      hero.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); raton.x = e.clientX - r.left; raton.y = e.clientY - r.top; });
      hero.addEventListener('pointerleave', () => { raton.x = raton.y = -9999; });
    }
    // pausa cuando no se ve (ahorra batería)
    const pausar = (v) => { const antes = activo; activo = v && !document.hidden; if (activo && !antes && !reducido) { cancelAnimationFrame(rafId); bucle(); } };
    new IntersectionObserver(([e]) => pausar(e.isIntersecting)).observe(hero);
    document.addEventListener('visibilitychange', () => pausar(!document.hidden));
  }

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#formulario');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      ['nombre', 'negocio'].forEach((n) => {
        const campo = form.elements[n];
        const vacio = !campo.value.trim();
        campo.closest('.campo').classList.toggle('error', vacio);
        campo.setAttribute('aria-invalid', String(vacio));
        campo.setAttribute('aria-describedby', 'e-' + n);
        if (vacio && ok) { campo.focus(); ok = false; }
      });
      if (!ok) return;
      const f = form.elements;
      const texto = [
        'Hola Veritas Nexo, quisiera solicitar un diagnóstico digital gratuito.',
        `Nombre: ${f.nombre.value.trim()}`,
        `Negocio: ${f.negocio.value.trim()}`,
        f.web.value.trim() ? `Web actual: ${f.web.value.trim()}` : 'Aún no tengo página web.',
        `Necesito: ${f.interes.value}`
      ].join('\n');
      window.open(enlaceWa(texto), '_blank', 'noopener');
    });
    form.addEventListener('input', (e) => {
      const c = e.target.closest('.campo');
      if (c && c.classList.contains('error') && e.target.value.trim()) { c.classList.remove('error'); e.target.setAttribute('aria-invalid', 'false'); }
    });
  }
})();
