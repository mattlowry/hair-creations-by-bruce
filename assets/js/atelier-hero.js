(() => {
  const video = document.getElementById('atelier-film');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let inView = !('IntersectionObserver' in window);

  // The wide layout shares the frame with the headline. Ease back to the
  // full cape as the name resolves. Dissolve to the opening still so the
  // framing resets out of sight when the film loops.
  function frameFilm() {
    const time = video.currentTime;
    const t = Math.max(0, Math.min(1, (time - 9.25) / 5.25));
    video.style.setProperty('--framing', t * t * (3 - 2 * t));
    const remaining = video.duration - time;
    video.parentElement.style.setProperty('--film-opacity', Math.max(0, Math.min(1, (remaining - .5) / .75)));
  }

  if (video.requestVideoFrameCallback) {
    function onFrame() {
      frameFilm();
      video.requestVideoFrameCallback(onFrame);
    }
    video.requestVideoFrameCallback(onFrame);
  } else {
    video.addEventListener('timeupdate', frameFilm);
  }

  function syncPlayback() {
    if (motion.matches || connection?.saveData) {
      video.pause();
      video.classList.remove('has-frame');
      return;
    }
    if (!inView || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) {
      const phone = window.matchMedia('(max-width: 42rem)').matches;
      video.src = phone ? video.dataset.mobileSrc : video.dataset.src;
    }
    video.play().catch(() => {
      // The poster stays visible when the browser blocks muted autoplay.
    });
  }

  video.addEventListener('playing', () => {
    if (!motion.matches && !connection?.saveData) video.classList.add('has-frame');
  });
  video.addEventListener('error', () => video.classList.remove('has-frame'));
  motion.addEventListener('change', syncPlayback);
  connection?.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .02;
      syncPlayback();
    }, { threshold: .02 }).observe(video.parentElement);
  } else {
    syncPlayback();
  }
})();

(() => {
  const rail = document.getElementById('service-photos');
  const controls = document.querySelector('.rail-controls');
  const [previous, next] = controls.querySelectorAll('button');

  function updateArrows() {
    const end = rail.scrollWidth - rail.clientWidth;
    controls.hidden = end <= 1;
    previous.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft >= end - 1;
  }

  function browse(direction) {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    const count = Math.max(1, Math.floor((rail.clientWidth + 1) / step));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({ left: direction * count * step, behavior: reduce ? 'instant' : 'smooth' });
  }

  previous.addEventListener('click', () => browse(-1));
  next.addEventListener('click', () => browse(1));
  rail.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();
})();
