const GuardianGames = (() => {
  const panel = document.getElementById('guardian-game');
  const title = document.getElementById('guardian-game-title');
  const instructions = document.getElementById('guardian-game-instructions');
  const board = document.getElementById('guardian-game-board');
  const status = document.getElementById('guardian-game-status');
  const proceed = document.getElementById('guardian-game-continue');
  const reset = document.getElementById('guardian-game-reset');
  const back = document.getElementById('guardian-game-back');
  let active = false;
  let silence = () => {};

  function supports(id) {
    return Object.hasOwn(GuardianArcade.levels,id) || id==='peat-safe';
  }

  function element(tag, className, parent, text) {
    const node = document.createElement(tag);
    if(className) node.className = className;
    if(text) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, className, name, onClick) {
    const node = element('button',className,parent);
    node.type = 'button';
    node.setAttribute('aria-label',name);
    node.addEventListener('click',onClick);
    return node;
  }

  function glyph(parent, icon, label) {
    const mark = element('span','field-icon',parent,icon);
    mark.setAttribute('aria-hidden','true');
    const name = element('span','field-label',parent,label);
    return {mark,name};
  }

  function meter(parent) {
    const container = element('div','field-meter',parent);
    const track = element('div','field-track',container);
    const fill = element('span','',track);
    track.setAttribute('aria-hidden','true');
    const text = element('span','field-count',container);
    return (count,total,label) => {
      fill.style.width = (count/total*100)+'%';
      text.textContent = count+' / '+total+' '+label;
    };
  }

  function peat(win) {
    const tiles = [
      {name:'Water source',ports:[1],icon:'💧'},
      {name:'Top bend',ports:[3,2],turns:1}, null,
      null, {name:'Fork',ports:[0,1,2],turns:1}, {name:'East bend',ports:[3,2],turns:2},
      {name:'West pool',ports:[1],icon:'🌿'}, {name:'Lower bend',ports:[0,3],turns:3},
      {name:'East pool',ports:[0],icon:'🌿'}
    ];
    const pools=[6,8];
    const goals = ['north','east','south','west'];
    const field=element('div','play-field channel-field',board);
    const grid=element('div','channel-grid',field);
    const progress=meter(board);
    const controls=[];
    const ports = index=>tiles[index]?.ports.map(port=>(port+(tiles[index].turns||0))%4)||[];

    function neighbour(index,direction) {
      if(direction===0&&index>=3) return index-3;
      if(direction===1&&index%3<2) return index+1;
      if(direction===2&&index<6) return index+3;
      if(direction===3&&index%3>0) return index-1;
      return -1;
    }

    function redraw() {
      const wet=new Set([0]);
      for(const index of wet) for(const direction of ports(index)) {
        const next=neighbour(index,direction);
        if(ports(next).includes((direction+2)%4)) wet.add(next);
      }
      tiles.forEach((tile,index)=>{
        if(!tile) return;
        const cell=controls[index];
        const ends=ports(index);
        cell.dataset.wet=String(wet.has(index));
        cell.classList.toggle('pool-full',pools.includes(index)&&wet.has(index));
        cell.querySelectorAll('.channel-arm').forEach((arm,i)=>arm.hidden=!ends.includes(i));
        if(tile.turns!==undefined) cell.setAttribute('aria-label',tile.name+', opens '+ends.map(i=>goals[i]).join(', ')+'. Rotate clockwise');
      });
      const filled=pools.filter(i=>wet.has(i)).length;
      progress(filled,pools.length,'pools filled');
      status.textContent=filled===1?'One pool is filling. Follow the blue channel to find the second route.':'Water follows blue channels. Turn the dry bends to connect their openings.';
      if(filled===pools.length) win('Water reaches both pools. Maya’s team uses your plan to keep the peatland wet.');
    }

    tiles.forEach((tile,index)=>{
      if(!tile) {
        const reeds=element('div','channel-reeds',grid,'✧');
        reeds.setAttribute('aria-hidden','true');
        return;
      }
      const cell=tile.turns===undefined
        ? element('div','channel-tile channel-end',grid)
        : button(grid,'channel-tile',tile.name,()=>{
          tile.turns=(tile.turns+1)%4;
          redraw();
        });
      controls[index]=cell;
      for(const direction of goals) element('span','channel-arm channel-'+direction,cell).setAttribute('aria-hidden','true');
      element('span','channel-core',cell).setAttribute('aria-hidden','true');
      if(tile.icon) glyph(cell,tile.icon,tile.name);
      else element('span','channel-turn',cell,'↻').setAttribute('aria-hidden','true');
    });
    redraw();
  }

  let dispose;

  function stopGame() {
    dispose?.();
    dispose = undefined;
    silence();
  }

  function cancel() {
    stopGame();
    active=false;
    panel.hidden=true;
    board.inert=true;
    board.replaceChildren();
    proceed.onclick=null;
    reset.onclick=null;
    back.onclick=null;
    silence=()=>{};
  }

  function show(id,finish,returnToChoice,playSound=()=>{},stopSound=()=>{}) {
    const level = Object.hasOwn(GuardianArcade.levels,id) ? GuardianArcade.levels[id] : undefined;
    if(!level && id!=='peat-safe') return false;
    cancel();
    silence=stopSound;
    const heading = level?.title ?? 'Guide the Water';
    const description = level?.instructions ?? 'Turn the channel pieces to carry water from the source to both peat pools.';
    active=true;
    for(const id of ['dialogue','choices','character','player-character']) document.getElementById(id).hidden=true;
    panel.hidden=false;
    panel.dataset.game=id;
    title.textContent=heading;
    instructions.textContent=description;

    function start(focusBoard=false) {
      stopGame();
      board.replaceChildren();
      board.inert=false;
      panel.classList.remove('challenge-won');
      status.textContent='';
      proceed.hidden=true;
      reset.hidden=false;
      const win = message=>{
        board.inert=true;
        status.textContent=message;
        panel.classList.add('challenge-won');
        proceed.hidden=false;
        reset.hidden=true;
        proceed.focus({preventScroll:true});
      };
      if(level) {
        dispose = GuardianArcade.mount(level,board,status,win,playSound);
        board.querySelector('canvas').focus({preventScroll:true});
      } else {
        peat(win);
        (focusBoard?board.querySelector('button'):title).focus({preventScroll:true});
      }
    }

    proceed.onclick=()=>{
      if(proceed.hidden) return;
      cancel();
      finish();
    };
    reset.onclick=()=>start(true);
    back.onclick=()=>{
      cancel();
      returnToChoice();
    };
    start();
    // Focus is already set with preventScroll. Never scroll an embedded Preview's parent.
    return true;
  }

  return {show,cancel,supports,get active(){return active;}};
})();
