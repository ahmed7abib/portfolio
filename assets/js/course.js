/* =========================================================
   Ahmed Habib — Portfolio
   course.js  ·  theme, language, reveal, progress & TOC
   Shared by the course reading pages (courses/*.html).
   Uses the same localStorage keys as main.js so the
   theme & language stay in sync across the whole site.
   ========================================================= */
(function () {
    'use strict';

    const root = document.documentElement;
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    /* ---------- Theme (dark / light) — persisted ---------- */
    const THEME_KEY = 'ah-theme';
    const themeToggle = $('#theme-toggle');

    const themeColor = document.querySelector('meta[name="theme-color"]');
    const darkQuery = matchMedia('(prefers-color-scheme: dark)');
    const systemTheme = () => (darkQuery.matches ? 'dark' : 'light');

    const applyTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        themeColor?.setAttribute('content', theme === 'dark' ? '#0a0f0d' : '#f5f7f6');
    };

    applyTheme(localStorage.getItem(THEME_KEY) || systemTheme());

    darkQuery.addEventListener('change', () => {
        if (!localStorage.getItem(THEME_KEY)) applyTheme(systemTheme());
    });

    themeToggle?.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
    });

    /* ---------- Language (EN / AR) — persisted, RTL aware ---------- */
    const LANG_KEY = 'ah-lang';
    const langToggle = $('#lang-toggle');
    const langLabel = $('#lang-label');

    const setLanguage = (lang) => {
        const isAr = lang === 'ar';
        root.setAttribute('lang', lang);
        root.setAttribute('dir', isAr ? 'rtl' : 'ltr');

        $$('[data-en][data-ar]').forEach((el) => {
            const val = el.getAttribute(isAr ? 'data-ar' : 'data-en');
            if (val !== null) el.textContent = val;
        });

        if (langLabel) langLabel.textContent = isAr ? 'EN' : 'AR';
        document.title = (isAr && root.dataset.titleAr) ? root.dataset.titleAr
            : (root.dataset.titleEn || document.title);
        localStorage.setItem(LANG_KEY, lang);
    };

    langToggle?.addEventListener('click', () => {
        const next = root.getAttribute('lang') === 'ar' ? 'en' : 'ar';
        setLanguage(next);
    });

    setLanguage(localStorage.getItem(LANG_KEY) || 'en');

    /* ---------- Reading progress bar ---------- */
    const bar = $('#reading-progress');
    const updateProgress = () => {
        const h = document.documentElement;
        const scrolled = h.scrollTop;
        const height = h.scrollHeight - h.clientHeight;
        const pct = height > 0 ? (scrolled / height) * 100 : 0;
        if (bar) bar.style.width = pct + '%';
        $('#to-top')?.classList.toggle('is-visible', scrolled > 500);
    };

    /* ---------- TOC active highlighting ---------- */
    const tocLinks = $$('.toc__link');
    const sections = tocLinks
        .map((l) => $(l.getAttribute('href')))
        .filter(Boolean);

    const updateToc = () => {
        let current = '';
        const pos = window.scrollY + 140;
        sections.forEach((sec) => {
            if (pos >= sec.offsetTop) current = sec.id;
        });
        tocLinks.forEach((l) =>
            l.classList.toggle('is-active', l.getAttribute('href') === '#' + current)
        );
    };

    window.addEventListener('scroll', () => {
        updateProgress();
        updateToc();
    }, { passive: true });
    updateProgress();
    updateToc();

    /* ---------- Exercise answers (animated show / hide) ---------- */
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

    const toggleAnswer = (answer, toggle) => {
        const willOpen = !answer.open || answer.classList.contains('is-closing');
        const startHeight = answer.offsetHeight;

        answer.getAnimations().forEach((animation) => animation.cancel());
        answer.classList.toggle('is-closing', !willOpen);
        answer.classList.add('is-animating');
        answer.open = true;

        const endHeight = willOpen ? answer.offsetHeight : toggle.offsetHeight;
        const animation = answer.animate(
            { height: [`${startHeight}px`, `${endHeight}px`] },
            { duration: 300, easing: 'ease' }
        );

        animation.onfinish = () => {
            answer.open = willOpen;
            answer.classList.remove('is-closing', 'is-animating');
        };
    };

    $$('.answer').forEach((answer) => {
        const toggle = $('.answer__toggle', answer);
        toggle.addEventListener('click', (event) => {
            if (reducedMotion.matches) return;
            event.preventDefault();
            toggleAnswer(answer, toggle);
        });
    });

    /* ---------- Scroll to top ---------- */
    $('#to-top')?.addEventListener('click', () =>
        window.scrollTo({ top: 0, behavior: 'smooth' })
    );

    /* ---------- Reveal on scroll ---------- */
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
            { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
        );
        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }
})();
