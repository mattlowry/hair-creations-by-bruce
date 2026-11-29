(() => {
  const video = document.getElementById('atelier-film');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let inView = !('IntersectionObserver' in window);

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
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(video);
  } else {
    syncPlayback();
  }
})();
