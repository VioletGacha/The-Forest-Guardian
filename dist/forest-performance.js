/* Forest-only performance patch. Load after forest-art.js; no story/game hooks required.
 * Pause reasons: hidden document, offscreen stage, known visible overlays, an open
 * credits dialog, or the visible ending card. No polling or animation-frame loop.
 * The class lives on the stage because updateWorld() replaces forest-art.className.
 */
(() => {
  'use strict';

  function initialize() {
    const art = document.getElementById('forest-art');
    const stage = art && art.closest('.visual-stage');
    if (!art || !stage || stage.dataset.forestPerformance === 'ready') return;
    stage.dataset.forestPerformance = 'ready';

    const overlays = ['opening-overlay', 'welcome-overlay', 'guardian-game', 'ending']
      .map(id => document.getElementById(id)).filter(Boolean);
    const credits = document.getElementById('end-credits');
    let roots = Array.from(art.querySelectorAll('svg'));
    const pausedByUs = new WeakSet();
    let offscreen = false;
    let lastPaused;

    // These overlays are driven by hidden/open in the current vanilla site.
    // Honor hidden ancestors and static display/visibility rules as well. Opacity
    // is deliberately ignored: an overlay starting its fade still covers the world.
    function visibleOverlay(element) {
      if (!element.isConnected || element.hidden || element.closest('[hidden]')) return false;
      if (typeof window.getComputedStyle !== 'function') return true;
      const style = window.getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse';
    }

    function syncSvgTimelines(paused) {
      for (const svg of roots) {
        // CSS play-state alone does not stop native SVG SMIL timelines.
        if (typeof svg.pauseAnimations !== 'function' || typeof svg.unpauseAnimations !== 'function') continue;
        try {
          if (paused && !pausedByUs.has(svg)) {
            // Do not take ownership of a timeline another module already paused.
            if (typeof svg.animationsPaused === 'function' && svg.animationsPaused()) continue;
            svg.pauseAnimations();
            pausedByUs.add(svg);
          } else if (!paused && pausedByUs.has(svg)) {
            svg.unpauseAnimations();
            pausedByUs.delete(svg);
          }
        } catch (_) {
          // Some older engines expose SMIL methods but do not implement them.
          // The scoped CSS suspension still works in that case.
        }
      }
    }

    function sync(forceSvg = false) {
      const paused = Boolean(document.hidden || offscreen ||
        (credits && credits.open) || overlays.some(visibleOverlay));
      stage.classList.toggle('forest-paused', paused);
      if (paused !== lastPaused || forceSvg) syncSvgTimelines(paused);
      lastPaused = paused;
    }

    function setOffscreen(value) {
      offscreen = value;
      stage.classList.toggle('forest-offscreen', offscreen);
      sync();
    }

    // One initial geometry check prevents a running forest before the first IO
    // delivery. The fallback repeats this only on scroll/resize/visibility events.
    function checkGeometry() {
      const rect = stage.getBoundingClientRect();
      const height = window.innerHeight || document.documentElement.clientHeight;
      const width = window.innerWidth || document.documentElement.clientWidth;
      setOffscreen(rect.width <= 0 || rect.height <= 0 || rect.bottom <= 0 ||
        rect.right <= 0 || rect.top >= height || rect.left >= width);
    }

    let intersectionObserver;
    if (typeof window.IntersectionObserver === 'function') {
      try {
        intersectionObserver = new IntersectionObserver(entries => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          setOffscreen(!entry.isIntersecting || entry.intersectionRect.width <= 0 ||
            entry.intersectionRect.height <= 0);
        }, { threshold: 0 });
        intersectionObserver.observe(stage); // Only the visual stage is observed.
      } catch (_) {
        intersectionObserver = undefined;
      }
    }

    let mutationObserver;
    if (typeof window.MutationObserver === 'function') {
      try {
        mutationObserver = new MutationObserver(records => {
          let svgChanged = false;
          for (const record of records) {
            if (record.type !== 'childList') continue;
            // Ignore unrelated SVG/text mutations. A replaced root, or a subtree
            // containing an SVG, needs the current suspension state immediately.
            const nodes = [...record.addedNodes, ...record.removedNodes];
            if (nodes.some(node => node.nodeType === 1 &&
              (node.localName === 'svg' || (node.querySelector && node.querySelector('svg'))))) {
              svgChanged = true;
            }
          }
          if (svgChanged) roots = Array.from(art.querySelectorAll('svg'));
          sync(svgChanged);
        });
        for (const overlay of overlays) {
          mutationObserver.observe(overlay, { attributes: true, attributeFilter: ['hidden', 'open'] });
        }
        if (credits) mutationObserver.observe(credits, { attributes: true, attributeFilter: ['hidden', 'open'] });
        mutationObserver.observe(art, { childList: true, subtree: true });
      } catch (_) {
        if (mutationObserver) mutationObserver.disconnect();
        mutationObserver = undefined;
      }
    }

    if (!intersectionObserver) {
      // Old-browser fallback is event-driven, including nested scroll containers.
      document.addEventListener('scroll', checkGeometry, { passive: true, capture: true });
      window.addEventListener('scroll', checkGeometry, { passive: true });
      window.addEventListener('resize', checkGeometry, { passive: true });
    }
    if (!mutationObserver) {
      // Run after the site's synchronous click/keyboard handlers. This covers its
      // current controls without timers; arbitrary programmatic changes cannot be
      // detected in engines without MutationObserver until the next such event.
      let queued = false;
      const afterInteraction = () => {
        if (queued) return;
        queued = true;
        Promise.resolve().then(() => {
          queued = false;
          roots = Array.from(art.querySelectorAll('svg'));
          sync(true);
        });
      };
      document.addEventListener('click', afterInteraction);
      document.addEventListener('keyup', afterInteraction);
      if (credits) {
        credits.addEventListener('close', afterInteraction);
        credits.addEventListener('toggle', afterInteraction);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (!intersectionObserver) checkGeometry();
      else sync();
    });
    window.addEventListener('pageshow', () => {
      if (!intersectionObserver) checkGeometry();
      else sync();
    });
    checkGeometry();
  }

  // Works both when loaded after existing markup and if moved into the head.
  if (document.getElementById('forest-art')) initialize();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
