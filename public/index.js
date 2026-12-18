/* gte.studio - interactions, motion, hero lattice canvas */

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

  /* ---- Horizontal scroll sections ----
     Capabilities (two preview variants) and Who We Serve are rebuilt as one
     horizontal line. Desktop: the section pins and vertical scroll drives the
     track. Mobile / reduced motion: native scroll-snap swipe carousel.
     Add ?m=pinned to force the pinned behaviour on small screens (preview). */
  const bootHScroll = (lenis) => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const nav = document.querySelector('[data-nav]');
    const navH = () => (nav ? nav.getBoundingClientRect().height : 68);
    const forcePinned = new URLSearchParams(location.search).get('m') === 'pinned';
    const pinQuery = forcePinned
      ? '(min-width: 0px) and (prefers-reduced-motion: no-preference)'
      : '(min-width: 800px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';
    const IND_RATIO = 1; // same for Who We Serve

    const mk = (tag, cls) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      return node;
    };
    const clean = (node) => {
      const copy = node.cloneNode(true);
      for (const el of [copy, ...copy.querySelectorAll('[id], [data-reveal]')]) {
        el.removeAttribute('id');
        el.removeAttribute('data-reveal');
      }
      return copy;
    };
    const scrollToY = (y, duration = 1.2) => {
      if (lenis) lenis.scrollTo(y, { duration });
      else window.scrollTo({ top: y, behavior: 'auto' });
    };
    const pageTop = (el) => el.getBoundingClientRect().top + window.scrollY;
    const startAtNav = () => `top top+=${navH()}`;

    const variants = []; // Capabilities carousel (kept as a list so the pin/swipe switch stays generic)
    let industries = null;

    /* ---------- Capabilities (one slide per practice area) ---------- */
    const section = document.querySelector('[data-hscroll="capabilities"]');
    const tabButtons = section ? [...section.querySelectorAll('.tabs [data-tab]')] : [];
    const panels = tabButtons.map((b) => section.querySelector(`[data-panel="${b.dataset.tab}"]`));

    if (section && tabButtons.length && panels.every(Boolean)) {
      const groups = panels.map((panel, i) => ({
        label: tabButtons[i].textContent.trim(),
                heading: panel.querySelector(':scope > h3'),
        lead: panel.querySelector(':scope > .lead'),
        grid: panel.querySelector(':scope > div'),
      }));

      const buildShell = (key) => {
        const hs = mk('div', 'hs');
        hs.dataset.variant = key;
        hs.dataset.mode = 'swipe';
        const pinEl = mk('div', 'hs-pin');
        const top = mk('div', 'container hs-top');
        const wrap = mk('div', 'tabs-wrap');
        const tabs = mk('div', 'tabs');
        tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', 'Practice areas');
        tabButtons.forEach((b, i) => {
          const c = b.cloneNode(true);
          for (const attr of ['id', 'aria-controls', 'data-tab']) c.removeAttribute(attr);
          c.dataset.hsTab = String(i);
          c.setAttribute('aria-selected', String(i === 0));
          tabs.append(c);
        });
        wrap.append(tabs);
        top.append(wrap);
        const viewport = mk('div', 'hs-viewport');
        const track = mk('div', 'hs-track');
        viewport.append(track);
        pinEl.append(top, viewport);
        hs.append(pinEl);
        return { key, hs, pinEl, tabs, tabBtns: [...tabs.children], viewport, track, active: 0, st: null };
      };

      const wire = (v) => {
        v.setActive = (i) => {
          if (i === v.active) return;
          v.active = i;
          v.tabBtns.forEach((b, n) => b.setAttribute('aria-selected', String(n === i)));
          const b = v.tabBtns[i];
          if (v.tabs.scrollWidth > v.tabs.clientWidth + 1) {
            const left =
              b.getBoundingClientRect().left - v.tabs.getBoundingClientRect().left + v.tabs.scrollLeft;
            v.tabs.scrollTo({ left: left - (v.tabs.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
          }
          v.fit?.();
        };
        v.tabs.addEventListener('click', (event) => {
          const b = event.target.closest('[data-hs-tab]');
          if (b) v.goTo(Number(b.dataset.hsTab));
        });
        v.tabs.addEventListener('keydown', (event) => {
          const dir = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
          if (!dir) return;
          event.preventDefault();
          const next = (v.active + dir + v.tabBtns.length) % v.tabBtns.length;
          v.tabBtns[next].focus();
          v.goTo(next);
        });
        // Bring the block into view first (used by nav / footer hash links)
        v.jump = (i) => {
          if (v.hs.dataset.mode === 'pin') return v.goTo(i);
          scrollToY(pageTop(v.hs) - navH());
          v.goTo(i, true);
        };
        // Swipe mode: keep the tab bar in sync with native scrolling
        let ticking = false;
        v.viewport.addEventListener(
          'scroll',
          () => {
            if (v.hs.dataset.mode !== 'swipe' || ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
              ticking = false;
              v.setActive(v.indexAt(v.viewport.scrollLeft));
            });
          },
          { passive: true }
        );
        variants.push(v);
      };

      /* Variant A - one full-width slide per practice area */
      const A = buildShell('A');
      groups.forEach((g, i) => {
        const slide = mk('div', 'hs-slide');
        // Four boxes in the first row for the card-heavy areas (no orphan gaps)
        if ([0, 1, 2, 5].includes(i)) slide.classList.add('hs-cols-4');
        const inner = mk('div', 'container');
        inner.append(clean(g.heading), clean(g.lead), clean(g.grid));
        slide.append(inner);
        A.track.append(slide);
      });
      A.slides = [...A.track.children];
      A.slideW = () => A.viewport.clientWidth;
      A.indexAt = (x) => Math.min(A.slides.length - 1, Math.max(0, Math.round(x / Math.max(1, A.slideW()))));
      A.fit = () => {
        // Swipe mode: size the viewport to the visible slide so short slides leave no gap
        A.viewport.style.height =
          A.hs.dataset.mode === 'swipe' ? `${A.slides[A.active].offsetHeight}px` : '';
      };
      A.goTo = (i, instant) => {
        if (A.hs.dataset.mode === 'pin' && A.st) {
          const prog = A.settle[i] / A.tl.duration();
          scrollToY(A.st.start + prog * (A.st.end - A.st.start));
        } else {
          A.viewport.scrollTo({ left: i * A.slideW(), behavior: instant ? 'auto' : 'smooth' });
          A.setActive(i);
        }
      };
      A.enterPin = () => {
        A.hs.dataset.mode = 'pin';
        A.viewport.style.height = '';
        const vh = window.innerHeight;
        const vpH = A.viewport.clientHeight;
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        A.settle = [];
        A.rest = []; // [from, to] scroll px where a slide is fully on screen
        // Durations are scroll pixels: one horizontal move, then (if the practice
        // area is taller than the screen) its content scrolls up before the next slide.
        A.slides.forEach((slide, i) => {
          if (i > 0) tl.to(A.track, { x: () => -i * A.slideW(), duration: vh * 0.8, ease: 'power2.inOut' });
          A.settle.push(tl.duration());
          const restFrom = tl.duration();
          const content = slide.firstElementChild;
          const overflow = Math.max(0, content.offsetHeight - vpH + 16);
          const last = i === A.slides.length - 1;
          if (overflow > 0) {
            tl.to(content, { y: -overflow, duration: overflow });
            tl.to({}, { duration: vh * (last ? 0.1 : 0.2) });
          } else {
            tl.to({}, { duration: vh * (last ? 0.25 : 0.5) });
          }
          A.rest.push([restFrom, tl.duration()]);
        });
        A.tl = tl;
        A.st = ScrollTrigger.create({
          animation: tl,
          trigger: A.pinEl,
          start: startAtNav,
          end: `+=${tl.duration()}`,
          pin: true,
          scrub: 0.3,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: () => A.setActive(A.indexAt(-gsap.getProperty(A.track, 'x'))),
        });
      };
      wire(A);

      // Never come to rest between two slides: once scrolling stops mid-move,
      // glide to the nearest edge where a slide is fully in place
      let snapTimer = 0;
      window.addEventListener(
        'scroll',
        () => {
          if (A.hs.dataset.mode !== 'pin' || !A.st) return;
          clearTimeout(snapTimer);
          snapTimer = setTimeout(() => {
            if (A.hs.dataset.mode !== 'pin' || !A.st) return;
            const p = window.scrollY - A.st.start;
            if (p <= 0 || p >= A.st.end - A.st.start) return;
            if (A.rest.some(([from, to]) => p >= from - 1 && p <= to + 1)) return;
            let best = 0;
            let gap = Infinity;
            for (const edge of A.rest.flat()) {
              if (Math.abs(edge - p) < gap) {
                gap = Math.abs(edge - p);
                best = edge;
              }
            }
            scrollToY(A.st.start + best, 0.7);
          }, 160);
        },
        { passive: true }
      );


      // The original tabbed UI stays in the DOM (hidden) as the no-JS fallback
      section.dataset.enhanced = 'true';
      section.append(A.hs);
      A.fit();
    }

    /* ---------- Who We Serve ---------- */
    const indSection = document.querySelector('[data-hscroll="industries"]');
    const indGrid = indSection?.querySelector('.industry-grid');
    if (indSection && indGrid) {
      const row = mk('div', 'hs-row');
      const bar = mk('div', 'hs-progress');
      const fill = mk('span');
      bar.append(fill);
      indGrid.classList.add('hs-row-track');
      indSection.dataset.mode = 'swipe';
      indSection.append(row, bar);
      row.append(indGrid);

      const travel = () => Math.max(1, indGrid.scrollWidth - row.clientWidth);
      // Pinned: slide only until the last card's centre reaches the screen centre
      const pinTravel = () => {
        const last = [...indGrid.children].filter((c) => c.classList.contains('card')).pop();
        if (!last) return travel();
        const g = indGrid.getBoundingClientRect().left;
        const c = last.getBoundingClientRect();
        const centre = c.left - g + c.width / 2;
        // May exceed the natural overflow: the track simply slides further left
        return Math.max(1, centre - row.clientWidth / 2);
      };
      const setBar = (p) => {
        fill.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
      };
      row.addEventListener(
        'scroll',
        () => {
          if (indSection.dataset.mode === 'swipe') setBar(row.scrollLeft / travel());
        },
        { passive: true }
      );
      let indSt = null;
      industries = {
        enterPin: () => {
          indSection.dataset.mode = 'pin';
          const tween = gsap.to(indGrid, {
            x: () => -pinTravel(),
            ease: 'none',
            scrollTrigger: {
              trigger: indSection,
              start: 'center center',
              end: () => `+=${pinTravel() * IND_RATIO}`,
              pin: true,
              scrub: 0.3,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => setBar(self.progress),
            },
          });
          indSt = tween.scrollTrigger;
          setBar(0);
          return tween;
        },
        leavePin: () => {
          indSt = null;
          indSection.dataset.mode = 'swipe';
          gsap.set(indGrid, { clearProps: 'transform' });
          setBar(row.scrollLeft / travel());
        },
      };
    }

    // Snap card by card: when scrolling stops between two cards, glide to the
    // nearest one so a card always sits at the left edge
    if (indSection && indGrid) {
      let indTimer = 0;
      window.addEventListener(
        'scroll',
        () => {
          if (indSection.dataset.mode !== 'pin') return;
          clearTimeout(indTimer);
          indTimer = setTimeout(() => {
            const st = ScrollTrigger.getAll().find((t) => t.trigger === indSection && t.pin);
            if (indSection.dataset.mode !== 'pin' || !st) return;
            const p = window.scrollY - st.start;
            const end = st.end - st.start;
            if (p <= 0 || p >= end) return;
            const padLeft = parseFloat(getComputedStyle(indGrid).paddingLeft) || 0;
            const max = Math.round(end / IND_RATIO);
            let best = 0;
            let gap = Infinity;
            for (const card of indGrid.children) {
              if (!card.classList.contains('card')) continue;
              const point = Math.min(card.offsetLeft - padLeft, max) * IND_RATIO;
              if (Math.abs(point - p) < gap) {
                gap = Math.abs(point - p);
                best = point;
              }
            }
            if (gap > 2) scrollToY(st.start + best, 0.6);
          }, 160);
        },
        { passive: true }
      );
    }

    /* ---------- Pinned (desktop) vs swipe (mobile, reduced motion) ---------- */
    const pinMQ = window.matchMedia(pinQuery);
    let ctx = null;
    let lastWidth = window.innerWidth;
    const leavePin = () => {
      ctx?.revert();
      ctx = null;
      for (const v of variants) {
        v.hs.dataset.mode = 'swipe';
        v.st = null;
        gsap.set(v.track, { clearProps: 'transform' });
        v.fit?.();
      }
      industries?.leavePin();
    };
    const applyMode = () => {
      leavePin();
      if (pinMQ.matches) {
        // Created in document order so pin spacing stacks correctly
        ctx = gsap.context(() => {
          for (const v of variants) v.enterPin();
          industries?.enterPin();
        });
      }
      ScrollTrigger.refresh();
    };
    applyMode();
    pinMQ.addEventListener('change', applyMode);

    // Track and pin lengths depend on width, so rebuild when it changes
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      variants.forEach((v) => v.fit?.());
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        applyMode();
      }, 250);
    });

    /* ---------- Hash links into the practice areas ---------- */
    const slideFor = {
      '#distribution': 0,
      '#fde': 1,
      '#ai-services': 2,
      '#platforms': 3,
      '#testing': 4,
      '#security': 5,
    };
    const first = variants[0];
    if (first) {
      document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href*="#"]');
        const norm = (path) => path.replace(/index\.html$/, '');
        if (!link || link.origin !== location.origin || norm(link.pathname) !== norm(location.pathname)) return;
        const i = slideFor[link.hash];
        if (i === undefined) return;
        event.preventDefault();
        history.pushState(null, '', link.hash);
        first.jump(i);
      });
      window.addEventListener('load', () => {
        const i = slideFor[location.hash];
        if (i !== undefined) setTimeout(() => first.jump(i), 150);
      });
    }

    // Pin positions depend on final widths: recompute once webfonts settle
    if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  };

  /* ---- Smooth scroll + GSAP ---- */
  const bootMotion = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    let lenis = null;
    if (!reduceMotion() && typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Runs for reduced motion too (it falls back to native swipe carousels)
    bootHScroll(lenis);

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
