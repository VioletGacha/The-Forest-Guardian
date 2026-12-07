// Run: node verify-minigames.cjs. Minimal DOM/RAF/audio stubs, not a browser playtest.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = __dirname;
const source = name => fs.readFileSync(path.join(root, 'dist', name), 'utf8');

function setup({speed = '0', muted = 'true'} = {}) {
  let document;
  class Element {
    constructor(tag = 'div') {
      this.tagName = tag.toUpperCase(); this.children = []; this.parentElement = null;
      this.dataset = {}; this.style = {}; this.attributes = {}; this.events = {};
      this.hidden = false; this.inert = false; this.disabled = false; this.value = '';
      this.className = ''; this._text = ''; this._html = ''; this.paused = true;
      this.classList = {
        add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(' '); },
        remove: (...names) => { this.className = this.className.split(/\s+/).filter(n => !names.includes(n)).join(' '); },
        contains: name => this.className.split(/\s+/).includes(name),
        toggle: (name, force) => { const on = force ?? !this.classList.contains(name); this.classList[on ? 'add' : 'remove'](name); return on; },
      };
    }
    set textContent(value) { this._text = String(value); this.children = []; }
    get textContent() { return this._text + this.children.map(n => n.textContent).join(''); }
    set innerHTML(value) { this._html = value; this._text = ''; this.children = []; }
    get innerHTML() { return this._html; }
    get firstElementChild() { return this.children[0]; }
    get lastElementChild() { return this.children.at(-1); }
    append(...nodes) { for (const node of nodes) { node.parentElement = this; this.children.push(node); } }
    replaceChildren(...nodes) { this._text = ''; this.children = []; this.append(...nodes); }
    remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(n => n !== this); }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return this.attributes[name]; }
    removeAttribute(name) { delete this.attributes[name]; }
    addEventListener(type, fn, options = {}) {
      (this.events[type] ??= []).push(fn);
      options.signal?.addEventListener('abort', () => { this.events[type] = this.events[type].filter(item => item !== fn); });
    }
    dispatch(type, values = {}) {
      const event = {target: this, preventDefault() {}, ...values};
      for (const fn of [...(this.events[type] || [])]) fn(event);
    }
    click() {
      if (this.disabled || this.hidden) return;
      for (let parent = this; parent; parent = parent.parentElement) if (parent.inert) return;
      this.onclick?.({target: this}); this.dispatch('click', {detail: 0});
    }
    pause() { this.paused = true; }
    play() { this.paused = false; return Promise.resolve(); }
    focus(options) { document.activeElement = this; this.focusOptions = options; }
    getBoundingClientRect() { return {top: 200}; }
    get offsetHeight() { return 60; }
    get clientHeight() { return 120; }
    get scrollHeight() { return Math.max(20, Math.ceil(this.textContent.length / 60) * 20); }
    matches(selector) { return selector.startsWith('.') ? this.classList.contains(selector.slice(1)) : this.tagName.toLowerCase() === selector; }
    querySelectorAll(selector) {
      return this.children.flatMap(child => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]);
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    contains(node) { return node === this || this.children.some(child => child.contains(node)); }
    setPointerCapture() {}
    showModal() { this.open = true; }
    close() { this.open = false; }
  }
  class Button extends Element { constructor() { super('button'); } }
  const map = {};
  const html = source('index.html');
  for (const match of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*\bid="([^"]+)"[^>]*)>/g)) {
    const node = match[1] === 'button' ? new Button() : new Element(match[1]);
    node.hidden = /\bhidden\b/.test(match[2]); map[match[3]] = node;
  }
  const stage = new Element(); const topbar = new Element();
  document = new Element();
  document.hidden = false; document.activeElement = null;
  document.createElement = tag => tag === 'button' ? new Button() : new Element(tag);
  document.createTextNode = text => { const node = new Element('text'); node.textContent = text; return node; };
  document.getElementById = id => { assert(map[id], 'Unknown required DOM id: ' + id); return map[id]; };
  document.querySelector = selector => selector === '.visual-stage' ? stage : selector === '.topbar' ? topbar : null;
  const window = new Element();
  window.innerHeight = 900; window.scrollY = 0; window.scrolls = [];
  window.scrollTo = values => window.scrolls.push(values);
  window.matchMedia = () => ({matches: false});
  const storage = new Map([['fg-text-speed', speed], ['fg-muted', muted]]);
  const intervals = new Map(); const timeouts = new Map(); const frames = new Map();
  let sequence = 0; let now = 0; const runs = [];
  const model = require('./dist/guardian-arcade-model.js');
  const trackedModel = {...model, newRun(level) { const run = model.newRun(level); runs.push(run); return run; }};
  const context = vm.createContext({
    window, document, structuredClone, Set, Map, AbortController, HTMLButtonElement: Button,
    matchMedia: window.matchMedia, GuardianArcadeModel: trackedModel,
    GuardianArcadeArt: {createPainter: () => () => {}},
    localStorage: {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key)},
    setInterval: fn => { const id = ++sequence; intervals.set(id, fn); return id; },
    clearInterval: id => intervals.delete(id),
    setTimeout: fn => { const id = ++sequence; timeouts.set(id, fn); return id; },
    clearTimeout: id => timeouts.delete(id),
    requestAnimationFrame: fn => { const id = ++sequence; frames.set(id, fn); return id; },
    cancelAnimationFrame: id => frames.delete(id),
    Date: class extends Date { static now() { return now; } },
    console, Blob, URL,
  });
  for (const file of ['story.js', 'model.js', 'dialogue-pages.js', 'story-edits.js', 'guardian-arcade.js', 'guardian-games.js', 'scene-transitions.js', 'music.js', 'credits-content.js', 'credits.js', 'novel.js']) {
    vm.runInContext(source(file), context, {filename: file});
    for (const name of ['ForestModel', 'ForestDialogue', 'ForestStoryEdits']) if (window[name]) context[name] = window[name];
  }
  const run = expression => vm.runInContext(expression, context);
  const value = expression => JSON.parse(run('JSON.stringify(' + expression + ')'));
  const finishReply = () => { for (let i = 0; i < 100; i++) { run('if(typing)finishLine();'); if (run('pageIndex===pages.length-1')) return; run('next()'); } throw Error('Pagination did not terminate'); };
  const frame = () => { const scheduled = [...frames]; frames.clear(); now += 17; for (const [, fn] of scheduled) fn(now); };
  const solve = () => {
    const id = map['guardian-game'].dataset.game;
    if (id === 'peat-safe') {
      const cells = map['guardian-game-board'].querySelectorAll('button');
      for (const [index, turns] of [[0, 3], [1, 3], [2, 2], [3, 1]]) for (let i = 0; i < turns; i++) cells[index].click();
    } else {
      // Simulate a completed model at the gate to exercise the real runtime's win/disposal path.
      const current = runs.at(-1);
      for (const goal of current.goals) goal.done = true;
      Object.assign(current, {x: current.level.exit, y: current.level.exitY, grounded: true, vy: 0, support: null});
      frame();
    }
    assert(!map['guardian-game-continue'].hidden, 'Winning exposes Continue story');
    assert(map['guardian-game-board'].inert, 'Won board stops accepting input');
  };
  const decision = nextId => {
    const id = run('Object.keys(story.nodes).find(id=>story.nodes[id].choices?.some(c=>c.next===' + JSON.stringify(nextId) + '))');
    assert(id, 'Expected choice for ' + nextId);
    run('enter(' + JSON.stringify(id) + ')'); finishReply();
    return id;
  };
  const choose = nextId => run('choose(currentNode.choices.find(c=>c.next===' + JSON.stringify(nextId) + '))');
  return {map, window, document, run, value, runs, intervals, frames, frame, solve, decision, choose, finishReply,
    tick: milliseconds => { now += milliseconds; for (const fn of [...intervals.values()]) fn(); },
  };
}

