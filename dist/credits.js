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
  let jokeBlock = null, travel = 0, lastPaint = null, castKey = '';
  const actors = new Map();
  // Every sentence gets its own distinct shot, rather than holding one scene for a whole line.
  const props = [
    ['WRONG WAY', 'GOOD SIDE →', 'BACKWARDS', 'EXIT →', 'NO DIRECTIONS', 'CUT!', 'DRAMATIC EXIT'],
    ['CUE CARDS', 'LINE: HELLO', 'TREE!', 'HELLO', 'SCENERY LABEL', 'HELP!', 'CARDS DOWN', 'WHO AM I?', 'WAVE', 'AUDITION TAPE'],
    ['SAFETY CHECK', 'EMERGENCY BANANA', 'PIP’S SNACK', 'PANIC RATIONS', 'SNACK SECURED', 'FIRST AID ≠ BANANA', 'FINE.', 'TINY SAFETY VEST'],
    ['MOM QUIT?', 'FINE.', 'HAYATE × EVERY ROLE', 'DINNER!', 'TINY VILLAIN PORTION', 'DRAMATIC PAUSE', 'DINNER WINS', 'MIC ON', 'EXTRA RICE']
  ];
  const shots = window.FOREST_CREDITS.bloopers.flatMap((scene, sceneIndex) => {
    let sceneShot = 0;
    return scene.lines.flatMap(line => line.text.split(/(?<=[.!?])\s+(?=[A-Z])/u)
      .filter(Boolean).map(text => ({scene, speaker: line.speaker, text, prop: props[sceneIndex][sceneShot++] || scene.prop})));
  });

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
    index = Math.min(shots.length - 1, Math.max(0, index));
    if (index === beat) return;
    beat = index;
    const {scene, speaker, text: sentence, prop} = shots[index];
    get('blooper-title').textContent = scene.title;
    get('blooper-take').textContent = 'SHOT ' + (index + 1) + ' / ' + shots.length;
    const stage = get('blooper-stage');
    stage.dataset.kind = scene.kind;
    stage.dataset.beat = String(index);
    stage.dataset.shot = String(index % 4);
    get('blooper-prop').textContent = prop;
    const key = scene.cast.join(',');
    if (key !== castKey) {
      get('blooper-cast').replaceChildren(...scene.cast.map(id => {
        if (!actors.has(id)) {
          const actor = document.createElement('div');
          actor.className = 'blooper-actor';
          actor.dataset.who = id;
          actor.innerHTML = options.renderPortrait(id);
          actor.setAttribute('aria-hidden', 'true');
          actors.set(id, actor);
        }
        return actors.get(id);
      }));
      castKey = key;
    }
    for (const id of scene.cast) actors.get(id).classList.toggle('speaking', speaker === id);
    const names = {careless: 'HAYATE', you: options.playerName || 'Y/N (you!)', maya: 'RANGER MAYA', pip: 'PIP', crew: 'OFF CAMERA'};
    get('blooper-speaker').textContent = names[speaker];
    get('blooper-line').textContent = sentence.replaceAll('{name}', options.playerName || 'Guardian');
    ForestTransitions.revealTarget(stage);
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
    lastPaint = null;
  }

  function schedule() {
    if (screen.open && !paused && !finished && !document.hidden && frame === null) frame = requestAnimationFrame(tick);
  }

  function measureCredits() {
    if (!screen.open) return;
    const maximum = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    travel = Math.min(maximum, Math.max(0, jokeBlock.offsetTop - 12));
  }
  function targetScroll() { return travel; }

  function tick(now) {
    frame = null;
    if (!screen.open || paused || finished || document.hidden) { previous = null; return; }
    if (previous !== null) elapsed = Math.min(duration, elapsed + Math.max(0, Math.min(100, now - previous)));
    previous = now;
    // Cap DOM writes at 30fps; geometry and sentence lists are not recalculated per frame.
    if (lastPaint === null || now - lastPaint >= 33 || elapsed === duration) {
      lastPaint = now;
      viewport.scrollTop = elapsed / duration * travel;
      get('credits-progress').style.width = (elapsed / duration * 100) + '%';
      renderBeat(Math.floor(elapsed / (duration / shots.length)));
    }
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
    ForestMusic.setMode('credits', true);
    elapsed = 0; beat = -1; finished = false; paused = motion.matches;
    screen.classList.toggle('credits-reduced', motion.matches);
    viewport.scrollTop = 0;
    get('credits-progress').style.width = '0%';
    measureCredits();
    renderBeat(0);
    status.textContent = paused ? 'Reduced-motion mode: scroll to read the credits and use Next blooper. Resume if you want the roll.' : 'Credits rolling. Stay for the outtakes!';
    setLabels();
    schedule();
  }

  function show(settings) {
    stopFrame();
    options = settings;
    actors.clear(); castKey = '';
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
    actors.clear(); castKey = '';
    ForestMusic.setMode('none');
    if (screen.open) screen.close();
    screen.classList.add('credits-paused');
    if (restoreFocus) callback?.();
  }

  pauseButton.addEventListener('click', () => { if (!finished) setPaused(!paused); });
  get('credits-replay').addEventListener('click', replay);
  get('credits-close').addEventListener('click', () => cancel());
  get('blooper-next').addEventListener('click', () => {
    setPaused(true);
    renderBeat((beat + 1) % shots.length);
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
    measureCredits();
    if (motion.matches) setPaused(true);
  });
  window.addEventListener?.('resize', measureCredits);
  document.fonts?.ready.then(measureCredits);
  return {show, cancel, get active() { return screen.open; }};
})();
