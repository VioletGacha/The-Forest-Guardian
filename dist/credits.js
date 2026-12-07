// Post-story cinematic only: never changes story state, decisions or transcript.
const ForestCredits = (() => {
  const get = id => document.getElementById(id);
  const screen = get('end-credits');
  const viewport = get('credits-viewport');
  const roll = get('credits-roll');
  const pauseButton = get('credits-pause');
  const status = get('credits-status');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 84000;
  let frame = null, previous = null, elapsed = 0, paused = false, finished = false;
  let beat = -1, options = null, closeCallback = null;
  let jokeBlock = null;

  function text(tag, className, value, parent) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = value;
    parent.append(node);
    return node;
  }

  function buildRoll() {
    roll.replaceChildren();
    text('div', 'credits-spacer', '', roll).setAttribute('aria-hidden', 'true');
    text('p', 'credits-film-name', 'FOREST GUARDIANS', roll);
    text('p', 'credits-film-subtitle', 'The forest remembers. So does the camera.', roll);
    for (const entry of window.FOREST_CREDITS.credits) {
      const row = text('p', 'credits-entry', '', roll);
      const colon = entry.indexOf(':');
      text('span', 'credits-role', entry.slice(0, colon + 1) + ' ', row);
      text('strong', 'credits-name', entry.slice(colon + 2), row);
    }
    const joke = text('section', 'credits-final-joke', '', roll);
    jokeBlock = joke;
    text('h3', '', 'One last outtake.', joke);
    for (const sentence of window.FOREST_CREDITS.joke) text('p', '', sentence, joke);
    text('p', 'credits-thanks', 'THANK YOU FOR PLAYING.\nTHE FOREST IS LUCKY TO HAVE YOU.', roll);
    text('div', 'credits-tail', '', roll).setAttribute('aria-hidden', 'true');
  }

  function renderBeat(index) {
    const scenes = window.FOREST_CREDITS.bloopers;
    const total = scenes.reduce((sum, scene) => sum + scene.lines.length, 0);
    index = Math.min(total - 1, Math.max(0, index));
    if (index === beat) return;
    beat = index;
    let sceneIndex = 0, lineIndex = index;
    while (lineIndex >= scenes[sceneIndex].lines.length) lineIndex -= scenes[sceneIndex++].lines.length;
    const scene = scenes[sceneIndex], line = scene.lines[lineIndex];
    get('blooper-title').textContent = scene.title;
    get('blooper-take').textContent = 'OUTTAKE ' + (sceneIndex + 1) + ' / ' + scenes.length;
    const stage = get('blooper-stage');
    stage.dataset.kind = scene.kind;
    stage.dataset.beat = String(lineIndex);
    get('blooper-prop').textContent = scene.prop;
    const cast = get('blooper-cast');
    cast.replaceChildren();
    for (const id of scene.cast) {
      const actor = text('div', 'blooper-actor', '', cast);
      actor.dataset.who = id;
      actor.classList.toggle('speaking', line.speaker === id);
      // Portrait HTML is produced solely by the existing trusted portrait renderer.
      actor.innerHTML = options.renderPortrait(id);
      actor.setAttribute('aria-hidden', 'true');
    }
    const names = {careless: 'HAYATE', you: options.playerName || 'Y/N (you!)', maya: 'RANGER MAYA', pip: 'PIP', crew: 'OFF CAMERA'};
    get('blooper-speaker').textContent = names[line.speaker];
    get('blooper-line').textContent = line.text.replaceAll('{name}', options.playerName || 'Guardian');
  }

  function setLabels() {
    pauseButton.disabled = finished;
    pauseButton.textContent = finished ? 'Credits complete' : paused ? 'Resume credits' : 'Pause credits';
    pauseButton.setAttribute('aria-pressed', String(paused));
    screen.classList.toggle('credits-paused', paused || finished || document.hidden);
    screen.classList.toggle('credits-complete', finished);
  }

  function stopFrame() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    previous = null;
  }

  function schedule() {
    if (screen.open && !paused && !finished && !document.hidden && frame === null) frame = requestAnimationFrame(tick);
  }

  function targetScroll() {
    const maximum = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    return Math.min(maximum, Math.max(0, jokeBlock.offsetTop - 12));
  }

  function tick(now) {
    frame = null;
    if (!screen.open || paused || finished || document.hidden) { previous = null; return; }
    if (previous !== null) elapsed = Math.min(duration, elapsed + Math.max(0, Math.min(100, now - previous)));
    previous = now;
    viewport.scrollTop = elapsed / duration * targetScroll();
    get('credits-progress').style.width = (elapsed / duration * 100) + '%';
    const total = window.FOREST_CREDITS.bloopers.reduce((sum, scene) => sum + scene.lines.length, 0);
    renderBeat(Math.floor(elapsed / (duration / total)));
    if (elapsed === duration) {
      finished = true;
      status.textContent = 'That’s a wrap! The final joke is on screen. Replay the credits or return to your ending.';
      setLabels();
    } else schedule();
  }

  function setPaused(value) {
    paused = value;
    stopFrame();
    if (!paused) {
      elapsed = Math.min(duration, viewport.scrollTop / Math.max(1, targetScroll()) * duration);
      status.textContent = 'Credits rolling. The outtakes are fictional and do not change your story.';
    } else status.textContent = 'Paused. Scroll the credits at your pace, or use Next blooper.';
    setLabels();
    schedule();
  }

  function replay() {
    if (!screen.open) return;
    stopFrame();
    elapsed = 0; beat = -1; finished = false; paused = motion.matches;
    screen.classList.toggle('credits-reduced', motion.matches);
    viewport.scrollTop = 0;
    get('credits-progress').style.width = '0%';
    renderBeat(0);
    status.textContent = paused ? 'Reduced-motion mode: scroll to read the credits and use Next blooper. Resume if you want the roll.' : 'Credits rolling. Stay for the outtakes!';
    setLabels();
    schedule();
  }

  function show(settings) {
    stopFrame();
    options = settings;
    closeCallback = settings.onClose;
    get('credits-ending-name').textContent = settings.endingTitle;
    buildRoll();
    if (!screen.open) screen.showModal();
    replay();
    get('credits-close').focus({preventScroll: true});
  }

  function cancel(restoreFocus = true) {
    stopFrame();
    const callback = closeCallback;
    closeCallback = null;
    options = null;
    if (screen.open) screen.close();
    screen.classList.add('credits-paused');
    if (restoreFocus) callback?.();
  }

  pauseButton.addEventListener('click', () => { if (!finished) setPaused(!paused); });
  get('credits-replay').addEventListener('click', replay);
  get('credits-close').addEventListener('click', () => cancel());
  get('blooper-next').addEventListener('click', () => {
    setPaused(true);
    const total = window.FOREST_CREDITS.bloopers.reduce((sum, scene) => sum + scene.lines.length, 0);
    renderBeat((beat + 1) % total);
  });
  screen.addEventListener('cancel', event => { event.preventDefault(); cancel(); });
  screen.addEventListener('close', () => { if (!screen.open) cancel(); });
  for (const event of ['wheel', 'touchstart']) viewport.addEventListener(event, () => { if (!paused && !finished) setPaused(true); }, {passive: true});
  viewport.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key) && !paused && !finished) setPaused(true);
  });
  document.addEventListener('visibilitychange', () => {
    stopFrame();
    setLabels();
    schedule();
  });
  motion.addEventListener?.('change', () => {
    if (!screen.open) return;
    screen.classList.toggle('credits-reduced', motion.matches);
    if (motion.matches) setPaused(true);
  });
  return {show, cancel, get active() { return screen.open; }};
})();
