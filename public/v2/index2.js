/* gte.studio v2 - interactions, motion, hero lattice canvas */

(() => {
  const reduceMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Mobile nav ---- */
  const menu = document.querySelector('#nav-menu');
  const toggle = document.querySelector('[data-nav-toggle]');
  const close = document.querySelector('[data-nav-close]');
  const navLinks = [...document.querySelectorAll('[data-nav-link]')];

  const setMenu = (open) => {
    if (!menu || !toggle) return;
    menu.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle?.addEventListener('click', () => setMenu(true));
  close?.addEventListener('click', () => setMenu(false));
  menu?.addEventListener('click', (event) => {
    if (event.target.closest('[data-nav-link], .btn')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });

  const sections = navLinks
    .map((link) => document.querySelector(link.hash))
    .filter(Boolean);

  if (sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of navLinks) {
            link.setAttribute('aria-current', String(link.hash === `#${entry.target.id}`));
          }
        }
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    for (const section of sections) observer.observe(section);
  }

  /* ---- Tabs ---- */
  const tabRoot = document.querySelector('[data-tabs]');
  let activateTab = () => {};
  if (tabRoot) {
    const buttons = [...tabRoot.querySelectorAll('[data-tab]')];
    const panels = [...document.querySelectorAll('[data-panel]')];

    activateTab = (id) => {
      for (const button of buttons) {
        const selected = button.dataset.tab === id;
        button.setAttribute('aria-selected', String(selected));
      }
      for (const panel of panels) {
        const active = panel.dataset.panel === id;
        panel.dataset.active = String(active);
        panel.hidden = !active;
      }
    };

    tabRoot.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tab]');
      if (!button) return;
      activateTab(button.dataset.tab);
    });

    tabRoot.addEventListener('keydown', (event) => {
      const current = event.target.closest('[data-tab]');
      if (!current) return;
      const index = buttons.indexOf(current);
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const next = buttons[(index + 1) % buttons.length];
        next.focus();
        activateTab(next.dataset.tab);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prev = buttons[(index - 1 + buttons.length) % buttons.length];
        prev.focus();
        activateTab(prev.dataset.tab);
      }
    });

    const hashTab = {
      '#services': 'distribution',
      '#distribution': 'distribution',
      '#fde': 'fde',
      '#ai-services': 'ai',
      '#platforms': 'platforms',
      '#testing': 'testing',
      '#security': 'security',
      '#compliance': 'security',
    };
    if (hashTab[location.hash]) activateTab(hashTab[location.hash]);
    window.addEventListener('hashchange', () => {
      if (hashTab[location.hash]) activateTab(hashTab[location.hash]);
    });
  }

  /* ---- Industry toggle ---- */
  const industryToggle = document.querySelector('[data-industry-toggle]');
  if (industryToggle) {
    const buttons = [...industryToggle.querySelectorAll('[data-track]')];
    const panels = [...document.querySelectorAll('[data-track-panel]')];

    industryToggle.addEventListener('click', (event) => {
      const button = event.target.closest('[data-track]');
      if (!button) return;
      const id = button.dataset.track;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const panel of panels) {
        const active = panel.dataset.trackPanel === id;
        panel.dataset.active = String(active);
      }
    });
  }

  /* ---- Smooth scroll + GSAP ---- */
  const bootMotion = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    if (!reduceMotion() && typeof Lenis !== 'undefined') {
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    if (reduceMotion()) return;

    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        }
      );
    });

    const pipeline = document.querySelector('[data-pipeline]');
    const progress = document.querySelector('[data-pipeline-progress]');
    const steps = [...document.querySelectorAll('[data-pipeline-step]')];
    if (pipeline && progress && steps.length) {
      ScrollTrigger.create({
        trigger: pipeline,
        start: 'top 70%',
        end: 'bottom 40%',
        onUpdate: (self) => {
          progress.style.height = `${self.progress * 100}%`;
          const index = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
          steps.forEach((step, i) => {
            step.dataset.active = String(i <= index);
          });
        },
      });
    }

    // Trigger positions are measured before webfonts and the hero canvas settle,
    // so recompute once the layout is final or reveals below the fold never fire.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    if (document.fonts?.ready) document.fonts.ready.then(refresh);
  };

  /* ---- Hero lattice background ---- */
  const bootHero = () => {
    const canvas = document.querySelector('[data-hero-bg]');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const cellFor = (w) => (w < 640 ? 13 : w < 1100 ? 15 : 18);
    const still = reduceMotion();

    let cell = 18;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;

    // The lattice palette lives in CSS so it follows the light/dark tokens
    const readPalette = () => {
      const s = getComputedStyle(document.documentElement);
      const num = (name, fallback) => {
        const value = parseFloat(s.getPropertyValue(name));
        return Number.isFinite(value) ? value : fallback;
      };
      return {
        line: s.getPropertyValue('--lattice-line').trim() || 'rgba(255, 255, 255, 0.055)',
        cell: s.getPropertyValue('--lattice-cell-rgb').trim() || '148 163 184',
        accent: s.getPropertyValue('--lattice-accent-rgb').trim() || '16 185 129',
        cellBase: num('--lattice-cell-base', 0.06),
        cellRange: num('--lattice-cell-range', 0.14),
      };
    };

    let palette = readPalette();

    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      cell = cellFor(width);
      cols = Math.ceil(width / cell) + 1;
      rows = Math.ceil(height / cell) + 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Deterministic per-cell noise so accent cells stay put as the field drifts
    const hash = (x, y) => {
      const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return n - Math.floor(n);
    };

    const field = (cx, cy, t) =>
      Math.sin(cx * 0.085 + t) * 0.6 +
      Math.sin(cy * 0.155 - t * 0.75) * 0.5 +
      Math.sin((cx + cy) * 0.062 + t * 0.45) * 0.5 +
      Math.sin((cx - cy * 1.4) * 0.038 - t * 0.3) * 0.4;

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height);

      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = Math.round(c * cell) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = Math.round(r * cell) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.strokeStyle = palette.line;
      ctx.lineWidth = 1;
      ctx.stroke();

      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const v = field(cx, cy, t);
          if (v < 0.62) continue;
          const seed = hash(cx, cy);
          // Dissolve the boundary into scattered cells instead of a hard edge
          if (v < 1) {
            if (seed > (v - 0.62) / 0.38) continue;
          }
          const x = cx * cell;
          const y = cy * cell;
          const edge = Math.min((v - 0.62) / 0.95, 1);

          // Accent cells scattered anywhere in the drifting field, each
          // fading in and out on its own phase
          const spark = hash(cx * 1.7 + 9.3, cy * 2.3 + 4.1);
          if (spark > 0.95) {
            const twinkle = Math.sin(t * 1.3 + spark * 97);
            if (twinkle > -0.3) {
              const fade = Math.min((twinkle + 0.3) / 1.1, 1);
              ctx.fillStyle = `rgb(${palette.accent} / ${(0.18 + edge * 0.45) * fade})`;
              ctx.fillRect(x + 3, y + 3, cell - 5, cell - 5);
              continue;
            }
          }
          ctx.fillStyle = `rgb(${palette.cell} / ${palette.cellBase + edge * palette.cellRange})`;
          ctx.fillRect(x + 1, y + 1, cell - 1, cell - 1);
        }
      }
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (now - last < 1000 / 30) return;
      last = now;
      time += 0.0065;
      draw(time);
    };

    const render = () => {
      fit();
      if (still) {
        draw(0.6);
        return;
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    render();

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        fit();
        if (still) draw(0.6);
      }, 150);
    });

    const schemeQuery = window.matchMedia('(prefers-color-scheme: light)');
    const onScheme = () => {
      palette = readPalette();
      if (still) draw(0.6);
    };
    if (schemeQuery.addEventListener) schemeQuery.addEventListener('change', onScheme);
    else schemeQuery.addListener(onScheme);

    if ('IntersectionObserver' in window && !still) {
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0 }
      ).observe(canvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (still) return;
      if (document.hidden) stop();
      else if (!raf) raf = requestAnimationFrame(frame);
    });
  };

  const start = () => {
    bootMotion();
    bootHero();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(start, 50));
  } else {
    setTimeout(start, 50);
  }
})();
