// Opacity-only fades: no screenshot capture, blur, layout measurements or delayed story state.
const ForestTransitions = (() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();
  const fader = document.getElementById('scene-fader');
  function animate(target, keyframes, duration) {
    if (!target || document.hidden || motion.matches || typeof target.animate !== 'function') return;
    active.get(target)?.cancel();
    const animation = target.animate(keyframes, {duration, easing: 'ease-out'});
    active.set(target, animation);
    const clear = () => { if (active.get(target) === animation) active.delete(target); };
    animation.onfinish = clear;
    animation.oncancel = clear;
  }
  function reveal() { animate(fader, [{opacity: .9}, {opacity: 0}], 280); }
  function revealTarget(target) { animate(target, [{opacity: .2}, {opacity: 1}], 220); }
  function cancel() { for (const animation of active.values()) animation.cancel(); active.clear(); }
  motion.addEventListener?.('change', () => { if (motion.matches) cancel(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  return {reveal, revealTarget, cancel};
})();
