(function (global) {
  const REVEAL_BEAT_MS = 650;

  function prefersReducedMotion() {
    return global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function beatDuration() {
    return prefersReducedMotion() ? 100 : REVEAL_BEAT_MS;
  }

  function createSequence(itemCount) {
    return {
      revealed: Array(itemCount).fill(false),
      next: 0,
      splash: null,
    };
  }

  function nextUnrevealed(seq, from) {
    const start = from || 0;
    for (let i = start; i < seq.revealed.length; i++) {
      if (!seq.revealed[i]) return i;
    }
    return -1;
  }

  function allRevealed(seq) {
    return seq.revealed.length > 0 && seq.revealed.every(Boolean);
  }

  function splashActive(seq) {
    return seq.splash != null;
  }

  function needsRevealStep(seq) {
    if (splashActive(seq)) return true;
    return nextUnrevealed(seq, 0) >= 0;
  }

  function settleSplash(seq) {
    const s = seq.splash;
    if (!s) return null;
    seq.revealed[s.index] = true;
    seq.next = nextUnrevealed(seq, s.index + 1);
    if (seq.next === -1) seq.next = seq.revealed.length;
    const landingIndex = s.index;
    seq.splash = null;
    return { landingIndex };
  }

  function startSplash(seq, index, payload) {
    seq.splash = { index, ...payload };
  }

  function createTimerHost() {
    let timer = null;
    let landingIndex = null;
    let landingClear = null;

    return {
      get landing() {
        return landingIndex;
      },
      clear() {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        if (landingClear) {
          clearTimeout(landingClear);
          landingClear = null;
        }
        landingIndex = null;
      },
      scheduleAutoSettle(onSettle) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          timer = null;
          onSettle();
        }, beatDuration());
      },
      markLanding(index, onAfter) {
        landingIndex = index;
        if (landingClear) clearTimeout(landingClear);
        const ms = prefersReducedMotion() ? 200 : 500;
        landingClear = setTimeout(() => {
          landingIndex = null;
          landingClear = null;
          if (onAfter) onAfter();
        }, ms);
      },
    };
  }

  function mountSplashOverlay(root, el, splash) {
    const overlay = el('div', 'reveal-overlay');
    if (splash.imageSrc) {
      const wrap = el('div', 'reveal-visual');
      const img = document.createElement('img');
      img.className = 'reveal-hero-img';
      img.src = splash.imageSrc;
      img.alt = '';
      wrap.appendChild(img);
      if (splash.caption) {
        wrap.appendChild(el('p', 'reveal-caption', splash.caption));
      }
      overlay.appendChild(wrap);
    } else if (splash.title) {
      overlay.appendChild(el('h1', 'reveal-title', splash.title));
    }
    root.appendChild(overlay);
  }

  global.TriviaReveal = {
    REVEAL_BEAT_MS,
    beatDuration,
    prefersReducedMotion,
    createSequence,
    nextUnrevealed,
    allRevealed,
    splashActive,
    needsRevealStep,
    settleSplash,
    startSplash,
    createTimerHost,
    mountSplashOverlay,
  };
})(window);