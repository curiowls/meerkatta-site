import './style.css';

document.querySelectorAll('.mobile-menu').forEach(menu => {
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { menu.open = false; });
  });
});

document.querySelectorAll('.faq-question').forEach(question => {
  question.addEventListener('click', () => {
    const answer = question.nextElementSibling;
    const isExpanded = question.getAttribute('aria-expanded') === 'true';

    question.setAttribute('aria-expanded', String(!isExpanded));
    answer.hidden = isExpanded;
  });
});

const sectionRail = document.querySelector('[data-section-rail]');
const sectionAnchors = sectionRail
  ? Array.from(sectionRail.querySelectorAll('[data-section-anchor]'))
  : [];
const sectionTargets = sectionAnchors
  .map(anchor => document.getElementById(anchor.dataset.sectionAnchor))
  .filter(Boolean);

if (sectionRail && sectionAnchors.length && sectionTargets.length) {
  const main = document.querySelector('main');
  let activeSectionId = '';
  let railTicking = false;

  const getActiveSection = () => {
    const checkpoint = window.innerHeight * 0.36;

    return sectionTargets.find(target => {
      const rect = target.getBoundingClientRect();
      return rect.top <= checkpoint && rect.bottom > checkpoint;
    });
  };

  const positionRail = target => {
    const slot = target.querySelector('[data-section-anchor-slot]');
    if (!slot || !main) return;

    const mainRect = main.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const x = Math.round(slotRect.left - mainRect.left);
    const y = Math.round(slotRect.top - mainRect.top);

    sectionRail.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const setActiveSection = (target, forcePosition = false) => {
    // Keep the rail stable until keyboard focus leaves it.
    if (sectionRail.contains(document.activeElement)) return;
    if (!target) {
      activeSectionId = '';
      sectionRail.inert = true;
      sectionRail.classList.remove('is-visible');
      sectionAnchors.forEach(anchor => anchor.removeAttribute('aria-current'));
      return;
    }

    if (!forcePosition && target.id === activeSectionId) return;

    activeSectionId = target.id;
    positionRail(target);
    sectionRail.inert = false;
    sectionRail.classList.add('is-visible');

    sectionAnchors.forEach(anchor => {
      if (anchor.dataset.sectionAnchor === target.id) {
        anchor.setAttribute('aria-current', 'true');
      } else {
        anchor.removeAttribute('aria-current');
      }
    });
  };

  const updateSectionRail = (forcePosition = false) => {
    setActiveSection(getActiveSection(), forcePosition);
  };

  const requestSectionRailUpdate = () => {
    if (railTicking) return;

    railTicking = true;
    window.requestAnimationFrame(() => {
      updateSectionRail();
      railTicking = false;
    });
  };

  updateSectionRail(true);
  sectionRail.addEventListener('focusout', () => {
    window.requestAnimationFrame(() => updateSectionRail(true));
  });
  window.addEventListener('scroll', requestSectionRailUpdate, { passive: true });
  window.addEventListener('resize', () => updateSectionRail(true));
}

document.querySelectorAll('[data-managed-plan]').forEach(plan => {
  const price = plan.querySelector('[data-managed-price]');
  const note = plan.querySelector('[data-managed-note]');
  const checkout = plan.querySelector('[data-managed-checkout]');
  const buttons = plan.querySelectorAll('[data-billing-option]');

  const billing = {
    yearly: {
      price: plan.dataset?.yearlyPrice || '$8.33 <span>/mo</span>',
      note: plan.dataset?.yearlyNote || 'Billed yearly at $99.99. No provider setup, no API keys.',
      cta: checkout?.dataset?.yearlyCta || 'Subscribe yearly',
      href: checkout?.dataset?.yearlyHref || '/pay/?plan=yearly',
    },
    monthly: {
      price: plan.dataset?.monthlyPrice || '$9.99 <span>/mo</span>',
      note: plan.dataset?.monthlyNote || 'Billed monthly. No provider setup, no API keys.',
      cta: checkout?.dataset?.monthlyCta || 'Subscribe monthly',
      href: checkout?.dataset?.monthlyHref || '/pay/?plan=monthly',
    },
  };

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const option = button.dataset.billingOption;
      const next = billing[option];
      if (!next) return;

      buttons.forEach(item => {
        const isActive = item === button;
        item.classList.toggle('active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });

      if (price) price.innerHTML = next.price;
      if (note) note.textContent = next.note;
      if (checkout) {
        checkout.textContent = next.cta;
        if (checkout.tagName === 'A') {
          checkout.href = next.href;
        }
      }
    });
  });
});