const ids = ['clear-safe', 'peat-safe', 'ember-safe', 'restoration'];
for (const id of ids) {
  const s = setup(); const origin = s.decision(id);
  const before = s.value('({state,history,journal,lastPartner})');
  s.choose(id); s.finishReply();
  assert.equal(s.map.continue.textContent, 'Start minigame');
  assert.deepEqual(s.value('state'), before.state, 'Choice effects wait for challenge success');
  assert.deepEqual(s.value('journal'), before.journal);
  assert.equal(s.value('history').length, before.history.length + 1);
  s.run('next()'); assert(s.run('GuardianGames.active'));
  const activeState = s.value('({state,currentId,history,journal})');
  s.run('next()'); assert.deepEqual(s.value('({state,currentId,history,journal})'), activeState, 'Hidden story Continue cannot bypass a challenge');
  assert(s.map.dialogue.hidden && s.map.choices.hidden && s.map.character.hidden && s.map['player-character'].hidden);
  s.map['guardian-game-continue'].click(); assert(s.run('GuardianGames.active'), 'Unwon Continue cannot advance');
  const oldRun = s.runs.at(-1);
  s.map['guardian-game-reset'].click();
  if (id !== 'peat-safe') { assert.notEqual(s.runs.at(-1), oldRun); assert(s.runs.at(-1).goals.every(g => !g.done)); assert.equal(s.frames.size, 1, 'Reset leaves one RAF loop'); }
  s.map['guardian-game-back'].click();
  assert.equal(s.run('currentId'), origin);
  assert.deepEqual(s.value('({state,history,journal,lastPartner})'), before, 'Back restores exact decision and removes abandoned reply');
  assert(!s.map.choices.hidden && !s.map.dialogue.hidden);
  assert(s.map.choices.querySelector('button').focusOptions.preventScroll);
  assert.equal(s.frames.size, 0); assert.equal(s.map['guardian-game-board'].children.length, 0);
  assert.equal(s.window.scrolls.length, 0, 'Minigame and Back never force a page scroll');
  s.choose(id); s.finishReply(); s.run('next()'); s.solve();
  assert.deepEqual(s.value('journal'), before.journal, 'Winning alone does not commit until Continue');
  s.map['guardian-game-continue'].click();
  assert.equal(s.run('currentId'), id); assert(!s.run('GuardianGames.active'));
  assert.equal(s.value('journal').length, before.journal.length + 1);
  s.run('completeChallenge()'); assert.equal(s.value('journal').length, before.journal.length + 1, 'Repeated completion is harmless');
  assert.equal(s.frames.size, 0); assert.equal(s.map['guardian-game-continue'].onclick, null);
}

