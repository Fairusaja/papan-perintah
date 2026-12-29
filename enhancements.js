/* Papan Perintah — Optional interaction enhancement layer
   Load AFTER script.js. Does not replace existing tools or event handlers. */
(() => {
  'use strict';
  if (window.__papanPerintahAddonLoaded) return;
  window.__papanPerintahAddonLoaded = true;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const nav = document.querySelector('nav');

  // 1) Reading progress indicator
  const progress = document.createElement('div');
  progress.id = 'ppx-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.append(progress);
  const bar = progress.firstElementChild;

  let ticking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const amount = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    bar.style.transform = `scaleX(${amount})`;
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  // 2) Keep navigation state in sync with the current page/hash.
  const navLinks = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const syncActiveNav = () => {
    const hash = location.hash || '#home';
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === hash;
      link.classList.toggle('ppx-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };
  addEventListener('hashchange', syncActiveNav);
  syncActiveNav();

  // 3) Ambient background responds very gently to a desktop pointer.
  if (finePointer && !reduceMotion) {
    let frame = 0;
    document.addEventListener('pointermove', event => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const x = ((event.clientX / innerWidth) - .5) * 10;
        const y = ((event.clientY / innerHeight) - .5) * 8;
        document.body.style.setProperty('--ppx-bg-x', `${x}px`);
        document.body.style.setProperty('--ppx-bg-y', `${y}px`);
        frame = 0;
      });
    }, { passive: true });
  }

  // 4) Helpful keyboard shortcuts. Avoid hijacking typing in form fields.
  const isTyping = target => {
    if (!target) return false;
    return target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
  };
  const hint = document.createElement('div');
  hint.id = 'ppx-shortcut-hint';
  hint.setAttribute('role', 'status');
  hint.setAttribute('aria-live', 'polite');
  document.body.append(hint);
  let hintTimer;
  const showHint = message => {
    hint.textContent = message;
    hint.classList.add('show');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => hint.classList.remove('show'), 1500);
  };

  document.addEventListener('keydown', event => {
    if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      const index = Number(event.key) - 1;
      if (index >= 0 && index < 4 && navLinks[index]) {
        event.preventDefault();
        navLinks[index].click();
        showHint(`Membuka ${navLinks[index].textContent.trim().replace(/\s+/g, ' ')}`);
        return;
      }
    }

    if (isTyping(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '/' ) {
      const search = document.querySelector('#cariHome, #cari');
      if (search) {
        event.preventDefault();
        search.focus({ preventScroll: false });
        showHint('Pencarian siap digunakan');
      }
    }
  });

  // 5) Add a subtle entrance to the tools panel when it becomes visible.
  // Existing tool launch logic remains untouched.
  const panel = document.getElementById('layar');
  if (panel && !reduceMotion) {
    const observer = new MutationObserver(() => {
      if (!panel.hidden) {
        panel.animate(
          [{ opacity: .72, transform: 'translateY(12px)' },
           { opacity: 1, transform: 'translateY(0)' }],
          { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }
        );
      }
    });
    observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  }
})();