// Reusable floating in-page navigation ([data-page-nav]).
document.querySelectorAll('[data-page-nav]').forEach(pageNav => {
  const links = Array.from(pageNav.querySelectorAll('a[href^="#"]'));
  const items = links
    .map(link => {
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      return target ? { id, link, target } : null;
    })
    .filter(Boolean);

  if (!items.length) return;

  const list = pageNav.querySelector('.page-nav-list');
  const root = document.documentElement;
  if (root?.classList) root.classList.add('has-page-nav');

  let activeId = '';
  let navTicking = false;
  let lockedId = '';
  let lockTimer = 0;

  const getSiteNavHeight = () => {
    const siteNav = document.querySelector('.w-nav') || document.querySelector('.site-nav');
    if (!siteNav || typeof siteNav.getBoundingClientRect !== 'function') return 60;
    const height = Math.round(siteNav.getBoundingClientRect().height);
    return height > 0 ? height : 60;
  };

  const syncOffsets = () => {
    const topOffset = getSiteNavHeight() + 6;
    const barHeight = typeof pageNav.getBoundingClientRect === 'function'
      ? Math.round(pageNav.getBoundingClientRect().height)
      : 48;
    if (pageNav.style?.setProperty) {
      pageNav.style.setProperty('--page-nav-top', `${topOffset}px`);
    }
    if (root?.style?.setProperty) {
      root.style.setProperty('--page-nav-scroll-padding', `${topOffset + barHeight + 12}px`);
    }
    return topOffset;
  };

  let topOffset = syncOffsets();

  // Sentinel above the sticky bar toggles the lighter floating capsule without oscillation.
  let sentinel = pageNav.previousElementSibling;
  if ((!sentinel || !sentinel.matches?.('[data-page-nav-sentinel]'))
    && typeof document.createElement === 'function'
    && pageNav.parentNode) {
    sentinel = document.createElement('div');
    sentinel.className = 'page-nav-sentinel';
    sentinel.setAttribute('data-page-nav-sentinel', '');
    sentinel.setAttribute('aria-hidden', 'true');
    pageNav.parentNode.insertBefore(sentinel, pageNav);
  }

  const updateFloatingState = () => {
    if (!sentinel || typeof sentinel.getBoundingClientRect !== 'function') return;
    const isFloating = sentinel.getBoundingClientRect().bottom <= topOffset + 1;
    pageNav.classList.toggle('is-floating', isFloating);
  };

  const centerActiveLink = activeLink => {
    if (!list || !activeLink || typeof list.scrollTo !== 'function') return;
    if (list.scrollWidth <= list.clientWidth + 1) return;
    const targetLeft = activeLink.offsetLeft - (list.clientWidth - activeLink.offsetWidth) / 2;
    const reducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const applyActive = nextId => {
    if (nextId === activeId) return;
    activeId = nextId;
    let activeLink = null;
    items.forEach(({ id, link }) => {
      if (id === activeId) {
        link.setAttribute('aria-current', 'location');
        activeLink = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (activeLink) centerActiveLink(activeLink);
  };

  const resolveActiveId = () => {
    const scrollY = window.scrollY || 0;
    const innerHeight = window.innerHeight || 0;
    const docHeight = document.documentElement?.scrollHeight || 0;

    // Near the bottom of the page, highlight the final section even if short.
    if (docHeight > innerHeight && scrollY + innerHeight >= docHeight - 24) {
      return items[items.length - 1].id;
    }

    const barHeight = typeof pageNav.getBoundingClientRect === 'function'
      ? Math.round(pageNav.getBoundingClientRect().height)
      : 48;
    const readingLine = Math.max(topOffset + barHeight + 48, innerHeight * 0.32);

    let current = '';
    for (const item of items) {
      if (item.target.getBoundingClientRect().top <= readingLine) {
        current = item.id;
      } else {
        break;
      }
    }
    return current;
  };

  const releaseClickLock = () => {
    if (!lockedId) return;
    lockedId = '';
    if (lockTimer) {
      clearTimeout(lockTimer);
      lockTimer = 0;
    }
  };

  const updatePageNav = (recomputeOffsets = false) => {
    if (recomputeOffsets) topOffset = syncOffsets();
    updateFloatingState();
    if (lockedId) {
      applyActive(lockedId);
      return;
    }
    applyActive(resolveActiveId());
  };

  const requestPageNavUpdate = () => {
    if (navTicking) return;
    navTicking = true;
    window.requestAnimationFrame(() => {
      updatePageNav(false);
      navTicking = false;
    });
  };

  items.forEach(({ id, link }) => {
    link.addEventListener('click', () => {
      lockedId = id;
      applyActive(id);
      if (lockTimer) clearTimeout(lockTimer);
      lockTimer = setTimeout(() => {
        lockedId = '';
        lockTimer = 0;
        updatePageNav(false);
      }, 900);
    });
  });

  updatePageNav(true);
  window.addEventListener('scroll', requestPageNavUpdate, { passive: true });
  window.addEventListener('wheel', releaseClickLock, { passive: true });
  window.addEventListener('touchstart', releaseClickLock, { passive: true });
  window.addEventListener('resize', () => updatePageNav(true));
});

// Interactive Mac fn-key dictation motion demo ([data-mac-hotkey-demo]).
document.querySelectorAll('[data-mac-hotkey-demo]').forEach(demo => {
  const stepButtons = Array.from(demo.querySelectorAll('[data-demo-step]'));
  const replayButtons = Array.from(demo.querySelectorAll('[data-demo-replay]'));
  const keyState = demo.querySelector('[data-demo-key-state]');
  const spokenLabel = demo.querySelector('[data-demo-spoken-label]');
  const cursorNote = demo.querySelector('[data-demo-cursor-note]');
  const pillText = demo.querySelector('[data-demo-pill-text]');

  let timers = [];
  let hasPlayedOnView = false;

  const clearTimers = () => {
    timers.forEach(id => clearTimeout(id));
    timers = [];
  };

  const prefersReducedMotion = () =>
    typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setPhase = phase => {
    demo.dataset.macDemoPhase = phase;
    stepButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.demoStep === phase));
    });
    if (keyState?.dataset?.[phase] !== undefined) keyState.textContent = keyState.dataset[phase];
    if (spokenLabel?.dataset?.[phase] !== undefined) spokenLabel.textContent = spokenLabel.dataset[phase];
    if (cursorNote?.dataset?.[phase] !== undefined) cursorNote.textContent = cursorNote.dataset[phase];
    if (pillText?.dataset?.[phase] !== undefined) pillText.textContent = pillText.dataset[phase];
  };

  const playSequence = () => {
    clearTimers();
    if (prefersReducedMotion()) {
      setPhase('done');
      return;
    }
    setPhase('listening');
    timers.push(setTimeout(() => setPhase('polishing'), 3300));
    timers.push(setTimeout(() => setPhase('done'), 4750));
  };

  stepButtons.forEach(button => {
    button.addEventListener('click', () => {
      clearTimers();
      setPhase(button.dataset.demoStep || 'done');
    });
  });

  replayButtons.forEach(button => {
    button.addEventListener('click', () => {
      hasPlayedOnView = true;
      playSequence();
    });
  });

  if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      if (entry.isIntersecting && !hasPlayedOnView && !document.hidden) {
        hasPlayedOnView = true;
        playSequence();
      } else if (!entry.isIntersecting) {
        clearTimers();
      }
    }, { threshold: 0.35 });
    observer.observe(demo);
  }

  if (typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimers();
        setPhase('done');
      }
    });
  }
});