// Back can switch to a harmful option; its pre-existing immediate damage/fire presentation is retained.
{
  const s = setup(); s.decision('clear-safe'); s.choose('clear-safe'); s.finishReply(); s.run('next()'); s.map['guardian-game-back'].click();
  s.choose('clear-loss'); assert(s.run('state.burned')); assert(s.map['forest-art'].className.includes('burn-damage'));
  s.finishReply(); s.run('next()'); assert.equal(s.run('currentId'), 'clear-loss'); assert(!s.run('GuardianGames.active'));
}

// Challenge starts only after the last page and typing completion of the player's reply.
{
  const s = setup({speed: '20'}); s.decision('peat-safe');
  s.run("currentNode.choices.find(c=>c.next==='peat-safe').say=('Read this reply before the challenge. ').repeat(50)");
  s.choose('peat-safe'); assert(s.run('typing')); assert(s.run('pages.length>1'));
  s.run('next()'); assert(!s.run('typing') && !s.run('GuardianGames.active'));
  s.run('next()'); assert(s.run('pageIndex===1') && !s.run('GuardianGames.active'));
  s.finishReply(); s.run('next()'); assert(s.run('GuardianGames.active'));
  s.map['guardian-game-back'].click(); assert(!s.map.choices.hidden, 'Back restores the final choice page even with typing enabled');
}

for (const id of ids) {
  const s = setup(); s.map['opening-overlay'].hidden = true; s.decision(id); s.choose(id); s.finishReply(); s.run('next()');
  s.run("revealed.add('careless')"); s.run('restart()');
  assert(!s.run('GuardianGames.active')); assert.equal(s.run('pendingChallenge'), null);
  assert.equal(s.run('currentId'), null); assert.equal(s.frames.size, 0); assert.equal(s.intervals.size, 0);
  assert(s.map['guardian-game'].hidden && !s.map['welcome-overlay'].hidden && s.map['opening-overlay'].hidden);
  assert.equal(s.run('revealed.size'), 0); assert.equal(s.map['guardian-game-back'].onclick, null);
  assert.equal(s.run('journal.length'), 0); assert.equal(s.run('history.length'), 0);
}

