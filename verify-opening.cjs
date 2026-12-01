// Run: node verify-opening.cjs. A minimal DOM/media stub; no browser needed.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(__dirname + '/dist/opening.js', 'utf8');
function setup(playResult = () => Promise.resolve()) {
  const map = {};
  for (const id of ['opening-overlay', 'opening-video', 'opening-play', 'opening-skip', 'opening-status', 'welcome-overlay', 'sound', 'player-name']) {
    map[id] = {
      hidden: false, disabled: false, textContent: '', events: {}, attributes: {},
      addEventListener(name, fn) { this.events[name] = fn; },
      getAttribute(name) { return this.attributes[name]; },
      removeAttribute(name) { delete this.attributes[name]; },
      focus(opts) { this.focused = opts; this.focusCount = (this.focusCount || 0) + 1; },
    };
  }
  const video = map['opening-video'];
  video.attributes.src = '/manus-storage/public/test.mp4';
  video.paused = true; video.ended = false; video.currentTime = 0;
  video.play = () => { video.paused = false; return playResult(); };
  video.pause = () => { video.paused = true; };
  video.load = () => { video.loads = (video.loads || 0) + 1; };
  map.sound.attributes['aria-pressed'] = 'true';
  const document = { hidden: false, events: {}, getElementById(id) { return map[id]; }, addEventListener(name, fn) { this.events[name] = fn; } };
  vm.runInNewContext(source, { document });
  return { map, video, document };
}
(async () => {
  let s = setup();
  assert(s.map['welcome-overlay'].hidden, 'Name screen waits for the opening');
  assert(!s.video.muted, 'Audio follows the current Sound preference');
  await s.map['opening-play'].events.click();
  s.video.events.playing();
  assert(s.map['opening-play'].hidden);
  s.video.currentTime = 4; s.video.events.pause();
  assert.equal(s.map['opening-play'].textContent, 'Resume opening film');
  s.video.events.ended();
  assert(s.map['opening-overlay'].hidden);
  assert(!s.map['welcome-overlay'].hidden);
  assert(s.video.paused);
  assert(!s.video.attributes.src, 'Finished media is released');
  assert(s.map['player-name'].focused.preventScroll);
  s.map['opening-skip'].events.click();
  assert.equal(s.map['player-name'].focusCount, 1, 'Completion is idempotent');

  s = setup();
  s.map['opening-skip'].events.click();
  assert(s.video.paused && s.map['opening-overlay'].hidden);
  assert(!s.map['welcome-overlay'].hidden, 'Skip works before any playback');

  s = setup(() => Promise.reject(new Error('Playback blocked')));
  await s.map['opening-play'].events.click();
  assert(!s.map['opening-play'].disabled);
  assert(s.map['opening-status'].textContent.includes('skip'));
  s.video.events.error();
  assert(s.map['opening-status'].textContent.includes('could not load'));
  s.map['opening-skip'].events.click();
  assert(!s.map['welcome-overlay'].hidden, 'Failure never blocks access to the game');

  let resolve;
  s = setup(() => new Promise(r => { resolve = r; }));
  const pending = s.map['opening-play'].events.click();
  s.map['opening-skip'].events.click(); resolve(); await pending;
  s.video.events.playing();
  assert(s.video.paused, 'Late playback after Skip is immediately stopped');

  s = setup();
  s.map.sound.attributes['aria-pressed'] = 'false'; s.map.sound.events.click();
  assert(s.video.muted);
  s.document.hidden = true; s.video.paused = false; s.document.events.visibilitychange();
  assert(s.video.paused, 'Hidden-page audio is paused');

  const html = fs.readFileSync(__dirname + '/dist/index.html', 'utf8');
  assert(html.includes('controls playsinline preload="metadata"'));
  assert(html.includes('class="welcome-overlay" hidden'));
  assert(html.indexOf('id="opening-overlay"') < html.indexOf('id="welcome-overlay"'));
  assert(html.includes('/manus-storage/public/forest-guardians-opening_567c87e9.mp4'));
  console.log('Passed: pre-game gate, Play/Resume, ended/Skip completion, playback failure fallback, skip race, sound preference, hidden-page pause, and HTML wiring.');
})().catch(error => { console.error(error); process.exitCode = 1; });
