(() => {
  function initCarousel(root) {
    if (root.dataset.enhanced === 'true') return;
    const track = root.querySelector('[data-carousel-track]');
    const controls = root.querySelector('[data-carousel-controls]');
    const prevBtn = root.querySelector('[data-carousel-prev]');
    const nextBtn = root.querySelector('[data-carousel-next]');
    const status = root.querySelector('[data-carousel-status]');
    const toggleBtn = root.querySelector('[data-carousel-toggle]');
    const pills = [...root.querySelectorAll('.watch-carousel-pills a')];
    const cards = [...track.querySelectorAll('.watch-app-card')];
    if (!track || !cards.length) return;

    const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeIndex = 0;
    let rafId = 0;
    let settleTimer = 0;
    let targetLock = null;
    let lockTimer = 0;
    let expanded = false;

    root.dataset.enhanced = 'true';
    if (controls) controls.hidden = false;

    function syncHeight(index, pairedIndex = index) {
      if (expanded) {
        track.style.height = '';
        return;
      }
      const a = cards[index]?.offsetHeight || 0;
      const b = cards[pairedIndex]?.offsetHeight || 0;
      const h = Math.max(a, b);
      if (h > 0) track.style.height = `${h}px`;
    }

    function paintState(index) {
      activeIndex = Math.max(0, Math.min(cards.length - 1, index));
      pills.forEach((pill, i) => {
        if (i === activeIndex) pill.setAttribute('aria-current', 'true');
        else pill.removeAttribute('aria-current');
      });
      const activePill = pills[activeIndex];
      if (activePill && activePill.parentElement && activePill.parentElement.scrollWidth > activePill.parentElement.clientWidth) {
        const nav = activePill.parentElement;
        const left = activePill.offsetLeft - (nav.clientWidth - activePill.clientWidth) / 2;
        nav.scrollTo({left: Math.max(0, left), behavior: prefersReduced() ? 'auto' : 'smooth'});
      }
      if (prevBtn) prevBtn.disabled = activeIndex === 0;
      if (nextBtn) nextBtn.disabled = activeIndex === cards.length - 1;
      if (status) status.textContent = `${activeIndex + 1} of ${cards.length}`;
    }

    function goTo(index, {instant = false} = {}) {
      const target = Math.max(0, Math.min(cards.length - 1, index));
      if (expanded) {
        paintState(target);
        cards[target].scrollIntoView({behavior: instant || prefersReduced() ? 'auto' : 'smooth', block: 'start'});
        return;
      }
      const prev = activeIndex;
      const targetLeft = cards[target].offsetLeft - track.offsetLeft;
      const jumpInstant = instant || prefersReduced();
      paintState(target);
      syncHeight(target, jumpInstant ? target : prev);
      clearTimeout(lockTimer);
      clearTimeout(settleTimer);
      targetLock = jumpInstant ? null : target;
      track.scrollTo({
        left: targetLeft,
        behavior: jumpInstant ? 'auto' : 'smooth',
      });
      if (jumpInstant) {
        syncHeight(target);
      } else {
        lockTimer = setTimeout(() => {
          targetLock = null;
          if (Math.abs(track.scrollLeft - targetLeft) > 2) {
            track.scrollTo({left: targetLeft, behavior: 'auto'});
          }
          syncHeight(activeIndex);
        }, 700);
      }
    }

    pills.forEach((pill, i) => {
      pill.addEventListener('click', event => {
        event.preventDefault();
        goTo(i);
      });
    });

    prevBtn?.addEventListener('click', () => goTo(activeIndex - 1));
    nextBtn?.addEventListener('click', () => goTo(activeIndex + 1));

    toggleBtn?.addEventListener('click', () => {
      expanded = !expanded;
      root.dataset.expanded = String(expanded);
      toggleBtn.setAttribute('aria-expanded', String(expanded));
      toggleBtn.textContent = expanded ? 'Carousel view' : `Show all ${cards.length}`;
      const pager = root.querySelector('.watch-carousel-pager');
      if (pager) pager.hidden = expanded;
      if (expanded) {
        track.style.height = '';
      } else {
        requestAnimationFrame(() => goTo(activeIndex, {instant: true}));
      }
    });

    track.addEventListener('scroll', () => {
      if (expanded) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrollLeft = track.scrollLeft;
        if (targetLock !== null) {
          const targetLeft = cards[targetLock].offsetLeft - track.offsetLeft;
          if (Math.abs(scrollLeft - targetLeft) <= 2) {
            targetLock = null;
            clearTimeout(lockTimer);
            syncHeight(activeIndex);
          }
          return;
        }
        let closest = 0;
        let bestDist = Infinity;
        for (let i = 0; i < cards.length; i++) {
          const dist = Math.abs((cards[i].offsetLeft - track.offsetLeft) - scrollLeft);
          if (dist < bestDist) {
            bestDist = dist;
            closest = i;
          }
        }
        if (closest !== activeIndex) {
          const prev = activeIndex;
          paintState(closest);
          syncHeight(closest, prev);
        }
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => syncHeight(activeIndex), 180);
      });
    }, {passive: true});

    track.addEventListener('scrollend', () => {
      if (expanded) return;
      if (targetLock !== null) {
        const locked = targetLock;
        targetLock = null;
        clearTimeout(lockTimer);
        const targetLeft = cards[locked].offsetLeft - track.offsetLeft;
        if (Math.abs(track.scrollLeft - targetLeft) > 2) {
          track.scrollTo({left: targetLeft, behavior: 'auto'});
        }
      }
      syncHeight(activeIndex);
    });

    root.addEventListener('keydown', event => {
      if (expanded) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(activeIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(activeIndex - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(cards.length - 1);
      }
    });

    function syncFromHash() {
      const id = window.location.hash.replace(/^#/, '');
      if (!id) return false;
      const idx = cards.findIndex(card => card.id === id);
      if (idx === -1) return false;
      goTo(idx, {instant: true});
      return true;
    }

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('resize', () => {
      if (!expanded) {
        track.scrollTo({left: cards[activeIndex].offsetLeft - track.offsetLeft, behavior: 'auto'});
        syncHeight(activeIndex);
      }
    });

    if (!syncFromHash()) {
      paintState(0);
      syncHeight(0);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncHeight(activeIndex));
    }
  }

  function boot() {
    document.querySelectorAll('[data-watch-carousel]').forEach(initCarousel);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