// Sound shares the existing context/preference and cancellation stops scheduled game voices.
{
  const s = setup({muted: 'false'});
  s.run("audio={state:'running'}");
  // Expose counters through callable assignments, avoiding an AudioContext implementation.
  s.run('globalThis.soundCounts={plays:0,stops:0};GuardianArcade.playSound=(context,name,voices)=>{soundCounts.plays++;voices.add({stop(){soundCounts.stops++}})}');
  s.decision('clear-safe'); s.choose('clear-safe'); s.finishReply(); s.run('next()');
  s.run("playArcadeSound('jump')"); assert.equal(s.run('soundCounts.plays'), 1);
  s.map.sound.click(); assert.equal(s.run('soundCounts.stops'), 1); s.run("playArcadeSound('jump')"); assert.equal(s.run('soundCounts.plays'), 1);
  s.map.sound.click(); s.run("playArcadeSound('jump')"); assert.equal(s.run('soundCounts.plays'), 2);
  s.document.hidden = true; s.run("playArcadeSound('jump')"); assert.equal(s.run('soundCounts.plays'), 2); s.document.hidden = false;
  s.map['guardian-game-reset'].click(); assert.equal(s.run('soundCounts.stops'), 2);
  s.run("playArcadeSound('jump')"); s.map['guardian-game-back'].click(); assert.equal(s.run('soundCounts.stops'), 3);
}

// Drive all 48 branching paths through the real novel/game bridge, simulating arcade gate completion.
let paths = 0;
for (let opening = 0; opening < 3; opening++) for (let mask = 0; mask < 16; mask++) {
  const s = setup(); const indices = [opening, ...[0, 1, 2, 3].map(bit => (mask >> bit) & 1)];
  s.map['opening-overlay'].hidden = true; s.run('begin()');
  let decisions = 0; let cycles = 0; let recoveryStarted = false;
  while (s.map.ending.hidden) {
    assert(++cycles < 2000, 'Full path must terminate');
    if (s.run('GuardianGames.active')) { s.solve(); s.map['guardian-game-continue'].click(); continue; }
    if (s.run('recoveryTimer!==null')) { recoveryStarted = true; const before = s.run('currentId'); s.run('next()'); assert.equal(s.run('currentId'), before, 'Recovery gate cannot be bypassed'); s.tick(12000); continue; }
    if (s.run('currentNode.choices && !typing && pageIndex===pages.length-1')) {
      s.map.choices.children[indices[decisions++]].click();
    } else s.map.continue.click();
  }
  assert.equal(decisions, 5); assert.equal(s.run('journal.length'), 5);
  assert(s.run("revealed.has('careless')"), 'Hayate reveal remains on every path');
  assert.equal(s.run('state.recovery'), recoveryStarted ? 1 : 0);
  assert(s.run('ForestCredits.active'), 'Credits automatically appear on every ending');
  const finalState = s.value('({state,journal,history})');
  s.run('next()');
  assert.deepEqual(s.value('({state,journal,history})'), finalState, 'Credits cannot advance or alter the finished story');
  s.map['credits-close'].click();
  assert(!s.run('ForestCredits.active'));
  assert(!s.map.ending.hidden, 'Closing credits preserves the ending and reflection');
  s.map['watch-credits'].click();
  assert(s.run('ForestCredits.active'), 'Ending button replays credits');
  assert.deepEqual(s.value('({state,journal,history})'), finalState, 'Replaying credits never changes the journey');
  s.run('restart()');
  assert(!s.run('ForestCredits.active'), 'Story restart closes active credits');
  assert(!s.map['welcome-overlay'].hidden && s.map['opening-overlay'].hidden, 'Restart returns to name entry without replaying the film');
  assert.equal(s.frames.size, 0); assert.equal(s.intervals.size, 0); paths++;
}
assert.equal(paths, 48);

const html = source('index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(match => match[1].split('?')[0]);
for (const [left, right] of [['guardian-arcade-model.js', 'guardian-arcade-art.js'], ['guardian-arcade-art.js', 'guardian-arcade.js'], ['guardian-arcade.js', 'guardian-games.js'], ['guardian-games.js', 'novel.js']]) {
  assert(scripts.indexOf(left) >= 0 && scripts.indexOf(left) < scripts.indexOf(right), 'Script dependency order');
}
assert(!html.includes('forest-events.js'), 'Old environmental animations are not substituted for current fire/recovery');
assert(!source('guardian-games.js').includes('scrollIntoView('));
console.log('Passed: four games, actual water-puzzle solution, completion/retry/Back/restart, state/transcript isolation, pagination, audio cleanup, no forced scroll, and all 48 story paths through the minigame bridge.');
