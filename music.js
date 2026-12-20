(() => {
  const track = document.querySelector('#bgm');
  const button = document.querySelector('#music-toggle');
  let manuallyPaused = false;
  let started = false;
  track.volume = 0.45;

  function sync() {
    const playing = !track.paused && !track.ended;
    button.setAttribute('aria-pressed', String(playing));
    button.title = playing ? '배경음악 일시정지' : '배경음악 재생';
    button.setAttribute('aria-label', button.title);
  }
  function start() {
    if (!manuallyPaused && track.paused) track.play().catch(sync);
  }
  function unlock(event) {
    if (started || manuallyPaused || button.contains(event.target)) return;
    start();
  }
  track.addEventListener('playing', () => {
    started = true;
    sync();
    document.removeEventListener('click', unlock, true);
    document.removeEventListener('keydown', unlock, true);
  });
  for (const type of ['play', 'pause', 'ended', 'error']) track.addEventListener(type, sync);
  button.addEventListener('click', () => {
    manuallyPaused = !track.paused;
    if (manuallyPaused) track.pause();
    else start();
  });
  document.addEventListener('click', unlock, true);
  document.addEventListener('keydown', unlock, true);
  sync();
  start();
})();
