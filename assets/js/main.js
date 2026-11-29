(() => {
  const nav = document.getElementById('nav');
  const menuToggle = document.getElementById('menuToggle');
  const modal = document.getElementById('bookingModal');
  const form = document.getElementById('bookingForm');
  const formError = document.getElementById('formError');
  const packageSelect = document.getElementById('package_id');
  const closeBtn = document.getElementById('closeBooking');

  const isPhoneEarly = () => window.matchMedia('(max-width: 640px)').matches;

  // Прелоадер: на телефоне короче и легче
  const runPreloader = () => {
    const preloader = document.getElementById('preloader');
    const icons = Array.from(document.querySelectorAll('.preloader-icon'));
    const bar = document.querySelector('.preloader-bar-fill');
    if (!preloader || !icons.length) {
      document.body.classList.remove('is-loading');
      return;
    }

    const phone = isPhoneEarly();
    const total = phone ? 720 : 1500;
    const step = total / icons.length;
    const started = performance.now();
    const easeOut = (t) => 1 - Math.pow(1 - t, 2.4);

    const tickBar = (now) => {
      const t = Math.min(1, (now - started) / total);
      if (bar) bar.style.width = `${easeOut(t) * 100}%`;
      if (t < 1) requestAnimationFrame(tickBar);
    };
    requestAnimationFrame(tickBar);

    if (!phone) {
      icons.forEach((icon) => {
        icon.querySelectorAll('.preloader-glyph svg *').forEach((el) => {
          try {
            el.setAttribute('pathLength', '1');
          } catch (_) { /* ignore */ }
        });
      });
    }

    icons.forEach((icon, i) => {
      setTimeout(() => {
        icon.classList.add('is-active');
        if (!phone) {
          setTimeout(() => icon.classList.add('is-done'), Math.max(220, step * 0.75));
        } else {
          icon.classList.add('is-done');
        }
      }, i * step);
    });

    setTimeout(() => {
      if (bar) bar.style.width = '100%';
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.left = '';
      document.body.style.right = '';
      setTimeout(() => preloader.remove(), phone ? 350 : 560);
    }, total + (phone ? 20 : 60));
  };

  runPreloader();

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      menuToggle.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuToggle.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Шапка просто прилипает (без желе)
  const header = document.querySelector('.site-header');
  if (header) {
    const onScrollHeader = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      header.classList.toggle('is-stuck', y > 8);
    };
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();
  }

  const openModal = (packageId = '') => {
    if (!modal) return;
    if (packageSelect && packageId) {
      packageSelect.value = String(packageId);
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-package') || '');
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // anti-bot: JS-токен (без видимой капчи)
  const armAntibot = () => {
    if (!form) return;
    const jsField = document.getElementById('jsToken');
    const token = form.getAttribute('data-js-token') || '';
    if (jsField) jsField.value = token;
  };
  armAntibot();

  // Static demonstration only: no request, persistence or real checkout.
      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        formError.textContent = '';
        if (!form.checkValidity()) { form.reportValidity(); return; }
        const selected = window.DEMO_PACKAGES?.[packageSelect.value];
        if (!selected) { formError.textContent = 'Выберите услугу.'; return; }
        let panel = document.getElementById('demoPayment');
        if (!panel) {
          panel = document.createElement('section');
          panel.id = 'demoPayment'; panel.className = 'demo-payment';
          panel.setAttribute('role', 'status'); panel.tabIndex = -1;
          form.append(panel);
        }
        panel.replaceChildren();
        const heading = document.createElement('h4'); heading.textContent = 'Демонстрация оплаты';
        const service = document.createElement('p'); service.textContent = selected.title;
        const amount = document.createElement('p'); amount.textContent = new Intl.NumberFormat('ru-RU').format(selected.amount) + ' ₽';
        const note = document.createElement('p'); note.textContent = 'На основном сайте откроется Robokassa. Здесь данные не отправляются, оплата не проводится.';
        panel.append(heading, service, amount, note); panel.focus();
        panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });

      const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  // FAQ: на телефоне/планшете — нативный <details>, без тяжёлой grid-анимации
  const faqMobile = () => window.matchMedia('(max-width: 980px)').matches;

  document.querySelectorAll('.faq-item').forEach((item) => {
    const summary = item.querySelector('summary');
    const panel = item.querySelector('.faq-answer');
    if (!summary || !panel) return;

    summary.addEventListener('click', (e) => {
      if (faqMobile()) {
        return;
      }

      e.preventDefault();
      if (item.classList.contains('is-animating')) return;

      if (item.open) {
        item.classList.add('is-animating');
        panel.style.gridTemplateRows = '0fr';
        const onEnd = (ev) => {
          if (ev.propertyName !== 'grid-template-rows') return;
          panel.removeEventListener('transitionend', onEnd);
          item.open = false;
          item.classList.remove('is-animating');
        };
        panel.addEventListener('transitionend', onEnd);
      } else {
        item.classList.add('is-animating');
        item.open = true;
        panel.style.gridTemplateRows = '0fr';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            panel.style.gridTemplateRows = '1fr';
          });
        });
        const onEnd = (ev) => {
          if (ev.propertyName !== 'grid-template-rows') return;
          panel.removeEventListener('transitionend', onEnd);
          item.classList.remove('is-animating');
        };
        panel.addEventListener('transitionend', onEnd);
      }
    });
  });

  const isMobile = () => window.matchMedia('(max-width: 980px)').matches;
  const isPhone = () => window.matchMedia('(max-width: 640px)').matches;

  // Аккордеоны: только по клику на телефоне (без авто-открытия при скролле)
  document.querySelectorAll('[data-accordion]').forEach((card) => {
    const head = card.querySelector('.accordion-head');
    if (!head) return;
    head.addEventListener('click', (e) => {
      e.preventDefault();
      if (!isMobile()) return;
      const open = !card.classList.contains('is-open');
      card.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  window.addEventListener('resize', () => {
    if (!isMobile()) {
      document.querySelectorAll('[data-accordion]').forEach((card) => {
        card.classList.remove('is-open');
        const head = card.querySelector('.accordion-head');
        if (head) head.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // Карусель тарифов: свайп + авто; точки всегда = видимая карточка
  const initPricingCarousel = () => {
    const viewport = document.querySelector('#pricingCarousel .pricing-viewport');
    const track = document.getElementById('pricingTrack');
    const dotsWrap = document.getElementById('pricingDots');
    if (!viewport || !track || !dotsWrap) return;

    const slides = Array.from(track.querySelectorAll('.price-card'));
    const dots = Array.from(dotsWrap.querySelectorAll('.pricing-dot'));
    if (slides.length < 2) return;

    let index = 0;
    let programmatic = false;

    const setDots = (i) => {
      index = Math.max(0, Math.min(slides.length - 1, i));
      dots.forEach((dot, di) => {
        const on = di === index;
        dot.classList.toggle('is-active', on);
        dot.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    };

    const nearestIndex = () => {
      const v = viewport.getBoundingClientRect();
      const mid = v.left + v.width / 2;
      let best = 0;
      let bestDist = Infinity;
      slides.forEach((slide, i) => {
        const r = slide.getBoundingClientRect();
        const center = r.left + r.width / 2;
        const dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    };

    const syncFromScroll = () => {
      if (!isPhone()) return;
      setDots(nearestIndex());
    };

    const go = (i, smooth = true) => {
      if (!isPhone()) return;
      const next = ((i % slides.length) + slides.length) % slides.length;
      const slide = slides[next];
      if (!slide) return;

      programmatic = true;
      setDots(next);

      const v = viewport.getBoundingClientRect();
      const s = slide.getBoundingClientRect();
      const delta = s.left + s.width / 2 - (v.left + v.width / 2);
      viewport.scrollBy({ left: delta, behavior: smooth ? 'smooth' : 'auto' });

      window.setTimeout(() => {
        syncFromScroll();
        programmatic = false;
      }, smooth ? 420 : 40);
    };

    let scrollTick = null;
    viewport.addEventListener(
      'scroll',
      () => {
        if (!isPhone()) return;
        if (scrollTick) cancelAnimationFrame(scrollTick);
        scrollTick = requestAnimationFrame(() => {
          if (!programmatic) syncFromScroll();
        });
      },
      { passive: true }
    );

    viewport.addEventListener('scrollend', () => {
      if (!isPhone()) return;
      programmatic = false;
      syncFromScroll();
    });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        if (!isPhone()) return;
        go(Number(dot.dataset.index) || 0, true);
      });
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!isPhone()) {
          viewport.scrollLeft = 0;
          setDots(0);
          return;
        }
        go(index, false);
      }, 150);
    });

    if (isPhone()) {
      setDots(0);
    }
  };

  initPricingCarousel();

  // Карусель «Обо мне» — авто на телефоне
  const initAboutCarousel = () => {
    const root = document.getElementById('aboutCarousel');
    const track = root?.querySelector('.about-carousel-track');
    const dots = Array.from(document.querySelectorAll('#aboutCarouselDots .about-carousel-dot'));
    if (!root || !track || dots.length < 2) return;

    const slides = Array.from(track.querySelectorAll('.about-carousel-slide'));
    let index = 0;
    let timer = null;
    let touching = false;

    const setActive = (i) => {
      index = ((i % slides.length) + slides.length) % slides.length;
      track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
      dots.forEach((dot, di) => {
        const on = di === index;
        dot.classList.toggle('is-active', on);
        dot.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    };

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      stop();
      if (!isPhoneEarly() || touching) return;
      timer = setInterval(() => setActive(index + 1), 3500);
    };

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        setActive(Number(dot.dataset.index) || 0);
        start();
      });
    });

    let startX = 0;
    root.addEventListener(
      'touchstart',
      (e) => {
        touching = true;
        stop();
        startX = e.touches[0].clientX;
      },
      { passive: true }
    );
    root.addEventListener(
      'touchend',
      (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) {
          setActive(index + (dx < 0 ? 1 : -1));
        }
        touching = false;
        start();
      },
      { passive: true }
    );

    const onChange = () => {
      if (isPhoneEarly()) {
        setActive(index);
        start();
      } else {
        stop();
        setActive(0);
      }
    };

    window.addEventListener('resize', () => {
      clearTimeout(onChange._t);
      onChange._t = setTimeout(onChange, 120);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    onChange();
  };

  // about carousel removed — mobile uses hero-style photo fade

  const initCookieBanner = () => {
    const banner = document.getElementById('cookieBanner');
    const accept = document.getElementById('cookieAccept');
    if (!banner || !accept) return;

    const key = 'gulyamova_cookie_ok_v1';
    try {
      if (localStorage.getItem(key) === '1') {
        return;
      }
    } catch (_) {
      /* ignore */
    }

    banner.hidden = false;

    const hide = () => {
      banner.hidden = true;
      try {
        localStorage.setItem(key, '1');
      } catch (_) {
        /* ignore */
      }
    };

    accept.addEventListener('click', hide);
  };

  initCookieBanner();
})();
