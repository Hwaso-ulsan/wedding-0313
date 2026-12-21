(() => {
  const track = document.querySelector('#bgm');
  track.volume = 0.45;

  // Retry on a user gesture if the browser blocks autoplay.
  function start() {
    if (track.paused) track.play().catch(() => {});
  }
  track.addEventListener('playing', () => {
    document.removeEventListener('click', start, true);
    document.removeEventListener('keydown', start, true);
  }, { once: true });
  document.addEventListener('click', start, true);
  document.addEventListener('keydown', start, true);
  start();
})();
