(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 759px), (max-height: 500px)');
  const active = new Map();
  const targets = document.querySelectorAll([
    '.hero .intro > small', '.hero h1', '.hero figure', '.hero .details',
    '#letter > *', '.pair section + section > *',
    '#location > small', '#location > h2', '#location > p', '#location > address',
    '#copy', '.sketch', '.parking > *', '#map', '#location nav', '.routes details', 'footer'
  ].join(','));
  function play(node, frames, options) {
    const animation = node.animate(frames, options);
    active.set(node, animation);
    animation.onfinish = () => active.delete(node);
  }
  function stop(node) {
    active.get(node)?.cancel();
    active.delete(node);
  }
  function start() {
    // Leave content visible by default, including deep links and keyboard focus.
    const observer = new IntersectionObserver(entries => {
      let order = 0;
      for (const {target, isIntersecting, boundingClientRect} of entries) {
        const heart = target.querySelector('.heart');
        if (!isIntersecting) {
          stop(target);
          if (heart) stop(heart);
          continue;
        }
        if (reduced.matches || target.matches(':focus-within')) continue;
        const delay = Math.min(order++, 4) * 65;
        const offset = (compact.matches ? 14 : 24) * (boundingClientRect.top < 0 ? -1 : 1);
        const fadeOnly = target.matches('#map, address, #copy, footer');
        play(target, [
          {opacity: target.closest('.hero') ? .8 : 0, transform: fadeOnly ? 'none' : 'translateY(' + offset + 'px)'},
          {opacity: 1, transform: 'none'}
        ], {duration: compact.matches ? 580 : 720, delay, easing: 'cubic-bezier(.2,.7,.25,1)', fill:'backwards'});
        if (heart) play(heart, [
          {transform:'scale(1)'}, {transform:'scale(1.18)'}, {transform:'scale(1)'}
        ], {duration: 650, delay: delay + 450, easing:'ease-in-out'});
      }
    });
    targets.forEach(node => observer.observe(node));
    reduced.addEventListener?.('change', () => active.forEach((_,node) => stop(node)));
    document.addEventListener('focusin', event => {
      for (const node of active.keys()) if (node.contains(event.target)) stop(node);
    });
  }
  if (document.querySelector('#invitation-cover')) {
    document.addEventListener('invitation:opened', start, {once:true});
  } else start();
})();
