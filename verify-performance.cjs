#!/usr/bin/env node
'use strict';
/*
 * Run: node verify-performance.cjs
 * Offline, dependency-free source/DOM verification. This file is the only output.
 * Executes the real three controllers in isolated vm contexts. Lifecycle tests also
 * execute real novel/opening/credits code with only layout, game, and dialogue-SFX
 * boundaries stubbed. No browser, network, snapshots, Git, or production writes.
 *
 * Fidelity notes:
 * - Native play() sets paused=false BEFORE its promise settles; pause() rejects
 *   outstanding play promises with AbortError. Resolving a promise never resurrects
 *   paused playback. Autoplay rejection leaves paused=true.
 * - MutationObserver deliveries are asynchronous and filtered to observed targets.
 * - WAAPI cancel callbacks can be delivered late; cancellation itself is immediate.
 * - Geometry/style/IO/SMIL are controlled inputs, NOT measurements of real rendering.
 *   These tests cannot establish FPS, GPU cost, audible lo-fi quality, asset reachability,
 *   or the final appearance of a blooper scene. Parent-owned credits/minigame tests
 *   remain separate; this file neither reads nor changes those tests.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = __dirname;
const sources = {};
for (const name of ['index.html', 'music.js', 'scene-transitions.js', 'forest-performance.js',
  'performance.css', 'novel.js', 'opening.js', 'credits.js', 'forest-art.js',
  'story.js', 'model.js', 'story-edits.js']) {
  sources[name] = fs.readFileSync(path.join(root, 'dist', name), 'utf8');
}
const stableNames = ['music.js', 'scene-transitions.js', 'forest-performance.js'];
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const results = [];
const tests = [];
function test(name, fn) { tests.push({name, fn}); }
async function drain() { for (let i = 0; i < 8; i++) await Promise.resolve(); }
function plain(value) { return JSON.parse(JSON.stringify(value)); }

class Events {
  constructor() { this.listeners = new Map(); this.handlers = new Map(); }
  addEventListener(type, fn, options = {}) {
    if (typeof fn !== 'function') return;
    const list = this.listeners.get(type) || [];
    if (!list.some(item => item.fn === fn)) list.push({fn, options});
    this.listeners.set(type, list);
  }
  removeEventListener(type, fn) {
    this.listeners.set(type, (this.listeners.get(type) || []).filter(item => item.fn !== fn));
  }
  dispatchEvent(event) {
    event.target ||= this;
    event.currentTarget = this;
    event.preventDefault ||= function () { this.defaultPrevented = true; };
    event.stopPropagation ||= function () { this.stopped = true; };
    for (const item of [...(this.listeners.get(event.type) || [])]) {
      item.fn.call(this, event);
      if (item.options && item.options.once) this.removeEventListener(event.type, item.fn);
    }
    if (event.bubbles && !event.stopped && this.parentNode) this.parentNode.dispatchEvent(event);
    return !event.defaultPrevented;
  }
  emit(type, extra = {}) { return this.dispatchEvent({type, ...extra}); }
  setHandler(type, fn) {
    if (!this.handlers.has(type)) {
      this.addEventListener(type, event => this.handlers.get(type)?.call(this, event));
    }
    this.handlers.set(type, fn);
  }
}
for (const type of ['click', 'change', 'keydown', 'submit']) {
  Object.defineProperty(Events.prototype, 'on' + type, {
    get() { return this.handlers.get(type) || null; },
    set(fn) { this.setHandler(type, fn); }
  });
}
class Classes {
  constructor(element) { this.element = element; }
  values() { return this.element.className.split(/\s+/).filter(Boolean); }
  contains(name) { return this.values().includes(name); }
  add(...names) { this.element.className = [...new Set([...this.values(), ...names])].join(' '); }
  remove(...names) { this.element.className = this.values().filter(name => !names.includes(name)).join(' '); }
  toggle(name, force) {
    const value = force === undefined ? !this.contains(name) : Boolean(force);
    if (value) this.add(name); else this.remove(name);
    return value;
  }
}
class Element extends Events {
  constructor(doc, tag = 'div') {
    super(); this.ownerDocument = doc; this.localName = tag.toLowerCase(); this.nodeType = 1;
    this.attributes = new Map(); this.dataset = {}; this.style = {}; this.children = [];
    this.parentNode = null; this.classList = new Classes(this); this.textContent = '';
    this.value = ''; this.disabled = false; this.rect = {top: 100, left: 0, width: 820, height: 460, bottom: 560, right: 820};
    this.geometryReads = 0; this.clientHeight = 300; this.clientWidth = 820;
    this.scrollHeight = 1800; this.scrollTop = 0; this.offsetTop = 1500;
    this.animations = []; this.animationSupported = true;
  }
  get id() { return this.getAttribute('id') || ''; }
  set id(value) { this.setAttribute('id', value); }
  get className() { return this.getAttribute('class') || ''; }
  set className(value) { this.setAttribute('class', value); }
  get hidden() { return this.attributes.has('hidden'); }
  set hidden(value) { if (value) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
  get open() { return this.attributes.has('open'); }
  set open(value) { if (value) this.setAttribute('open', ''); else this.removeAttribute('open'); }
  get isConnected() { let node = this; while (node.parentNode) node = node.parentNode; return node === this.ownerDocument; }
  get firstElementChild() { return this.children.find(node => node.nodeType === 1) || null; }
  get lastElementChild() { return [...this.children].reverse().find(node => node.nodeType === 1) || null; }
  getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; }
  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    this.ownerDocument.notify({type: 'attributes', target: this, attributeName: name});
  }
  removeAttribute(name) {
    if (this.attributes.delete(name)) this.ownerDocument.notify({type: 'attributes', target: this, attributeName: name});
  }
  contains(node) { return node === this || this.children.some(child => child.contains?.(node)); }
  matches(selector) {
    if (selector.startsWith('.')) return this.classList.contains(selector.slice(1));
    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector === '[hidden]') return this.hidden;
    return this.localName === selector;
  }
  closest(selector) {
    for (let node = this; node && node.nodeType === 1; node = node.parentNode) if (node.matches(selector)) return node;
    return null;
  }
  querySelectorAll(selector) {
    const found = [];
    for (const child of this.children) {
      if (child.nodeType !== 1) continue;
      if (child.matches(selector)) found.push(child);
      found.push(...child.querySelectorAll(selector));
    }
    return found;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  append(...nodes) {
    for (const node of nodes) {
      if (node.parentNode) node.remove();
      node.parentNode = this; this.children.push(node);
      this.ownerDocument.notify({type: 'childList', target: this, addedNodes: [node], removedNodes: []});
    }
  }
  replaceChildren(...nodes) {
    const removedNodes = [...this.children];
    for (const node of removedNodes) node.parentNode = null;
    this.children = [];
    this.ownerDocument.notify({type: 'childList', target: this, addedNodes: [], removedNodes});
    this.append(...nodes);
  }
  remove() {
    const parent = this.parentNode;
    if (!parent) return;
    parent.children = parent.children.filter(child => child !== this); this.parentNode = null;
    this.ownerDocument.notify({type: 'childList', target: parent, addedNodes: [], removedNodes: [this]});
  }
  set innerHTML(value) {
    this._innerHTML = String(value); this.replaceChildren();
    // Only elements/attributes are needed; no CSS layout or SVG painting is simulated.
    parseMarkup(this.ownerDocument, this, this._innerHTML);
  }
  get innerHTML() { return this._innerHTML || ''; }
  click() { if (!this.disabled) this.emit('click', {bubbles: true}); }
  focus() { this.ownerDocument.activeElement = this; }
  showModal() { this.open = true; }
  close() { if (this.open) { this.open = false; this.emit('close'); } }
  getBoundingClientRect() { this.geometryReads++; return {...this.rect}; }
  animate(frames, options) {
    const animation = {
      frames: plain(frames), options: plain(options), playState: 'running', cancelCalls: 0,
      cancel() { this.cancelCalls++; this.playState = 'idle'; },
      deliverCancel() { this.oncancel?.(); },
      finish() { this.playState = 'finished'; this.onfinish?.(); }
    };
    this.animations.push(animation);
    return animation;
  }
}
class Media extends Element {
  constructor(doc, tag) {
    super(doc, tag); this.paused = true; this.volume = 1; this.currentTime = 0;
    this.muted = false; this.ended = false; this.playCalls = 0; this.pauseCalls = 0;
    this.outcomes = []; this.requests = []; this.loadCalls = 0;
  }
  get loop() { return this.attributes.has('loop'); }
  set loop(value) { if (value) this.setAttribute('loop', ''); else this.removeAttribute('loop'); }
  play() {
    this.playCalls++;
    const outcome = this.outcomes.shift() || 'resolve';
    if (outcome === 'throw') { this.ownerDocument.logMedia(this, 'throw'); throw new Error('Legacy play failure'); }
    if (outcome === 'reject') {
      this.paused = true; this.ownerDocument.logMedia(this, 'reject');
      const error = new Error('Autoplay blocked'); error.name = 'NotAllowedError';
      return Promise.reject(error);
    }
    this.paused = false; this.ownerDocument.logMedia(this, 'play');
    if (outcome === 'undefined') return undefined;
    if (outcome === 'defer') {
      return new Promise((resolve, reject) => {
        this.requests.push({done: false, resolve, reject});
      });
    }
    return Promise.resolve();
  }
  pause() {
    this.pauseCalls++; this.paused = true;
    for (const request of this.requests) if (!request.done) {
      request.done = true; const error = new Error('Playback interrupted by pause'); error.name = 'AbortError'; request.reject(error);
    }
    this.ownerDocument.logMedia(this, 'pause');
  }
  settle() {
    for (const request of this.requests) if (!request.done) { request.done = true; request.resolve(); }
  }
  load() { this.loadCalls++; this.pause(); this.currentTime = 0; }
}
class Document extends Events {
  constructor() {
    super(); this.nodeType = 9; this.children = []; this.observers = []; this.hidden = false;
    this.readyState = 'complete'; this.mediaLog = []; this.activeElement = null;
    this.documentElement = new Element(this, 'html'); this.documentElement.parentNode = this;
    this.children.push(this.documentElement);
  }
  createElement(tag) { return ['audio', 'video'].includes(tag) ? new Media(this, tag) : new Element(this, tag); }
  createTextNode(value) {
    return {nodeType: 3, textContent: value, parentNode: null, remove: Element.prototype.remove};
  }
  getElementById(id) { return this.documentElement.querySelector('#' + id); }
  querySelector(selector) { return this.documentElement.querySelector(selector); }
  notify(record) { for (const observer of this.observers) observer.enqueue(record); }
  logMedia(media, action) {
    this.mediaLog.push({id: media.id, action,
      gameplay: this.getElementById('gameplay-music')?.paused,
      credits: this.getElementById('credits-music')?.paused});
  }
}
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
function parseMarkup(doc, parent, html) {
  const stack = [parent];
  for (const match of html.matchAll(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>/g)) {
    const token = match[0];
    if (token.startsWith('<!--')) continue;
    const tag = /^<\/?([\w-]+)/.exec(token)[1].toLowerCase();
    if (token.startsWith('</')) {
      const index = stack.findLastIndex(node => node.localName === tag);
      if (index > 0) stack.length = index;
      continue;
    }
    const element = doc.createElement(tag);
    const attrs = token.slice(token.indexOf(tag) + tag.length).replace(/\/?\s*>$/, '');
    for (const attr of attrs.matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+)))?/g)) {
      element.setAttribute(attr[1], attr[2] ?? attr[3] ?? attr[4] ?? '');
    }
    stack[stack.length - 1].append(element);
    if (!voidTags.has(tag) && !token.endsWith('/>')) stack.push(element);
  }
}
function fixture(options = {}) {
  const doc = new Document(); parseMarkup(doc, doc.documentElement, sources['index.html']);
  const win = new Events(); win.innerHeight = 900; win.innerWidth = 1200; win.scrollY = 0;
  win.scrollTo = () => {};
  win.getComputedStyle = element => ({display: element.style.display || (element.hidden ? 'none' : 'block'),
    visibility: element.style.visibility || 'visible', opacity: element.style.opacity ?? '1'});
  const motion = new Events(); motion.matches = Boolean(options.reducedMotion);
  motion.set = value => { motion.matches = value; motion.emit('change'); };
  win.matchMedia = () => motion;
  const intersections = [];
  class IO {
    constructor(callback, opts) {
      if (options.ioThrows) throw new Error('IO unsupported');
      this.callback = callback; this.options = opts; this.targets = []; intersections.push(this);
    }
    observe(target) { this.targets.push(target); }
    deliver(isIntersecting, width = 820, height = 460) {
      this.callback([{target: this.targets[0], isIntersecting, intersectionRect: {width, height}}]);
    }
  }
  class MO {
    constructor(callback) {
      if (options.moThrows) throw new Error('MO unsupported');
      this.callback = callback; this.watches = []; this.records = []; this.queued = false; doc.observers.push(this);
    }
    observe(target, config) { this.watches.push({target, config}); }
    disconnect() { this.watches = []; this.records = []; }
    enqueue(record) {
      if (!this.watches.some(({target, config}) => (target === record.target || (config.subtree && target.contains(record.target))) &&
        (record.type === 'childList' ? config.childList : config.attributes && (!config.attributeFilter || config.attributeFilter.includes(record.attributeName))))) return;
      this.records.push(record);
      if (!this.queued) {
        this.queued = true;
        Promise.resolve().then(() => {
          this.queued = false; const records = this.records.splice(0); if (records.length) this.callback(records);
        });
      }
    }
  }
  if (!options.noIO) win.IntersectionObserver = IO;
  if (!options.noMO) win.MutationObserver = MO;
  const data = new Map(Object.entries({'fg-text-speed': '0', ...options.storage}));
  const storage = {
    getItem(key) { if (options.storageThrows) throw new Error('Storage denied'); return data.get(key) ?? null; },
    setItem(key, value) { if (options.storageThrows) throw new Error('Storage denied'); data.set(key, String(value)); },
    removeItem(key) { data.delete(key); }
  };
  const frames = new Map(); let frameId = 0;
  // In a classic browser script, window properties are also global bindings.
  const context = vm.createContext(Object.assign(win, {document: doc, window: win, localStorage: storage,
    IntersectionObserver: win.IntersectionObserver, MutationObserver: win.MutationObserver,
    console, structuredClone, URL, Blob,
    requestAnimationFrame: callback => { const id = ++frameId; frames.set(id, callback); return id; },
    cancelAnimationFrame: id => frames.delete(id),
    setInterval: () => { throw new Error('Unexpected interval: instant-text test fixture'); },
    clearInterval() {}, setTimeout: () => { throw new Error('Unexpected timer in this fixture'); }, clearTimeout() {}}));
  const run = (name, exposed) => vm.runInContext(sources[name] + (exposed ? `\nglobalThis.${exposed} = ${exposed};` : ''), context, {filename: 'dist/' + name});
  return {doc, win, context, run, motion, intersections, frames, data,
    get: id => doc.getElementById(id),
    visibility(value) { doc.hidden = value; doc.emit('visibilitychange'); }};
}
function musicFixture(options = {}) {
  const f = fixture(options); f.run('music.js', 'ForestMusic');
  f.music = f.context.ForestMusic; f.game = f.get('gameplay-music'); f.credits = f.get('credits-music');
  // This helper uses the same shared-Sound contract as novel.js; full integration
  // tests below execute novel.js itself, so a helper cannot hide a wiring defect.
  let muted = options.storage?.['fg-muted'] === 'true';
  f.get('sound').onclick = () => {
    muted = !muted; f.music.setMuted(muted);
    f.get('sound').setAttribute('aria-pressed', String(!muted));
    try { f.context.localStorage.setItem('fg-muted', muted); } catch {}
  };
  f.start = mode => { f.get('opening-overlay').hidden = true; f.get('welcome-overlay').hidden = true; f.music.setMode(mode); };
  return f;
}
function noOverlap(f) {
  assert.ok(f.doc.mediaLog.every(event => event.gameplay !== false || event.credits !== false),
    'native gameplay and credits must never be simultaneously unpaused');
}
function svg(doc, paused = false) {
  const node = doc.createElement('svg'); node.timelinePaused = paused; node.pauseCount = 0; node.resumeCount = 0;
  node.animationsPaused = () => node.timelinePaused;
  node.pauseAnimations = () => { node.pauseCount++; node.timelinePaused = true; };
  node.unpauseAnimations = () => { node.resumeCount++; node.timelinePaused = false; };
  return node;
}
function forestFixture(options = {}) {
  const f = fixture(options); f.art = f.get('forest-art'); f.stage = f.art.closest('.visual-stage');
  f.svg = svg(f.doc, options.externallyPaused); f.art.append(f.svg);
  // covered=true means the opening should be visible, not hidden.
  f.get('opening-overlay').hidden = !options.covered;
  if (options.offscreen) f.stage.rect = {top: 1000, bottom: 1460, left: 0, right: 820, width: 820, height: 460};
  if (options.hidden) f.doc.hidden = true;
  f.run('forest-performance.js');
  return f;
}
function paused(f, expected) {
  assert.equal(f.stage.classList.contains('forest-paused'), expected);
  if (!f.svg.external) assert.equal(f.svg.timelinePaused, expected);
}
function lifecycleFixture() {
  const f = fixture();
  f.run('story.js'); f.run('model.js'); f.run('story-edits.js');
  vm.runInContext(`
    const ForestDialogue = {paginate: text => [text]};
    const GuardianGames = {active: false, cancel() {}, supports() { return false; }};
    const GuardianArcade = {playSound() {}};
  `, f.context);
  // Credits content may be edited concurrently by the parent. Load a fresh read
  // here, without writing it, and leave detailed blooper/content testing to them.
  vm.runInContext(fs.readFileSync(path.join(root, 'dist/credits-content.js'), 'utf8'), f.context, {filename: 'dist/credits-content.js'});
  f.run('scene-transitions.js', 'ForestTransitions'); f.run('music.js', 'ForestMusic');
  f.run('credits.js', 'ForestCredits'); f.run('novel.js'); f.run('opening.js');
  f.music = f.context.ForestMusic; f.game = f.get('gameplay-music'); f.credits = f.get('credits-music');
  return f;
}

// Markup/source contracts: no source rewriting or hand-copied controller logic.
test('source: distinct native looping audio, preload none, no audio autoplay', () => {
  const f = fixture(); const game = f.get('gameplay-music'); const credits = f.get('credits-music');
  assert.equal(game.localName, 'audio'); assert.equal(credits.localName, 'audio');
  assert.notEqual(game.getAttribute('src'), credits.getAttribute('src'));
  for (const media of [game, credits]) {
    assert.ok(media.loop); assert.equal(media.getAttribute('preload'), 'none');
    assert.equal(media.getAttribute('autoplay'), null);
  }
  assert.ok(!f.get('opening-overlay').hidden); assert.ok(f.get('welcome-overlay').hidden);
  assert.ok(f.get('scene-fader').closest('.visual-stage'));
});
test('source: scripts are ordered after markup and forest patch follows forest art', () => {
  const html = sources['index.html'];
  const at = name => html.indexOf(`<script src="${name}`);
  assert.ok(at('music.js') > html.indexOf('<audio id="credits-music"'));
  assert.ok(at('scene-transitions.js') < at('credits.js'));
  assert.ok(at('music.js') < at('credits.js')); assert.ok(at('music.js') < at('novel.js'));
  assert.ok(at('forest-performance.js') > at('forest-art.js'));
});
test('source: no forest polling, no screenshot/filter/geometry work in transitions', () => {
  assert.doesNotMatch(sources['forest-performance.js'], /\b(?:requestAnimationFrame|setInterval|setTimeout)\s*\(/);
  assert.doesNotMatch(sources['scene-transitions.js'], /\b(?:getBoundingClientRect|requestAnimationFrame|setInterval|setTimeout|drawImage|toDataURL)\s*\(/);
  assert.doesNotMatch(sources['music.js'], /\b(?:AudioContext|createOscillator|requestAnimationFrame|setInterval)\b/);
});
test('source: pause CSS is forest/portrait scoped, not a minigame-wide selector', () => {
  const css = sources['performance.css'];
  const pauseBlock = /(\.visual-stage\.forest-paused[^{}]+)\{\s*animation-play-state:\s*paused\s*!important;\s*\}/.exec(css);
  assert.ok(pauseBlock, 'locate the stage-scoped suspension rule, not a separate hidden-effect rule');
  const selectors = pauseBlock[1].split(',').map(value => value.trim()).filter(Boolean);
  assert.ok(selectors.length >= 6);
  for (const selector of selectors) assert.match(selector, /^\.visual-stage\.forest-paused (?:\.forest-art|> \.character)/);
  assert.doesNotMatch(css, /contain\s*:[^;]*(?:paint|size)/);
  assert.match(css, /#scene-fader\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(sources['forest-art.js'], /<svg viewBox="0 0 820 460"/);
  assert.match(sources['novel.js'], /\$\('forest-art'\)\.className=classes\.join/);
});

test('music: native loops and quiet volume initialized without playing', () => {
  const f = musicFixture(); assert.equal(f.music.mode, 'none');
  for (const media of [f.game, f.credits]) { assert.ok(media.loop); assert.equal(media.volume, .19); assert.equal(media.playCalls, 0); }
});
test('music: opening gates even a requested gameplay/credits mode', async () => {
  const f = musicFixture();
  for (const mode of ['gameplay', 'credits']) { f.music.setMode(mode); f.get('music-toggle').click(); f.get('music-toggle').click(); }
  f.visibility(true); f.visibility(false); await drain();
  assert.equal(f.game.playCalls + f.credits.playCalls, 0);
});
test('music: gameplay and credits are mutually exclusive through every mode switch', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain();
  f.game.currentTime = 37; assert.equal(f.game.paused, false); assert.equal(f.credits.paused, true);
  f.start('credits'); await drain(); assert.equal(f.game.paused, true); assert.equal(f.credits.paused, false);
  f.start('gameplay'); await drain(); assert.equal(f.game.currentTime, 37); noOverlap(f);
});
test('music: both toggles share enabled preference and labels', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain();
  f.get('credits-music-toggle').click(); await drain(); assert.ok(f.game.paused);
  for (const id of ['music-toggle', 'credits-music-toggle']) {
    assert.equal(f.get(id).textContent, 'Music off'); assert.equal(f.get(id).getAttribute('aria-pressed'), 'false');
  }
  assert.equal(f.data.get('fg-music-enabled'), 'false');
  f.get('music-toggle').click(); await drain(); assert.equal(f.game.paused, false);
  assert.equal(f.get('credits-music-toggle').textContent, 'Music on');
});
test('music: shared Sound mute gates both tracks without changing music preference', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain(); f.get('sound').click();
  f.start('credits'); await drain(); assert.ok(f.game.paused && f.credits.paused);
  assert.equal(f.credits.playCalls, 0); assert.equal(f.get('music-toggle').textContent, 'Music off');
  f.get('sound').click(); await drain(); assert.equal(f.credits.paused, false); noOverlap(f);
});
test('music: music click while Sound-muted explicitly unmutes through shared Sound', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain(); f.get('sound').click();
  f.get('credits-music-toggle').click(); await drain();
  assert.equal(f.get('sound').getAttribute('aria-pressed'), 'true');
  assert.equal(f.data.get('fg-muted'), 'false'); assert.equal(f.game.paused, false);
});
test('music: disabling music stays disabled across Sound mute/unmute', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain(); f.get('music-toggle').click();
  f.get('sound').click(); f.get('sound').click(); await drain(); assert.ok(f.game.paused && f.credits.paused);
  assert.equal(f.get('music-toggle').textContent, 'Music off');
});
test('music: persisted preferences and unavailable storage are safe', async () => {
  for (const storage of [{'fg-music-enabled': 'false'}, {'fg-muted': 'true'}]) {
    const f = musicFixture({storage}); f.start('gameplay'); await drain(); assert.equal(f.game.playCalls, 0);
  }
  const f = musicFixture({storageThrows: true}); f.start('credits'); await drain();
  assert.equal(f.credits.paused, false); f.get('music-toggle').click(); assert.ok(f.credits.paused);
});
test('music: hidden page pauses and visible page resumes only the selected track', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain(); f.game.currentTime = 19;
  f.visibility(true); assert.ok(f.game.paused && f.credits.paused);
  f.music.setMode('credits'); assert.equal(f.credits.playCalls, 0);
  f.visibility(false); await drain(); assert.equal(f.credits.paused, false); assert.ok(f.game.paused);
  assert.equal(f.game.currentTime, 19); noOverlap(f);
});
test('music: hidden/visible never overrides disabled or muted preference', async () => {
  for (const preference of ['disabled', 'muted']) {
    const f = musicFixture(); f.start('gameplay'); await drain();
    if (preference === 'disabled') f.get('music-toggle').click(); else f.get('sound').click();
    const calls = f.game.playCalls; f.visibility(true); f.visibility(false); await drain();
    assert.equal(f.game.playCalls, calls); assert.ok(f.game.paused);
  }
});
test('music: autoplay rejection exposes explicit retry without promise-loop retries', async () => {
  const f = musicFixture(); f.game.outcomes.push('reject'); f.start('gameplay'); await drain();
  assert.ok(f.game.paused); assert.equal(f.game.playCalls, 1);
  for (const id of ['music-toggle', 'credits-music-toggle']) assert.equal(f.get(id).textContent, 'Play music');
  await drain(); assert.equal(f.game.playCalls, 1);
  f.get('credits-music-toggle').click(); await drain(); assert.equal(f.game.playCalls, 2);
  assert.equal(f.game.paused, false); assert.equal(f.get('music-toggle').textContent, 'Music on');
  assert.equal(f.data.get('fg-music-enabled'), 'true');
});
test('REQUIREMENT music: blocked autoplay awaits an explicit retry, not page visibility', async () => {
  const f = musicFixture(); f.game.outcomes.push('reject'); f.start('gameplay'); await drain();
  const before = f.game.playCalls; assert.equal(f.get('music-toggle').textContent, 'Play music');
  f.visibility(true); f.visibility(false); await drain();
  assert.equal(f.game.playCalls, before,
    `Blocked track retried automatically on visibilitychange: play calls ${before} -> ${f.game.playCalls}; label ${f.get('music-toggle').textContent}`);
});
test('music: synchronous legacy play failures are retryable and undefined play return is supported', async () => {
  const f = musicFixture(); f.game.outcomes.push('throw', 'undefined'); f.start('gameplay');
  assert.equal(f.get('music-toggle').textContent, 'Play music'); f.get('music-toggle').click(); await drain();
  assert.equal(f.game.paused, false); assert.equal(f.get('music-toggle').textContent, 'Music on');
});
test('music: repeated mode sync does not duplicate a native pending play request', async () => {
  const f = musicFixture(); f.game.outcomes.push('defer'); f.start('gameplay');
  assert.equal(f.game.paused, false, 'native paused becomes false before play promise resolves');
  f.music.setMode('gameplay'); f.music.setMuted(false); assert.equal(f.game.playCalls, 1);
  f.game.settle(); await drain(); assert.equal(f.get('music-toggle').textContent, 'Music on');
});
test('music: pause aborts pending native play; late completion cannot resurrect stale mode', async () => {
  const f = musicFixture(); f.game.outcomes.push('defer'); f.start('gameplay');
  f.music.setMode('credits'); f.game.settle(); await drain();
  assert.ok(f.game.paused); assert.equal(f.credits.paused, false);
  assert.equal(f.get('music-toggle').textContent, 'Music on'); noOverlap(f);
});
test('REQUIREMENT music: stale AbortError cannot mark a newer same-track request autoplay-blocked', async () => {
  const f = musicFixture(); f.game.outcomes.push('defer', 'defer');
  f.start('gameplay'); f.music.setMode('credits'); f.music.setMode('gameplay'); await drain();
  assert.equal(f.game.playCalls, 2); assert.equal(f.game.paused, false);
  assert.equal(f.game.requests[0].done, true, 'old native play request was aborted by pause');
  assert.equal(f.game.requests[1].done, false, 'new native request is still pending, not rejected');
  const label = f.get('music-toggle').textContent;
  f.game.settle(); await drain(); noOverlap(f);
  assert.equal(label, 'Music on',
    `Old interrupted play promise mislabeled a still-pending newer play request: ${label}`);
});
test('music: none/invalid mode, hidden reset, and optional selected-track restart', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain(); f.game.currentTime = 55;
  f.music.setMode('none'); assert.ok(f.game.paused && f.credits.paused); assert.equal(f.game.currentTime, 55);
  f.music.setMode('bogus'); assert.equal(f.music.mode, 'none');
  f.visibility(true); f.music.setMode('credits', true); assert.equal(f.credits.currentTime, 0);
  f.music.setMode('none'); f.visibility(false); await drain(); assert.ok(f.game.paused && f.credits.paused);
  f.music.setMode('gameplay', true); await drain(); assert.equal(f.game.currentTime, 0); noOverlap(f);
});
test('music: selected media error exposes retry; inactive media error does not', async () => {
  const f = musicFixture(); f.start('gameplay'); await drain();
  f.credits.emit('error'); assert.equal(f.get('music-toggle').textContent, 'Music on');
  f.game.pause(); f.game.emit('error'); assert.equal(f.get('music-toggle').textContent, 'Play music');
  f.get('music-toggle').click(); await drain(); assert.equal(f.game.paused, false);
});

// These run the actual user flow, not a direct forced mode during name entry.
test('integration: opening film and name entry never start either music track', async () => {
  const f = lifecycleFixture(); f.get('begin').click(); assert.equal(f.music.mode, 'none');
  f.get('opening-play').click(); await drain(); assert.equal(f.get('opening-video').paused, false);
  f.get('music-toggle').click(); f.get('music-toggle').click(); f.get('sound').click(); f.get('sound').click();
  f.visibility(true); f.visibility(false); await drain(); assert.equal(f.game.playCalls + f.credits.playCalls, 0);
  f.get('opening-skip').click(); await drain();
  assert.ok(f.get('opening-overlay').hidden); assert.ok(!f.get('welcome-overlay').hidden);
  assert.ok(f.get('opening-video').paused); assert.equal(f.get('opening-video').getAttribute('src'), null);
  f.get('music-toggle').click(); f.get('music-toggle').click(); f.visibility(true); f.visibility(false); await drain();
  assert.equal(f.music.mode, 'none'); assert.equal(f.game.playCalls + f.credits.playCalls, 0);
  f.get('player-name').value = 'Test Guardian'; f.get('begin').click(); await drain();
  assert.equal(f.music.mode, 'gameplay'); assert.equal(f.game.paused, false); assert.equal(f.credits.playCalls, 0);
});
test('integration: actual Sound handler, credits switch/close, restart-to-name-entry', async () => {
  const f = lifecycleFixture(); f.get('opening-skip').click(); f.get('begin').click(); await drain();
  f.get('sound').click(); assert.ok(f.game.paused); f.get('music-toggle').click(); await drain();
  assert.equal(f.get('sound').getAttribute('aria-pressed'), 'true'); assert.equal(f.game.paused, false);
  f.get('ending').hidden = false; f.get('ending-title').textContent = 'Test ending';
  f.get('watch-credits').click(); await drain(); assert.equal(f.music.mode, 'credits');
  assert.ok(f.game.paused); assert.equal(f.credits.paused, false); assert.equal(f.credits.currentTime, 0);
  f.get('credits-close').click(); await drain(); assert.equal(f.music.mode, 'none'); assert.ok(f.game.paused && f.credits.paused);
  f.get('restart').click(); f.get('confirm-restart').click(); await drain();
  assert.equal(f.music.mode, 'none'); assert.ok(!f.get('welcome-overlay').hidden);
  f.visibility(true); f.visibility(false); f.get('music-toggle').click(); f.get('music-toggle').click(); await drain();
  assert.ok(f.game.paused && f.credits.paused); noOverlap(f);
});
test('integration: reset during open credits clears mode and cannot resume music in name entry', async () => {
  const f = lifecycleFixture(); f.get('opening-skip').click(); f.get('begin').click(); await drain();
  f.get('ending').hidden = false; f.get('watch-credits').click(); await drain();
  assert.ok(f.get('end-credits').open); assert.equal(f.music.mode, 'credits');
  // Directly execute the real reset routine: the restart control is outside the
  // modal and is intentionally not assumed to be click-accessible in a browser.
  vm.runInContext('restart()', f.context); await drain();
  assert.ok(!f.get('end-credits').open); assert.equal(f.music.mode, 'none');
  assert.ok(!f.get('welcome-overlay').hidden); assert.ok(f.game.paused && f.credits.paused);
  assert.equal(f.frames.size, 0); f.visibility(true); f.visibility(false); await drain();
  assert.ok(f.game.paused && f.credits.paused); noOverlap(f);
});

function transitionFixture(options = {}) {
  const f = fixture(options); f.run('scene-transitions.js', 'ForestTransitions');
  f.transitions = f.context.ForestTransitions; f.fader = f.get('scene-fader'); return f;
}
test('transitions: gentle durations, opacity-only frames and no interaction blocker', () => {
  const f = transitionFixture(); f.transitions.reveal(); f.transitions.revealTarget(f.get('ending'));
  const animations = [f.fader.animations[0], f.get('ending').animations[0]];
  assert.deepEqual(animations.map(a => a.options.duration), [280, 220]);
  for (const animation of animations) {
    assert.equal(animation.options.easing, 'ease-out');
    assert.ok(animation.frames.every(frame => Object.keys(frame).join(',') === 'opacity'));
    assert.equal(animation.options.fill, undefined, 'do not retain an opaque final frame');
  }
});
test('transitions: repeat cancels stale animation and late stale callbacks preserve new one', () => {
  const f = transitionFixture(); f.transitions.reveal(); const first = f.fader.animations[0];
  f.transitions.reveal(); const second = f.fader.animations[1]; assert.equal(first.cancelCalls, 1);
  first.deliverCancel(); first.onfinish?.(); f.transitions.reveal();
  assert.equal(second.cancelCalls, 1, 'late old cleanup must not delete replacement from active map');
  const third = f.fader.animations[2]; f.transitions.cancel(); assert.equal(third.cancelCalls, 1);
});
test('transitions: separate targets coexist; finished target is no longer cancelled', () => {
  const f = transitionFixture(); const ending = f.get('ending');
  f.transitions.reveal(); f.transitions.revealTarget(ending); f.fader.animations[0].finish(); f.transitions.cancel();
  assert.equal(f.fader.animations[0].cancelCalls, 0); assert.equal(ending.animations[0].cancelCalls, 1);
  f.transitions.cancel(); assert.equal(ending.animations[0].cancelCalls, 1);
});
test('transitions: reduced motion skips creation and changing preference cancels active fades', () => {
  const f = transitionFixture({reducedMotion: true}); f.transitions.reveal(); assert.equal(f.fader.animations.length, 0);
  f.motion.set(false); f.transitions.reveal(); f.transitions.revealTarget(f.get('ending'));
  f.motion.set(true); assert.equal(f.fader.animations[0].cancelCalls, 1);
  assert.equal(f.get('ending').animations[0].cancelCalls, 1);
  f.transitions.reveal(); assert.equal(f.fader.animations.length, 1);
});
test('transitions: document hiding cancels every existing animation without auto replay', () => {
  const f = transitionFixture(); f.transitions.reveal(); f.transitions.revealTarget(f.get('ending'));
  f.visibility(true); assert.equal(f.fader.animations[0].cancelCalls, 1);
  assert.equal(f.get('ending').animations[0].cancelCalls, 1);
  f.visibility(false); assert.equal(f.fader.animations.length, 1);
});
test('REQUIREMENT transitions: reveal requests while already hidden create no animation', () => {
  const f = transitionFixture(); f.visibility(true);
  f.transitions.reveal(); f.transitions.revealTarget(f.get('ending'));
  assert.equal(f.fader.animations.length + f.get('ending').animations.length, 0,
    'Hidden-page guard cancels on visibilitychange but currently allows new hidden-page fades');
});
test('transitions: null or unsupported WAAPI targets safely skip animation', () => {
  const f = transitionFixture(); const target = f.get('ending'); target.animate = undefined;
  f.transitions.revealTarget(null); f.transitions.revealTarget(target); f.transitions.cancel();
  assert.equal(target.animations.length, 0);
});

test('forest: visible initial stage runs; opening-covered stage pauses immediately', () => {
  const visible = forestFixture(); paused(visible, false);
  const covered = forestFixture({covered: true}); paused(covered, true);
  assert.equal(covered.svg.pauseCount, 1); assert.equal(covered.stage.dataset.forestPerformance, 'ready');
});
test('forest: each current covering overlay and credits dialog pauses through observed attributes', async () => {
  const f = forestFixture();
  for (const id of ['opening-overlay', 'welcome-overlay', 'guardian-game', 'ending']) {
    f.get(id).hidden = false; await drain(); paused(f, true);
    f.get(id).hidden = true; await drain(); paused(f, false);
  }
  f.get('end-credits').showModal(); await drain(); paused(f, true);
  f.get('end-credits').close(); await drain(); paused(f, false);
});
test('forest: opening-to-name-entry handoff stays paused without duplicate SMIL suspension', async () => {
  const f = forestFixture({covered: true}); f.get('opening-overlay').hidden = true; f.get('welcome-overlay').hidden = false;
  await drain(); paused(f, true); assert.equal(f.svg.pauseCount, 1); assert.equal(f.svg.resumeCount, 0);
  f.get('welcome-overlay').hidden = true; await drain(); paused(f, false); assert.equal(f.svg.resumeCount, 1);
});
test('forest: offscreen IO pauses, zero intersection pauses, onscreen resumes without polling geometry', () => {
  const f = forestFixture(); const io = f.intersections[0];
  assert.deepEqual(io.targets, [f.stage]); assert.deepEqual(plain(io.options), {threshold: 0});
  const geometryReads = f.stage.geometryReads;
  io.deliver(false); paused(f, true); assert.ok(f.stage.classList.contains('forest-offscreen'));
  io.deliver(true, 0, 20); paused(f, true); io.deliver(true); paused(f, false);
  assert.equal(f.stage.geometryReads, geometryReads, 'IO must not cause repeated geometry reads');
});
test('forest: initial geometry catches offscreen before first observer callback', () => {
  const f = forestFixture({offscreen: true}); paused(f, true); assert.ok(f.stage.classList.contains('forest-offscreen'));
  f.intersections[0].deliver(true); paused(f, false);
});
test('forest: hidden/offscreen/covered reasons compose; clearing one cannot resume another', async () => {
  const f = forestFixture(); f.visibility(true); paused(f, true); f.intersections[0].deliver(false);
  f.get('guardian-game').hidden = false; await drain(); f.visibility(false); paused(f, true);
  f.intersections[0].deliver(true); paused(f, true);
  f.get('guardian-game').hidden = true; await drain(); paused(f, false);
  assert.equal(f.svg.pauseCount, 1); assert.equal(f.svg.resumeCount, 1);
});
test('forest: already-hidden load pauses and pageshow respects current coverage', () => {
  const f = forestFixture({hidden: true}); paused(f, true); f.win.emit('pageshow'); paused(f, true);
  f.visibility(false); paused(f, false);
});
test('forest: static display/visibility and hidden ancestors honored, opacity deliberately ignored', async () => {
  for (const style of [{display: 'none'}, {visibility: 'hidden'}, {visibility: 'collapse'}]) {
    const f = forestFixture(); Object.assign(f.get('welcome-overlay').style, style);
    f.get('welcome-overlay').hidden = false; await drain(); paused(f, false);
  }
  const f = forestFixture(); f.get('welcome-overlay').style.opacity = '0'; f.get('welcome-overlay').hidden = false;
  await drain(); paused(f, true);
  const hidden = forestFixture(); hidden.stage.hidden = true; hidden.get('welcome-overlay').hidden = false;
  await drain(); paused(hidden, false);
  // Ancestor/style transitions are not observed in production; this assertion
  // exercises initial visibility logic, not an unsupported observer guarantee.
});
test('forest: disconnected overlays do not pause, and mutation subscriptions remain narrow', async () => {
  const f = forestFixture(); const welcome = f.get('welcome-overlay'); welcome.remove(); welcome.hidden = false;
  await drain(); paused(f, false);
  const watches = f.doc.observers[0].watches;
  for (const {target, config} of watches) {
    if (target === f.art) assert.deepEqual(plain(config), {childList: true, subtree: true});
    else assert.deepEqual(plain(config), {attributes: true, attributeFilter: ['hidden', 'open']});
    assert.notEqual(target, f.get('guardian-game-board'));
  }
});
test('forest: pause class survives story replacement of forest-art.className', async () => {
  const f = forestFixture({covered: true}); f.art.className = 'forest-art burn-damage novel-soot';
  await drain(); paused(f, true); assert.equal(f.art.className, 'forest-art burn-damage novel-soot');
  assert.ok(f.stage.classList.contains('forest-paused')); assert.equal(f.svg.pauseCount, 1);
});
test('forest: SVG replacement while covered is immediately suspended and later resumed', async () => {
  const f = forestFixture({covered: true}); const replacement = svg(f.doc); const wrapper = f.doc.createElement('div');
  wrapper.append(replacement); f.art.replaceChildren(wrapper); await drain();
  assert.equal(replacement.timelinePaused, true); assert.equal(replacement.pauseCount, 1);
  f.get('opening-overlay').hidden = true; await drain(); assert.equal(replacement.timelinePaused, false);
  assert.equal(replacement.resumeCount, 1);
});
test('forest: unrelated text/div mutations do not repeatedly pause SVG timelines', async () => {
  const f = forestFixture({covered: true}); f.art.append(f.doc.createElement('div'), f.doc.createTextNode('text'));
  await drain(); assert.equal(f.svg.pauseCount, 1); assert.equal(f.svg.resumeCount, 0);
});
test('forest: externally paused SVG timeline is never unpaused by this controller', async () => {
  const f = forestFixture({covered: true, externallyPaused: true}); f.svg.external = true;
  assert.equal(f.svg.pauseCount, 0); f.get('opening-overlay').hidden = true; await drain();
  assert.equal(f.stage.classList.contains('forest-paused'), false);
  assert.equal(f.svg.timelinePaused, true); assert.equal(f.svg.resumeCount, 0);
});
test('forest: missing/throwing SMIL methods retain scoped CSS suspension', async () => {
  for (const broken of ['missing', 'throws']) {
    const f = fixture(); const art = f.get('forest-art'); const stage = art.closest('.visual-stage'); const node = svg(f.doc);
    if (broken === 'missing') node.pauseAnimations = undefined;
    else node.pauseAnimations = () => { throw new Error('Unsupported SMIL engine'); };
    art.append(node); f.run('forest-performance.js'); assert.ok(stage.classList.contains('forest-paused'));
    f.get('opening-overlay').hidden = true; await drain(); assert.ok(!stage.classList.contains('forest-paused'));
  }
});
test('forest: IO/MO missing or constructor failure falls back to events, not timers', async () => {
  for (const options of [{noIO: true, noMO: true}, {ioThrows: true, moThrows: true}]) {
    const f = forestFixture(options); f.get('welcome-overlay').onclick = () => { f.get('welcome-overlay').hidden = false; };
    f.get('welcome-overlay').click(); await drain(); paused(f, true);
    f.get('welcome-overlay').hidden = true; f.doc.emit('keyup'); await drain(); paused(f, false);
    f.stage.rect = {top: -500, bottom: -40, left: 0, right: 820, width: 820, height: 460};
    f.doc.emit('scroll'); paused(f, true);
    f.stage.rect = {top: 100, bottom: 560, left: 0, right: 820, width: 820, height: 460};
    f.win.emit('resize'); paused(f, false);
    f.get('end-credits').showModal(); f.get('end-credits').emit('toggle'); await drain(); paused(f, true);
    f.get('end-credits').close(); await drain(); paused(f, false);
    const scroll = f.doc.listeners.get('scroll')[0]; assert.ok(scroll.options.capture && scroll.options.passive);
    // Without MO, arbitrary programmatic hidden changes intentionally wait for
    // the next interaction/visibility/pageshow event. This is a documented fallback,
    // not a defect attributed to missing browser facilities.
  }
});
test('forest: initializing twice adds no observers/listeners; absent artwork is safe', () => {
  const f = forestFixture(); const count = f.doc.observers.length; const ioCount = f.intersections.length;
  const visibilityCount = f.doc.listeners.get('visibilitychange').length; f.run('forest-performance.js');
  assert.equal(f.doc.observers.length, count); assert.equal(f.intersections.length, ioCount);
  assert.equal(f.doc.listeners.get('visibilitychange').length, visibilityCount);
  const absent = fixture(); absent.get('forest-art').remove(); absent.run('forest-performance.js'); assert.equal(absent.doc.observers.length, 0);
});
test('forest: head-loaded controller waits for DOMContentLoaded', () => {
  const f = fixture(); const art = f.get('forest-art'); const stage = art.closest('.visual-stage');
  art.remove(); f.doc.readyState = 'loading'; f.run('forest-performance.js'); assert.equal(f.doc.observers.length, 0);
  art.append(svg(f.doc)); stage.append(art); f.doc.emit('DOMContentLoaded');
  assert.equal(stage.dataset.forestPerformance, 'ready'); assert.ok(stage.classList.contains('forest-paused'));
  f.doc.emit('DOMContentLoaded'); assert.equal(f.doc.observers.length, 1);
});

(async () => {
  console.log('Forest Guardians offline controller verification');
  console.log('Mocks: native media paused/promise semantics; async filtered MO; late WAAPI callbacks.');
  console.log('Limits: no browser/FPS/audio listening/network/assets or game simulation verification.');
  for (const {name, fn} of tests) {
    try { await fn(); results.push({name, ok: true}); console.log('PASS ' + name); }
    catch (error) {
      results.push({name, ok: false, message: error.message}); console.log('FAIL ' + name + '\n  ' + error.message.replaceAll('\n', '\n  '));
    }
  }
  // Stable controllers only: parent is allowed to edit credits/novel concurrently.
  for (const name of stableNames) {
    const current = fs.readFileSync(path.join(root, 'dist', name), 'utf8');
    console.log(`SOURCE ${name} sha256=${hash(sources[name])} unchanged=${current === sources[name]}`);
    if (current !== sources[name]) { results.push({name: 'stable source changed during run: ' + name, ok: false}); }
  }
  const passed = results.filter(result => result.ok).length; const failed = results.length - passed;
  console.log(`\nRESULT ${passed}/${results.length} passed; ${failed} failed.`);
  if (failed) {
    console.log('Confirmed requirement failures (production controllers are intentionally not modified):');
    for (const result of results.filter(result => !result.ok)) console.log('- ' + result.name);
  }
  process.exitCode = failed ? 1 : 0;
})().catch(error => { console.error(error); process.exitCode = 1; });
