(() => {
  const panels = [...document.querySelectorAll('.panel')];
  const currentSlide = document.getElementById('current-slide');
  const progressFill = document.getElementById('progress-fill');
  const scrollDirection = document.querySelector('.scroll-direction');

  // A small observer updates the slide counter without taking control of native scrolling.
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    const index = panels.indexOf(visible.target) + 1;
    currentSlide.textContent = String(index).padStart(2, '0');
  }, { threshold: [0.35, 0.55, 0.75] });
  panels.forEach(panel => observer.observe(panel));

  // Star interaction: pointer dragging plus keyboard arrows for accessibility.
  const star = document.getElementById('move-star');
  let dragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  star.addEventListener('pointerdown', event => {
    dragging = true;
    star.setPointerCapture(event.pointerId);
    const rect = star.getBoundingClientRect();
    dragOffsetX = event.clientX - (rect.left + rect.width / 2);
    dragOffsetY = event.clientY - (rect.top + rect.height / 2);
  });

  star.addEventListener('pointermove', event => {
    if (!dragging) return;
    const bounds = star.offsetParent.getBoundingClientRect();
    const x = clamp(event.clientX - bounds.left - dragOffsetX, 48, bounds.width - 48);
    const y = clamp(event.clientY - bounds.top - dragOffsetY, 110, bounds.height - 100);
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    star.style.transform = 'translate(-50%, -50%)';
  });

  const endDrag = () => { dragging = false; };
  star.addEventListener('pointerup', endDrag);
  star.addEventListener('pointercancel', endDrag);

  star.addEventListener('keydown', event => {
    const step = event.shiftKey ? 28 : 12;
    const bounds = star.offsetParent.getBoundingClientRect();
    const rect = star.getBoundingClientRect();
    let x = rect.left + rect.width / 2 - bounds.left;
    let y = rect.top + rect.height / 2 - bounds.top;
    if (event.key === 'ArrowLeft') x -= step;
    else if (event.key === 'ArrowRight') x += step;
    else if (event.key === 'ArrowUp') y -= step;
    else if (event.key === 'ArrowDown') y += step;
    else return;
    event.preventDefault();
    x = clamp(x, 48, bounds.width - 48);
    y = clamp(y, 110, bounds.height - 100);
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    star.style.transform = 'translate(-50%, -50%)';
  });

  // Keep the progress rail useful even if GSAP/CDN is unavailable.
  const updateFallbackProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    if (!window.gsap) progressFill.style.width = `${progress * 100}%`;
    if (!window.gsap) {
      const index = Math.min(10, Math.floor(progress * 10) + 1);
      currentSlide.textContent = String(index).padStart(2, '0');
    }
    scrollDirection.textContent = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4 ? 'SCROLL ↑' : 'SCROLL ↓';
  };
  window.addEventListener('scroll', updateFallbackProgress, { passive: true });
  window.addEventListener('resize', updateFallbackProgress);
  updateFallbackProgress();
})();
