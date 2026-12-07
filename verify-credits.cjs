// Run: node verify-credits.cjs. Source-based mock DOM/RAF checks; no browser certification.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = name => fs.readFileSync(__dirname + '/dist/' + name, 'utf8');
const expected = ['AI USED: MANUS','CHARACTER DESIGN: SUZE','ASSISTANT: UZU','OPENING SCENE: SUZE','SPEACIAL GUEST: RANGER MAYA','VILLAIN: HAYATE','MC: Y/N (you!)','PIP: PIP','DIRECTOR: UZU','PRODUCER: SUZE','VOICE ACTORS: MOM (But backed out last min)','IDEA: IDK MAN','SPEACIAL EVENT: CODEFEST 2026 SINGAPORE'];
function setup(reduced = false) {
  let document;
  class Node {
    constructor() {
      this.children = []; this.attributes = {}; this.style = {}; this.dataset = {}; this.events = {};
      this.open = false; this.scrollTop = 0; this.scrollHeight = 2300; this.clientHeight = 480;
      this.offsetTop = 1700; this.className = ''; this._text = '';
      this.classList = {add: name => this.classes.add(name), toggle: (name, value) => value ? this.classes.add(name) : this.classes.delete(name)};
      this.classes = new Set();
    }
    get textContent() { return this._text + this.children.map(n => n.textContent).join(''); }
    set textContent(value) { this._text = String(value); this.children = []; }
    append(node) { this.children.push(node); }
    replaceChildren(...nodes) { this.children = nodes; this._text = ''; }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    addEventListener(type, fn) { (this.events[type] ??= []).push(fn); }
    dispatch(type, extra = {}) { const e = {preventDefault(){}, ...extra}; for (const fn of this.events[type] || []) fn(e); }
    focus(options) { document.activeElement = this; this.focusOptions = options; }
    showModal() { this.open = true; }
    close() { this.open = false; this.dispatch('close'); }
  }
  const map = {};
  for (const id of ['end-credits','credits-viewport','credits-roll','credits-pause','credits-status','blooper-title','blooper-take','blooper-stage','blooper-prop','blooper-cast','blooper-speaker','blooper-line','credits-progress','credits-ending-name','credits-close','credits-replay','blooper-next']) map[id] = new Node();
  document = new Node(); document.hidden = false;
  document.getElementById = id => { assert(map[id], 'Missing required credit id: ' + id); return map[id]; };
  document.createElement = () => new Node();
  const frames = new Map(); let sequence = 0, now = 0, closed = 0;
  const motion = {matches: reduced, events: {}, addEventListener(type, fn) { this.events[type] = fn; }};
  const musicCalls = []; let fades = 0, portraits = 0;
  const context = vm.createContext({ForestMusic: {setMode: (...args) => musicCalls.push(args)}, ForestTransitions: {revealTarget: () => fades++}, document, window: {matchMedia: () => motion}, requestAnimationFrame: fn => { const id = ++sequence; frames.set(id, fn); return id; }, cancelAnimationFrame: id => frames.delete(id)});
  vm.runInContext(source('credits-content.js'), context);
  vm.runInContext(source('credits.js'), context);
  const content = vm.runInContext('window.FOREST_CREDITS', context);
  const credits = vm.runInContext('ForestCredits', context);
  const show = () => credits.show({playerName: '<Suzanna>', endingTitle: 'A home still standing.', renderPortrait: id => { portraits++; return '<svg data-who="' + id + '"></svg>'; }, onClose: () => closed++});
  const frame = (delta = 100) => { now += delta; const work = [...frames.values()]; frames.clear(); for (const fn of work) fn(now); };
  return {map, document, frames, motion, content, credits, show, frame, musicCalls, get fades(){return fades;}, get portraits(){return portraits;}, get closed(){return closed;}};
}
let s = setup();
assert.deepEqual(Array.from(s.content.credits), expected);
assert.equal(s.content.joke.length, 3);
assert.equal(Array.from(s.content.joke).join(' ').match(/[.!?](?=\s|$)/g).length, 3);
assert.equal(s.content.bloopers.length, 4);
for (const scene of s.content.bloopers) { assert.equal(scene.cast.length, 2); assert.equal(scene.lines.length, 4); for (const line of scene.lines) assert(scene.cast.includes(line.speaker) || line.speaker === 'crew'); }
let layoutReads = 0;
for (const key of ['scrollHeight','clientHeight']) {
  const value = s.map['credits-viewport'][key];
  Object.defineProperty(s.map['credits-viewport'], key, {get(){layoutReads++; return value;}});
}
s.show();
const initialReads = layoutReads;
assert(s.credits.active); assert.equal(s.frames.size, 1);
assert(s.map['credits-close'].focusOptions.preventScroll);
for (const entry of expected) assert(s.map['credits-roll'].textContent.includes(entry), entry);
assert.equal(s.map['credits-ending-name'].textContent, 'A home still standing.');
assert.equal(s.map['blooper-speaker'].textContent, 'HAYATE');
s.frame(); for (let i = 0; i < 60; i++) s.frame();
assert(s.map['credits-viewport'].scrollTop > 0); assert.equal(layoutReads, initialReads, 'No per-frame viewport geometry reads'); assert.equal(s.portraits, 2, 'Same cast reuses actor SVGs');
assert.equal(s.map['blooper-speaker'].textContent, '<Suzanna>');
s.map['credits-pause'].dispatch('click'); assert.equal(s.frames.size, 0);
assert.equal(s.map['credits-pause'].textContent, 'Resume credits');
const top = s.map['credits-viewport'].scrollTop; s.frame(10000); assert.equal(s.map['credits-viewport'].scrollTop, top);
s.map['credits-pause'].dispatch('click'); assert.equal(s.frames.size, 1);
s.frame();
s.document.hidden = true; s.document.dispatch('visibilitychange'); assert.equal(s.frames.size, 0);
s.frame(10000); assert.equal(s.map['credits-viewport'].scrollTop, top);
s.document.hidden = false; s.document.dispatch('visibilitychange'); assert.equal(s.frames.size, 1);
s.frame();
s.map['credits-viewport'].dispatch('wheel'); assert.equal(s.frames.size, 0);
s.map['blooper-next'].dispatch('click'); assert(s.map['blooper-line'].textContent.length > 0);
s.map['credits-replay'].dispatch('click'); assert.equal(s.map['credits-viewport'].scrollTop, 0); assert.equal(s.frames.size, 1);
s.frame(); for (let i = 0; i < 840; i++) s.frame();
assert.equal(s.frames.size, 0); assert(s.map['credits-pause'].disabled); assert.equal(s.map['credits-progress'].style.width, '100%');
assert(s.map['credits-status'].textContent.includes('final joke'));
assert.equal(s.map['credits-viewport'].scrollTop, 1688, 'Final roll stops at the start of the joke rather than hiding it below the viewport');
s.map['credits-close'].dispatch('click'); assert(!s.credits.active); assert.equal(s.closed, 1);
s.map['end-credits'].dispatch('close'); assert.equal(s.closed, 1, 'Close callback is idempotent');
s.show(); s.credits.cancel(false); assert.equal(s.closed, 1, 'Story restart avoids stealing the name-entry focus'); assert.equal(s.frames.size, 0);
s.show(); s.map['end-credits'].dispatch('cancel'); assert(!s.credits.active); assert.equal(s.closed, 2);
s = setup(true); s.show(); assert.equal(s.frames.size, 0); assert(s.map['end-credits'].classes.has('credits-reduced'));
s.map['blooper-next'].dispatch('click'); assert.equal(s.map['blooper-speaker'].textContent, 'HAYATE'); assert.equal(s.map['blooper-line'].textContent, 'The camera deserves my good side.');
s.map['credits-pause'].dispatch('click'); assert.equal(s.frames.size, 1, 'Reduced-motion reader may explicitly request the roll');
s.motion.matches = false; s.motion.events.change(); s.motion.matches = true; s.motion.events.change(); assert.equal(s.frames.size, 0);
s.credits.cancel();
// Each individual sentence changes the actual scene composition, prop and shot counter.
s = setup(true); s.show();
const sentences = Array.from(s.content.bloopers).flatMap(scene => Array.from(scene.lines).flatMap(line => line.text.split(/(?<=[.!?])\s+(?=[A-Z])/u)));
assert.equal(sentences.length, 34);
const observed = [s.map['blooper-line'].textContent];
let previousShot = s.map['blooper-stage'].dataset.shot, previousProp = s.map['blooper-prop'].textContent;
const firstActor = s.map['blooper-cast'].children[0];
for (let index = 1; index < sentences.length; index++) {
  s.map['blooper-next'].dispatch('click');
  observed.push(s.map['blooper-line'].textContent);
  assert.notEqual(s.map['blooper-stage'].dataset.shot, previousShot);
  assert.notEqual(s.map['blooper-prop'].textContent, previousProp);
  assert.equal(s.map['blooper-stage'].dataset.beat, String(index));
  if (index === 1) assert.equal(s.map['blooper-cast'].children[0], firstActor);
  previousShot = s.map['blooper-stage'].dataset.shot; previousProp = s.map['blooper-prop'].textContent;
}
assert.deepEqual(observed, sentences); assert.equal(s.portraits, 4, 'Only four reusable actors across all 34 shots');
assert.equal(s.fades, 34); assert.deepEqual(s.musicCalls[0], ['credits', true]);
s.credits.cancel(); assert.equal(s.musicCalls.at(-1)[0], 'none');
const html = source('index.html');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length);
for (const id of Object.keys(s.map)) assert(ids.includes(id), 'Missing markup: ' + id);
assert(html.includes('id="watch-credits"'));
assert(html.indexOf('src="credits-content.js') < html.indexOf('src="credits.js'));
assert(html.indexOf('src="credits.js') < html.indexOf('src="novel.js'));
assert(source('credits.css').includes('background: #071f18;'));
assert(source('credits.css').includes('#end-credits #blooper-line, #end-credits .credits-final-joke p { color: #f7f1d9; }'), 'Shared dialog paragraph styles must not darken outtake/joke text');
assert(source('novel.js').includes("announce(title+' '+text);playEndCredits();}"));
assert(source('novel.js').includes("ForestMusic.setMode('none');ForestCredits.cancel(false);"));
console.log('Passed: exact 13 credits, three-sentence joke, 34 sentence-level scenes with fades, four cached actors, no per-frame geometry reads, roll/pause/replay/visibility/manual reading/reduced motion/completion/close/restart cleanup, safe player labels and ending markup hooks.');
