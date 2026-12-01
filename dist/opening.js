// The opening film is a pre-game step, not a story node or a saved decision.
(() => {
  const overlay = document.getElementById('opening-overlay');
  const video = document.getElementById('opening-video');
  const play = document.getElementById('opening-play');
  const skip = document.getElementById('opening-skip');
  const status = document.getElementById('opening-status');
  const welcome = document.getElementById('welcome-overlay');
  const sound = document.getElementById('sound');
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    video.pause();
    // Release the media so skipped playback cannot continue or restart in the background.
    video.removeAttribute('src');
    video.load();
    overlay.hidden = true;
    welcome.hidden = false;
    document.getElementById('player-name').focus({ preventScroll: true });
  }

  function syncSound() {
    video.muted = sound.getAttribute('aria-pressed') !== 'true';
  }

  async function playFilm() {
    if (finished) return;
    play.disabled = true;
    status.textContent = 'Loading the opening film…';
    try {
      await video.play();
      // A Skip click may happen while playback is waiting for a network response.
      if (finished) video.pause();
    } catch {
      if (!finished) {
        status.textContent = 'Press Play in the video controls to try again, or skip to the game.';
        play.hidden = false;
      }
    } finally {
      play.disabled = false;
    }
  }

  video.addEventListener('playing', () => {
    if (finished) { video.pause(); return; }
    play.hidden = true;
    status.textContent = 'The story begins after the film. You can skip anytime.';
  });
  video.addEventListener('pause', () => {
    if (!finished && !video.ended) {
      play.hidden = false;
      play.textContent = video.currentTime > 0 ? 'Resume opening film' : 'Play opening film';
      status.textContent = 'The opening film is paused.';
    }
  });
  video.addEventListener('waiting', () => {
    if (!finished) status.textContent = 'Buffering the opening film… You can skip anytime.';
  });
  video.addEventListener('error', () => {
    if (finished) return;
    play.hidden = false;
    play.disabled = false;
    status.textContent = 'The opening film could not load. Try Play again, or skip to the game.';
  });
  video.addEventListener('ended', finish);
  play.addEventListener('click', playFilm);
  skip.addEventListener('click', finish);
  sound.addEventListener('click', syncSound);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !finished) video.pause();
  });

  // Unmuted autoplay is blocked in many browsers. The explicit Play gesture preserves audio.
  syncSound();
  welcome.hidden = true;
})();