// Interactive Voice polish-style & custom-vocabulary preview ([data-voice-demo]).
document.querySelectorAll('[data-voice-demo]').forEach(demo => {
  const levelButtons = Array.from(demo.querySelectorAll('[data-voice-level]'));
  const vocabButton = demo.querySelector('[data-voice-vocab-toggle]');
  const panels = Array.from(demo.querySelectorAll('[data-voice-panel]'));
  if (!levelButtons.length || !panels.length) return;

  let level = demo.dataset.voiceDefaultLevel || 'balanced';
  let vocabOn = demo.dataset.voiceDefaultVocab !== 'off';

  const render = () => {
    const key = `${level}-${vocabOn ? 'on' : 'off'}`;
    demo.dataset.voiceVocab = vocabOn ? 'on' : 'off';
    levelButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.voiceLevel === level));
    });
    if (vocabButton) {
      vocabButton.setAttribute('aria-pressed', String(vocabOn));
      const label = vocabButton.dataset[vocabOn ? 'labelOn' : 'labelOff'];
      if (label) vocabButton.textContent = label;
    }
    panels.forEach(panel => {
      panel.hidden = panel.dataset.voicePanel !== key;
    });
  };

  levelButtons.forEach(button => {
    button.addEventListener('click', () => {
      level = button.dataset.voiceLevel || 'balanced';
      render();
    });
  });

  if (vocabButton) {
    vocabButton.addEventListener('click', () => {
      vocabOn = !vocabOn;
      render();
    });
  }

  render();
});

