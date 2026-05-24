(() => {
  'use strict';

  /* ============== PORTFOLIO DATA ============== */
  // id = unsplash photo id, cat = filter category, alt = russian alt-text
  const PHOTOS = [
    { id: '1511285560929-80b456fea0bc', cat: 'ceremony', alt: 'Выездная церемония в осеннем лесу' },
    { id: '1519741497674-611481863552', cat: 'couple',   alt: 'Поцелуй жениха и невесты' },
    { id: '1525772764200-be829a350797', cat: 'details',  alt: 'Обручальные кольца на букете' },
    { id: '1465495976277-4387d4b0b4c6', cat: 'couple',   alt: 'Молодожёны в осеннем поле' },
    { id: '1591604466107-ec97de577aff', cat: 'portrait', alt: 'Портрет невесты в фате' },
    { id: '1469371670807-013ccf25f16a', cat: 'couple',   alt: 'Пара идёт по аллее' },
    { id: '1521577352947-9bb58764b69a', cat: 'details',  alt: 'Букет невесты крупным планом' },
    { id: '1606490194859-07c18c9f0968', cat: 'ceremony', alt: 'Обмен кольцами на церемонии' },
    { id: '1519225421980-715cb0215aed', cat: 'portrait', alt: 'Невеста у окна с букетом' },
    { id: '1583939003579-730e3918a45a', cat: 'couple',   alt: 'Молодожёны на фоне заката' },
    { id: '1537907510278-10acdb198d0f', cat: 'details',  alt: 'Свадебные туфли на стуле' },
    { id: '1519671482749-fd09be7ccebf', cat: 'couple',   alt: 'Пара обнимается у воды' },
    { id: '1525258946800-98cfd641d0de', cat: 'portrait', alt: 'Невеста в саду' },
    { id: '1606216794074-735e91aa2c92', cat: 'couple',   alt: 'Жених и невеста смеются' },
    { id: '1606800052052-a08af7148866', cat: 'details',  alt: 'Свадебный торт с цветами' },
    { id: '1519010470100-7c3776057f43', cat: 'ceremony', alt: 'Гости на церемонии' },
    { id: '1606216794133-c69deec4c61a', cat: 'portrait', alt: 'Портрет жениха' },
    { id: '1494774157365-9e04c6720e47', cat: 'details',  alt: 'Винтажный декор стола' }
  ];

  const INSTAGRAM = [
    '1519741497674-611481863552',
    '1465495976277-4387d4b0b4c6',
    '1591604466107-ec97de577aff',
    '1525772764200-be829a350797',
    '1606490194859-07c18c9f0968',
    '1521577352947-9bb58764b69a',
    '1583939003579-730e3918a45a',
    '1606216794074-735e91aa2c92',
    '1469371670807-013ccf25f16a',
    '1519225421980-715cb0215aed',
    '1537907510278-10acdb198d0f',
    '1519671482749-fd09be7ccebf'
  ];

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const unsplash = (id, { w = 1200, fm = 'webp', q = 75 } = {}) =>
    `https://images.unsplash.com/photo-${id}?w=${w}&fm=${fm}&q=${q}`;

  const buildSrcset = (id, fm, widths) =>
    widths.map(w => `${unsplash(id, { w, fm })} ${w}w`).join(', ');

  /* ============== RENDER PORTFOLIO ============== */
  function renderPortfolio() {
    const root = $('#masonry');
    if (!root) return;

    const html = PHOTOS.map((p, i) => {
      const widths = [400, 800, 1200];
      const sizes = '(max-width: 700px) 100vw, (max-width: 1024px) 50vw, 33vw';
      const isFirst = i === 0;
      return `
        <figure data-cat="${p.cat}" data-idx="${i}" style="animation-delay:${(i % 6) * 70}ms">
          <picture>
            <source type="image/avif"
                    srcset="${buildSrcset(p.id, 'avif', widths)}"
                    sizes="${sizes}">
            <source type="image/webp"
                    srcset="${buildSrcset(p.id, 'webp', widths)}"
                    sizes="${sizes}">
            <img src="${unsplash(p.id, { w: 800, fm: 'jpg', q: 80 })}"
                 alt="${p.alt}"
                 ${isFirst ? 'fetchpriority="high"' : 'loading="lazy"'}
                 decoding="async">
          </picture>
        </figure>`;
    }).join('');

    root.innerHTML = html;
  }

  /* ============== FILTERS ============== */
  function initFilters() {
    const buttons = $$('#filters .filter');
    const figures = $$('#masonry figure');

    buttons.forEach(btn => btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      buttons.forEach(b => b.classList.toggle('is-active', b === btn));
      figures.forEach(fig => {
        const match = (f === 'all' || fig.dataset.cat === f);
        fig.classList.toggle('is-hidden', !match);
      });
    }));
  }

  /* ============== LIGHTBOX ============== */
  const lb = {
    el: $('#lightbox'),
    img: $('#lbImg'),
    counter: $('#lbCounter'),
    list: [],
    i: 0,
    open(idx, items) {
      this.list = items;
      this.i = idx;
      this.el.hidden = false;
      requestAnimationFrame(() => this.el.classList.add('is-open'));
      this.el.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      this.render();
    },
    close() {
      this.el.classList.remove('is-open');
      this.el.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      setTimeout(() => { this.el.hidden = true; }, 250);
    },
    next() { this.i = (this.i + 1) % this.list.length; this.render(); },
    prev() { this.i = (this.i - 1 + this.list.length) % this.list.length; this.render(); },
    render() {
      const p = this.list[this.i];
      // preload + swap
      const fresh = new Image();
      fresh.onload = () => {
        this.img.src = fresh.src;
        this.img.alt = p.alt;
      };
      fresh.src = unsplash(p.id, { w: 1800, fm: 'webp', q: 85 });
      this.counter.textContent = `${this.i + 1} / ${this.list.length}`;

      // preload neighbours
      [1, -1].forEach(d => {
        const n = this.list[(this.i + d + this.list.length) % this.list.length];
        new Image().src = unsplash(n.id, { w: 1800, fm: 'webp', q: 85 });
      });
    }
  };

  function initLightbox() {
    $('#masonry').addEventListener('click', e => {
      const fig = e.target.closest('figure');
      if (!fig) return;
      const visible = $$('#masonry figure:not(.is-hidden)');
      const items = visible.map(f => PHOTOS[+f.dataset.idx]);
      const idx = visible.indexOf(fig);
      lb.open(idx, items);
    });

    $('.lb-close', lb.el).addEventListener('click', () => lb.close());
    $('.lb-next', lb.el).addEventListener('click', () => lb.next());
    $('.lb-prev', lb.el).addEventListener('click', () => lb.prev());
    lb.el.addEventListener('click', e => { if (e.target === lb.el) lb.close(); });

    document.addEventListener('keydown', e => {
      if (lb.el.hidden) return;
      if (e.key === 'Escape')     lb.close();
      else if (e.key === 'ArrowRight') lb.next();
      else if (e.key === 'ArrowLeft')  lb.prev();
    });

    // swipe
    let x0 = null;
    lb.el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.el.addEventListener('touchend',   e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) (dx < 0 ? lb.next() : lb.prev());
      x0 = null;
    }, { passive: true });
  }

  /* ============== HERO SLIDER (NO AUTOPLAY) ============== */
  function initHero() {
    const slides = $$('#heroSlides .slide');
    const dotsBox = $('#heroDots');
    let cur = 0;

    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', `Слайд ${i + 1}`);
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.addEventListener('click', () => go(i));
      dotsBox.appendChild(b);
    });

    function go(i) {
      if (i === cur) return;
      slides[cur].classList.remove('is-active');
      slides[i].classList.add('is-active');
      dotsBox.children[cur].setAttribute('aria-selected', 'false');
      dotsBox.children[i].setAttribute('aria-selected', 'true');
      cur = i;
    }

    $('.hero-arrow.next').addEventListener('click', () => go((cur + 1) % slides.length));
    $('.hero-arrow.prev').addEventListener('click', () => go((cur - 1 + slides.length) % slides.length));

    // keyboard within hero region only
    const hero = $('.hero');
    hero.tabIndex = -1;
    document.addEventListener('keydown', e => {
      if (!lb.el.hidden) return; // lightbox owns arrows when open
      const heroRect = hero.getBoundingClientRect();
      const heroVisible = heroRect.bottom > 100 && heroRect.top < window.innerHeight / 2;
      if (!heroVisible) return;
      if (e.key === 'ArrowRight') go((cur + 1) % slides.length);
      else if (e.key === 'ArrowLeft') go((cur - 1 + slides.length) % slides.length);
    });
  }

  /* ============== INSTAGRAM ============== */
  function renderInstagram() {
    const root = $('#igGrid');
    if (!root) return;
    root.innerHTML = INSTAGRAM.map((id, i) => `
      <a href="https://instagram.com/anna.morozova.photo" target="_blank" rel="noopener" aria-label="Открыть пост в Instagram">
        <picture>
          <source type="image/avif" srcset="${unsplash(id, { w: 400, fm: 'avif' })} 400w, ${unsplash(id, { w: 800, fm: 'avif' })} 800w" sizes="(max-width: 700px) 33vw, 16vw">
          <source type="image/webp" srcset="${unsplash(id, { w: 400, fm: 'webp' })} 400w, ${unsplash(id, { w: 800, fm: 'webp' })} 800w" sizes="(max-width: 700px) 33vw, 16vw">
          <img src="${unsplash(id, { w: 600, fm: 'jpg', q: 80 })}" alt="Кадр из инстаграма Анны Морозовой" loading="lazy" decoding="async" width="400" height="400">
        </picture>
      </a>
    `).join('');
  }

  /* ============== HEADER + NAV + SMOOTH SCROLL ============== */
  function initHeader() {
    const header = $('.site-header');
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const burger = $('.burger');
    const nav = $('.nav');
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', e => {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ============== CONTACT FORM ============== */
  function initForm() {
    const form = $('#bookForm');
    const ok = $('#formSuccess');
    if (!form) return;

    // set min date = today
    const dateInput = form.querySelector('input[type="date"]');
    const today = new Date().toISOString().slice(0, 10);
    dateInput.min = today;

    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      if (!data.name || !data.contact || !data.date) {
        form.reportValidity();
        return;
      }
      // would POST to backend here
      ok.hidden = false;
      form.querySelectorAll('input, select, textarea, button').forEach(el => el.disabled = true);
    });
  }

  /* ============== BOOT ============== */
  document.addEventListener('DOMContentLoaded', () => {
    renderPortfolio();
    initFilters();
    initLightbox();
    initHero();
    renderInstagram();
    initHeader();
    initForm();
  });
})();
