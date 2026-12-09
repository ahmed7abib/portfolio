/* =========================================================
   Ahmed Habib — Portfolio
   main.js  ·  theme, language, nav, reveal & micro-interactions
   ========================================================= */
(function () {
    'use strict';

    const root = document.documentElement;
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    /* ---------------------------------------------------------
       Preloader
       --------------------------------------------------------- */
    window.addEventListener('load', () => {
        const pre = $('#preloader');
        if (pre) setTimeout(() => pre.classList.add('is-hidden'), 350);
    });

    /* ---------------------------------------------------------
       Theme (dark / light) — persisted
       --------------------------------------------------------- */
    const THEME_KEY = 'ah-theme';
    const themeToggle = $('#theme-toggle');

    const applyTheme = (theme) => root.setAttribute('data-theme', theme);

    const DEFAULT_THEME = 'light';
    applyTheme(localStorage.getItem(THEME_KEY) || DEFAULT_THEME);

    themeToggle?.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
    });

    /* ---------------------------------------------------------
       Language (EN / AR) — persisted, RTL aware
       --------------------------------------------------------- */
    const LANG_KEY = 'ah-lang';
    const langToggle = $('#lang-toggle');
    const langLabel = $('#lang-label');
    let typer = null; // forward ref to retrigger typing on lang change

    const setLanguage = (lang) => {
        const isAr = lang === 'ar';
        root.setAttribute('lang', lang);
        root.setAttribute('dir', isAr ? 'rtl' : 'ltr');

        $$('[data-en][data-ar]').forEach((el) => {
            const val = el.getAttribute(isAr ? 'data-ar' : 'data-en');
            if (val !== null) el.textContent = val;
        });

        if (langLabel) langLabel.textContent = isAr ? 'EN' : 'AR';
        localStorage.setItem(LANG_KEY, lang);

        if (typer) typer.restart();
    };

    langToggle?.addEventListener('click', () => {
        const next = root.getAttribute('lang') === 'ar' ? 'en' : 'ar';
        setLanguage(next);
    });

    /* ---------------------------------------------------------
       Navbar: scrolled state + active link
       --------------------------------------------------------- */
    const navbar = $('#navbar');
    const navLinks = $$('.nav__link');
    const sections = navLinks
        .map((l) => $(l.getAttribute('href')))
        .filter(Boolean);

    const onScroll = () => {
        navbar?.classList.toggle('is-scrolled', window.scrollY > 20);
        $('#to-top')?.classList.toggle('is-visible', window.scrollY > 400);

        let current = '';
        const pos = window.scrollY + 120;
        sections.forEach((sec) => {
            if (pos >= sec.offsetTop) current = sec.id;
        });
        navLinks.forEach((l) =>
            l.classList.toggle('is-active', l.getAttribute('href') === '#' + current)
        );
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------------------------------------------------------
       Mobile navigation drawer
       --------------------------------------------------------- */
    const hamburger = $('#hamburger');
    const nav = $('#nav');

    const closeNav = () => {
        nav?.classList.remove('is-open');
        hamburger?.classList.remove('is-open');
        document.body.classList.remove('nav-open');
    };

    hamburger?.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        hamburger.classList.toggle('is-open', open);
        document.body.classList.toggle('nav-open', open);
    });

    $$('.nav__link').forEach((l) => l.addEventListener('click', closeNav));
    document.addEventListener('click', (e) => {
        if (
            document.body.classList.contains('nav-open') &&
            !nav.contains(e.target) &&
            !hamburger.contains(e.target)
        ) {
            closeNav();
        }
    });

    /* ---------------------------------------------------------
       Scroll to top
       --------------------------------------------------------- */
    $('#to-top')?.addEventListener('click', () =>
        window.scrollTo({ top: 0, behavior: 'smooth' })
    );

    /* ---------------------------------------------------------
       Reveal on scroll
       --------------------------------------------------------- */
    const revealEls = $$('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add('is-visible');
                        obs.unobserve(e.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
        );
        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    /* ---------------------------------------------------------
       Animated counters (about stats)
       --------------------------------------------------------- */
    const animateCount = (el) => {
        const target = +el.dataset.count;
        const dur = 1400;
        const start = performance.now();
        const step = (now) => {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(eased * target);
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    const counters = $$('.stat__num');
    if (counters.length && 'IntersectionObserver' in window) {
        const co = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        animateCount(e.target);
                        obs.unobserve(e.target);
                    }
                });
            },
            { threshold: 0.6 }
        );
        counters.forEach((c) => co.observe(c));
    }

    /* ---------------------------------------------------------
       Typewriter (hero roles)
       --------------------------------------------------------- */
    const Typer = (node) => {
        const roles = {
            en: ['Senior Android Engineer', 'Kotlin Engineer', 'Clean Architecture Advocate', 'Problem Solver'],
            ar: ['Senior Android Engineer', 'Kotlin Engineer', 'من محبي الـ Clean Architecture', 'Problem Solver'],
        };
        let i = 0, j = 0, deleting = false, timer = null;

        const lang = () => (root.getAttribute('lang') === 'ar' ? 'ar' : 'en');

        const tick = () => {
            const list = roles[lang()];
            const word = list[i % list.length];
            j += deleting ? -1 : 1;
            node.textContent = word.slice(0, j);

            let delay = deleting ? 45 : 95;
            if (!deleting && j === word.length) {
                delay = 1600;
                deleting = true;
            } else if (deleting && j === 0) {
                deleting = false;
                i++;
                delay = 350;
            }
            timer = setTimeout(tick, delay);
        };

        return {
            start() { tick(); },
            restart() {
                clearTimeout(timer);
                j = 0;
                deleting = false;
                node.textContent = '';
                tick();
            },
        };
    };

    /* ---------------------------------------------------------
       Recommendations: people list switches the visible quote
       --------------------------------------------------------- */
    const recs = $('#recs');
    if (recs) {
        const tabs = $$('[role="tab"]', recs);
        const panels = tabs.map((t) => $('#' + t.getAttribute('aria-controls')));
        const counter = $('#recs-current');
        let current = 0;

        const select = (index, focus = false) => {
            current = (index + tabs.length) % tabs.length;
            tabs.forEach((t, i) => {
                const on = i === current;
                t.setAttribute('aria-selected', on);
                t.tabIndex = on ? 0 : -1;
                panels[i].toggleAttribute('data-active', on);
            });
            const tab = tabs[current];
            if (focus) tab.focus();
            const strip = tab.parentElement;
            if (strip.scrollWidth > strip.clientWidth) {
                strip.scrollTo({
                    left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2,
                    behavior: 'smooth',
                });
            }
            if (counter) counter.textContent = current + 1;
        };

        tabs.forEach((t, i) => {
            t.addEventListener('click', () => select(i));
            t.addEventListener('keydown', (e) => {
                const rtl = root.getAttribute('dir') === 'rtl';
                const keys = {
                    ArrowDown: 1,
                    ArrowUp: -1,
                    ArrowRight: rtl ? -1 : 1,
                    ArrowLeft: rtl ? 1 : -1,
                };
                if (e.key in keys) {
                    e.preventDefault();
                    select(current + keys[e.key], true);
                } else if (e.key === 'Home' || e.key === 'End') {
                    e.preventDefault();
                    select(e.key === 'Home' ? 0 : tabs.length - 1, true);
                }
            });
        });

        $('#recs-prev')?.addEventListener('click', () => select(current - 1));
        $('#recs-next')?.addEventListener('click', () => select(current + 1));
    }

    const projectFilterButtons = $$('.filter[data-filter]');
    const projectCards = $$('.project[data-type]');

    const showProjectsOfType = (selectedType) => {
        projectCards.forEach((card) => {
            const matchesFilter = selectedType === 'all' || card.dataset.type === selectedType;
            card.hidden = !matchesFilter;
        });
        projectFilterButtons.forEach((button) => {
            const isSelected = button.dataset.filter === selectedType;
            button.classList.toggle('is-active', isSelected);
            button.setAttribute('aria-pressed', isSelected);
        });
    };

    projectFilterButtons.forEach((button) =>
        button.addEventListener('click', () => showProjectsOfType(button.dataset.filter))
    );

    const LOGO_SLIDE_INTERVAL_MS = 3000;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startLogoSlider = (slider) => {
        const track = $('.logo-slider__track', slider);
        const slides = $$('.logo-slider__slide', slider);
        const dots = $$('.logo-slider__dot', slider);
        let currentIndex = 0;
        let timerId = null;
        let isOnScreen = !('IntersectionObserver' in window);
        let isMouseOver = false;

        const showSlide = (index) => {
            currentIndex = (index + slides.length) % slides.length;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            slides.forEach((slide, i) => slide.setAttribute('aria-hidden', i !== currentIndex));
            dots.forEach((dot, i) => dot.setAttribute('aria-current', i === currentIndex));
        };

        const canAutoPlay = () => !prefersReducedMotion && isOnScreen && !isMouseOver && !document.hidden;

        const restartAutoPlay = () => {
            clearInterval(timerId);
            timerId = canAutoPlay() ? setInterval(() => showSlide(currentIndex + 1), LOGO_SLIDE_INTERVAL_MS) : null;
        };

        dots.forEach((dot, i) =>
            dot.addEventListener('click', () => {
                showSlide(i);
                restartAutoPlay();
            })
        );

        slider.addEventListener('pointerenter', (event) => {
            if (event.pointerType !== 'mouse') return;
            isMouseOver = true;
            restartAutoPlay();
        });

        slider.addEventListener('pointerleave', (event) => {
            if (event.pointerType !== 'mouse') return;
            isMouseOver = false;
            restartAutoPlay();
        });

        document.addEventListener('visibilitychange', restartAutoPlay);

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                isOnScreen = entry.isIntersecting;
                restartAutoPlay();
            }).observe(slider);
        }

        showSlide(0);
        restartAutoPlay();
    };

    $$('[data-logo-slider]').forEach(startLogoSlider);

    /* ---------------------------------------------------------
       Init persisted language + start typing
       --------------------------------------------------------- */
    const typedNode = $('#typed');
    if (typedNode) {
        typer = Typer(typedNode);
    }

    const savedLang = localStorage.getItem(LANG_KEY) || 'en';
    setLanguage(savedLang); // applies translations and starts the typer (via restart)
})();