// Interactive scenario switchers ([data-prompt-demo] & [data-capture-demo]).
const initScenarioDemos = (containerAttr, buttonAttr, panelAttr, defaultKey) => {
  document.querySelectorAll(`[${containerAttr}]`).forEach(demo => {
    const buttons = Array.from(demo.querySelectorAll(`[${buttonAttr}]`));
    const panels = Array.from(demo.querySelectorAll(`[${panelAttr}]`));
    if (!buttons.length || !panels.length) return;

    let active = demo.getAttribute(defaultKey) || buttons[0].getAttribute(buttonAttr);

    const render = () => {
      buttons.forEach(button => {
        button.setAttribute('aria-pressed', String(button.getAttribute(buttonAttr) === active));
      });
      panels.forEach(panel => {
        panel.hidden = panel.getAttribute(panelAttr) !== active;
      });
    };

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        active = button.getAttribute(buttonAttr) || active;
        render();
      });
    });

    render();
  });
};

initScenarioDemos('data-prompt-demo', 'data-prompt-scenario', 'data-prompt-panel', 'data-prompt-default');
initScenarioDemos('data-capture-demo', 'data-capture-scenario', 'data-capture-panel', 'data-capture-default');

// Interactive "One tap or one key" hero trigger switcher ([data-trigger-demo]).
document.querySelectorAll('[data-trigger-demo]').forEach(stage => {
  const buttons = Array.from(stage.querySelectorAll('[data-trigger-device]'));
  const panels = Array.from(stage.querySelectorAll('[data-trigger-panel]'));
  if (!buttons.length || !panels.length) return;

  const order = buttons.map(btn => btn.getAttribute('data-trigger-device')).filter(Boolean);
  const prefersReducedMotion = () =>
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let active = stage.getAttribute('data-trigger-default') || order[0];
  let userTookControl = false;
  let cycleTimer = null;
  let pulseTimer = null;

  const stopCycle = () => {
    if (cycleTimer) {
      clearInterval(cycleTimer);
      cycleTimer = null;
    }
  };

  const render = (withPulse = false) => {
    stage.setAttribute('data-active-device', active);
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-trigger-device') === active));
    });
    panels.forEach(panel => {
      panel.hidden = panel.getAttribute('data-trigger-panel') !== active;
    });
    if (withPulse && !prefersReducedMotion()) {
      clearTimeout(pulseTimer);
      stage.setAttribute('data-trigger-pulse', 'on');
      pulseTimer = setTimeout(() => {
        stage.removeAttribute('data-trigger-pulse');
      }, 280);
    }
  };

  const startCycle = () => {
    stopCycle();
    if (userTookControl || prefersReducedMotion() || document.hidden) return;
    cycleTimer = setInterval(() => {
      const nextIndex = (order.indexOf(active) + 1) % order.length;
      active = order[nextIndex];
      render(true);
    }, 4200);
  };

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      userTookControl = true;
      stopCycle();
      active = button.getAttribute('data-trigger-device') || active;
      render(true);
    });
  });

  stage.addEventListener('mouseenter', stopCycle);
  stage.addEventListener('mouseleave', startCycle);
  stage.addEventListener('focusin', stopCycle);

  if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      if (entry.isIntersecting) startCycle();
      else stopCycle();
    }, { threshold: 0.25 });
    observer.observe(stage);
  } else {
    startCycle();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopCycle();
    else startCycle();
  });

  render(false);
});

// Localized interactive Workflow Finder ([data-workflow-finder]) on /use-cases/.
document.querySelectorAll('[data-workflow-finder]').forEach(finder => {
  const deviceButtons = Array.from(finder.querySelectorAll('[data-finder-device]'));
  const intentButtons = Array.from(finder.querySelectorAll('[data-finder-intent]'));
  const panels = Array.from(finder.querySelectorAll('[data-finder-panel]'));
  if (!deviceButtons.length || !intentButtons.length || !panels.length) return;

  let device = finder.getAttribute('data-finder-default-device') || 'ios';
  let intent = finder.getAttribute('data-finder-default-intent') || 'capture';

  const params = new URLSearchParams(window.location.search);
  const urlDevice = params.get('device');
  const urlIntent = params.get('intent');
  if (urlDevice && deviceButtons.some(b => b.getAttribute('data-finder-device') === urlDevice)) {
    device = urlDevice;
  }
  if (urlIntent && intentButtons.some(b => b.getAttribute('data-finder-intent') === urlIntent)) {
    intent = urlIntent;
  }

  const render = () => {
    const key = `${device}-${intent}`;
    deviceButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-finder-device') === device));
    });
    intentButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-finder-intent') === intent));
    });
    panels.forEach(panel => {
      panel.hidden = panel.getAttribute('data-finder-panel') !== key;
    });
  };

  deviceButtons.forEach(button => {
    button.addEventListener('click', () => {
      device = button.getAttribute('data-finder-device') || device;
      render();
    });
  });

  intentButtons.forEach(button => {
    button.addEventListener('click', () => {
      intent = button.getAttribute('data-finder-intent') || intent;
      render();
    });
  });

  render();
});
