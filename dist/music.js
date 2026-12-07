// Native streaming audio; both tracks are gated off during the opening film.
const ForestMusic = (() => {
  const get = id => document.getElementById(id);
  const players = {gameplay: get('gameplay-music'), credits: get('credits-music')};
  const controls = [get('music-toggle'), get('credits-music-toggle')];
  let mode = 'none', enabled = true, muted = false, blocked = false, pending = null;
  try { enabled = localStorage.getItem('fg-music-enabled') !== 'false'; muted = localStorage.getItem('fg-muted') === 'true'; } catch {}
  for (const audio of Object.values(players)) { audio.loop = true; audio.volume = .19; }

  function allowed() { return enabled && !muted && !document.hidden && get('opening-overlay').hidden && mode !== 'none'; }
  function labels() {
    for (const button of controls) {
      button.textContent = blocked && allowed() ? 'Play music' : enabled && !muted ? 'Music on' : 'Music off';
      button.setAttribute('aria-pressed', String(enabled && !muted));
    }
  }
  function sync() {
    const selected = allowed() ? players[mode] : null;
    for (const audio of Object.values(players)) if (audio !== selected) audio.pause();
    if (!selected) { pending = null; labels(); return; }
    if (blocked || !selected.paused || pending?.audio === selected) { labels(); return; }
    const request = {audio: selected};
    pending = request;
    try {
      const result = selected.play();
      Promise.resolve(result).then(() => {
        if (pending !== request) {
          if (!allowed() || players[mode] !== selected) selected.pause();
          return;
        }
        pending = null;
        if (!allowed() || players[mode] !== selected) selected.pause();
        else blocked = false;
        labels();
      }).catch(() => {
        if (pending !== request) return;
        pending = null;
        if (allowed() && players[mode] === selected) blocked = true;
        labels();
      });
    } catch { pending = null; blocked = true; labels(); }
  }
  function setMode(value, restart = false) {
    const next = Object.hasOwn(players, value) ? value : 'none';
    if (next !== mode) { pending = null; blocked = false; }
    mode = next;
    if (restart && players[mode]) { blocked = false; try { players[mode].currentTime = 0; } catch {} }
    sync();
  }
  function setMuted(value) { if (muted && !value) blocked = false; muted = value; sync(); }
  function toggle() {
    if (muted) { enabled = true; blocked = false; get('sound').click(); }
    else if (blocked) blocked = false;
    else enabled = !enabled;
    try { localStorage.setItem('fg-music-enabled', String(enabled)); } catch {}
    sync();
  }
  for (const button of controls) button.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', sync);
  for (const audio of Object.values(players)) audio.addEventListener('error', () => {
    if (players[mode] === audio) { blocked = true; labels(); }
  });
  labels();
  return {setMode, setMuted, get mode() { return mode; }};
})();
