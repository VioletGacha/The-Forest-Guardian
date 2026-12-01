const GuardianArcade = (() => {
  const {width,height,levels,newRun,step} = GuardianArcadeModel;
  const {createPainter} = GuardianArcadeArt;
  const cues = {
    jump: [['square',240,510,0,.104,.037]],
    land: [['triangle',104,49,0,.062,.043]],
    objective: [['triangle',523,554,0,.089,.072],['square',660,678,.078,.084,.036],['triangle',880,906,.15,.15,.074]],
    radio: [['square',946,787,0,.061,.038],['triangle',695,880,.073,.104,.044]],
    seed: [['triangle',726,192,0,.148,.066],['square',315,402,0,.061,.023]],
    retreat: [['triangle',245,122,0,.18,.072],['square',148,84,.11,.14,.032]],
    gate: [['triangle',523,529,.29,.08,.07],['triangle',659,668,.39,.08,.069],['triangle',784,791,.49,.08,.072],['triangle',1047,1059,.6,.22,.067]],
    finish: [['triangle',784,794,0,.14,.066],['triangle',1047,1059,.13,.22,.064]]
  };

  function playSound(context,name,activeVoices) {
    const start = context.currentTime;
    for(const [shape,from,to,delay,duration,volume] of cues[name]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const onset = start+delay;
      const end = onset+duration;
      oscillator.type = shape;
      oscillator.frequency.setValueAtTime(from,onset);
      oscillator.frequency.exponentialRampToValueAtTime(to,end);
      gain.gain.setValueAtTime(.001,onset);
      gain.gain.linearRampToValueAtTime(volume,onset+.012);
      gain.gain.exponentialRampToValueAtTime(.001,end);
      oscillator.connect(gain);
      gain.connect(context.destination);
      activeVoices.add(oscillator);
      oscillator.onended = ()=>{
        activeVoices.delete(oscillator);
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(onset);
      oscillator.stop(end+.008);
    }
  }

  const bindings = {
    ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right',
    ArrowUp:'jump', w:'jump', ' ':'jump', x:'action'
  };

  function mount(level, board, status, win, play) {
    const run = newRun(level);
    const abort = new AbortController();
    const {signal} = abort;
    const held = new Map();
    const pressed = new Set();
    const buttons = new Map();
    let keyboardNudge = 0;
    let nudgeDirection = '';
    const make = (tag, className, parent) => {
      const node = document.createElement(tag);
      node.className = className;
      parent.append(node);
      return node;
    };
    const hud = make('div','arcade-hud',board);
    const objective = make('strong','',hud);
    const gateStatus = make('span','',hud);
    const field = make('div','play-field arcade-field',board);
    const canvas = make('canvas','arcade-canvas',field);
    canvas.width = width;
    canvas.height = height;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label',level.title+' game area');
    canvas.setAttribute('aria-describedby','arcade-key-guide guardian-game-instructions');
    const controls = make('div','arcade-controls',board);
    const movement = make('div','arcade-control-group',controls);
    const tools = make('div','arcade-control-group',controls);
    const keys = make('p','arcade-keys',board);
    keys.id = 'arcade-key-guide';
    keys.textContent = '← → or A D to move · Space to jump'+(level.action ? ' · X to '+level.action.toLowerCase() : '');

    function update(message) {
      const count = run.goals.filter(goal=>goal.done).length;
      objective.textContent = count+' / '+run.goals.length+' '+level.count;
      gateStatus.textContent = count===run.goals.length ? 'Gate open · head right →' : 'Gate closed';
      status.textContent = message;
    }

    function engage(id, action) {
      held.set(id,action);
      pressed.add(action);
    }
    function clear() {
      held.clear();
      pressed.clear();
      keyboardNudge = 0;
      for(const button of buttons.values()) delete button.dataset.held;
    }
    function control(parent, action, label, key) {
      const button = make('button','play-control arcade-key',parent);
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-label',key);
      buttons.set(action,button);
      button.addEventListener('pointerdown',event=>{
        if(event.button!==0) return;
        event.preventDefault();
        canvas.focus({preventScroll:true});
        button.setPointerCapture(event.pointerId);
        engage(event.pointerId,action);
      },{signal});
      for(const type of ['pointerup','pointercancel','lostpointercapture']) {
        button.addEventListener(type,event=>held.delete(event.pointerId),{signal});
      }
      button.addEventListener('click',event=>{
        if(event.detail===0) engage('button-'+action,action);
      },{signal});
    }
    control(movement,'left','◀','Move left');
    control(movement,'right','▶','Move right');
    control(tools,'jump','↑ Jump','Jump');
    if(level.action) control(tools,'action',level.action,level.action);

    board.addEventListener('keydown',event=>{
      const action = bindings[event.key.toLowerCase()] ?? bindings[event.key];
      if(!action || event.altKey || event.ctrlKey || event.metaKey) return;
      if(event.key===' ' && event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      if(!event.repeat) engage(event.code,action);
    },{signal});
    window.addEventListener('keyup',event=>held.delete(event.code),{signal});
    window.addEventListener('blur',clear,{signal});
    document.addEventListener('visibilitychange',clear,{signal});
    board.addEventListener('focusout',event=>{
      if(!board.contains(event.relatedTarget)) clear();
    },{signal});

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const draw = createPainter(canvas,run);
    let frame = 0;
    let previous = 0;
    let camera = 0;
    const stepSeconds = 1/120;
    let timeRemaining = 0;
    function stop() {
      cancelAnimationFrame(frame);
      abort.abort();
      clear();
    }
    function tick(now) {
      const dt = previous ? Math.min((now-previous)/1000,1/20) : 1/60;
      previous = now;
      const directions = new Set(held.values());
      for(const direction of ['left','right']) {
        if(pressed.has(direction)) {
          keyboardNudge = .12;
          nudgeDirection = direction;
        }
      }
      keyboardNudge = Math.max(0,keyboardNudge-dt);
      if(!directions.size && keyboardNudge) directions.add(nudgeDirection);
      for(const [key] of held) if(typeof key==='string' && key.startsWith('button-')) held.delete(key);
      for(const [action,button] of buttons) {
        if(directions.has(action)) button.dataset.held = '';
        else delete button.dataset.held;
      }
      let won = false;
      timeRemaining += dt;
      while(timeRemaining>=stepSeconds && !won) {
        won = step(run,{
          left:directions.has('left'),right:directions.has('right'),
          jump:pressed.has('jump'),action:pressed.has('action')
        },stepSeconds,update,play);
        pressed.clear();
        timeRemaining -= stepSeconds;
      }
      camera = Math.max(0,Math.min(run.x-112,level.exit+50-width));
      draw(camera,reducedMotion.matches ? 0 : run.clock,!reducedMotion.matches);
      if(won) {
        play('finish');
        stop();
        win(level.finish);
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    update('Gold dots mark objectives. Complete them all and reach the gate.');
    draw(0,0);
    frame = requestAnimationFrame(tick);
    return stop;
  }

  return {levels,mount,playSound};
})();
