(() => {
  if (!window.gsap || !window.ScrollTrigger) {
    console.warn('GSAP or ScrollTrigger did not load. Native scrolling and the Three.js scene remain available, but scroll reveals are disabled.');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });

  // A single global scroll progress drives the Three.js world. Because the scene
  // is a function of scroll position, moving backwards reverses every transition.
  const panels = [...document.querySelectorAll('.panel')];
  function getChapterFromScroll() {
    const y = window.scrollY + 1;
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i];
      const start = panel.offsetTop;
      const end = start + panel.offsetHeight;
      if (y <= end || i === panels.length - 1) {
        const local = Math.max(0, Math.min(1, (y - start) / Math.max(1, panel.offsetHeight)));
        return i + local;
      }
    }
    return 10;
  }

  ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate(self) {
      const progress = self.progress;
      document.getElementById('progress-fill').style.width = `${progress * 100}%`;
      const chapter = Math.min(10, getChapterFromScroll());
      document.getElementById('current-slide').textContent = String(Math.min(10, Math.floor(chapter) + 1)).padStart(2, '0');
      window.dispatchEvent(new CustomEvent('presentation:progress', { detail: { progress, chapter } }));
    },
    onRefresh(self) {
      const chapter = Math.min(10, getChapterFromScroll());
      window.dispatchEvent(new CustomEvent('presentation:progress', { detail: { progress: self.progress, chapter } }));
    }
  });

  // Reversible section reveals. scrub ties the reveal to the scroll position;
  // it cannot get stuck in a one-way "played" state if the presenter scrolls back.
  gsap.utils.toArray('.panel').forEach(panel => {
    if (['coconut', 'group-project', 'role'].includes(panel.id)) return;
    const revealItems = panel.querySelectorAll('.reveal');
    if (revealItems.length) {
      gsap.fromTo(revealItems,
        { autoAlpha: 0, y: 34 },
        {
          autoAlpha: 1,
          y: 0,
          stagger: 0.07,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: panel,
            start: 'top 82%',
            end: 'top 28%',
            scrub: 0.55
          }
        }
      );
    }
  });

  // The table enters from right to left, settles centrally, then exits left
  // as the next panel arrives. Both motions are tied to scroll progress.
  gsap.fromTo('.language-table-wrap',
    { x: '105vw', autoAlpha: 0 },
    {
      x: 0, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: '#language', start: 'top 70%', end: 'top 8%', scrub: true }
    }
  );
  gsap.to('.language-table-wrap', {
    x: '-110vw', ease: 'none',
    scrollTrigger: { trigger: '#language', start: 'bottom 75%', end: 'bottom top', scrub: true }
  });

  // The coconut remains fixed in view while its three conditions accumulate,
  // one per rotation/scroll passage. The timeline is fully reversible.
  const coconutItems = gsap.utils.toArray('.triad-item');
  const coconutTimeline = gsap.timeline({
    scrollTrigger: { trigger: '#coconut', start: 'top top', end: 'bottom bottom', scrub: true }
  });
  coconutItems.forEach((item, index) => {
    coconutTimeline.fromTo(item, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'none' }, index);
  });

  // The network passage occupies five scroll-lengths. The 3D camera travels
  // through the spheres; the heading is anchored in the upper-right area.
  gsap.fromTo('.network-copy', { autoAlpha: 0, x: 32 }, {
    autoAlpha: 1, x: 0, ease: 'none',
    scrollTrigger: { trigger: '#group-project', start: 'top 72%', end: 'top 20%', scrub: true }
  });

  // Six consecutive scroll movements reveal the six roles one at a time.
  const roleItems = gsap.utils.toArray('.role-item');
  const roleTimeline = gsap.timeline({
    scrollTrigger: { trigger: '#role', start: 'top top', end: 'bottom bottom', scrub: true }
  });
  roleTimeline.set(roleItems, { autoAlpha: 0, y: 28 });
  roleItems.forEach((item, index) => {
    roleTimeline.to(item, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'none' }, index);
    if (index < roleItems.length - 1) {
      roleTimeline.to(item, { autoAlpha: 0, y: -22, duration: 0.12, ease: 'none' }, index + 0.78);
    }
  });

  // Light ivory -> deep brown transition when the cultural bomb arrives.
  gsap.to(document.documentElement, {
    '--bg': '#241E12',
    '--fg': '#F8F6F7',
    scrollTrigger: { trigger: '#cultural-bomb', start: 'top 90%', end: 'top 18%', scrub: true }
  });

  // The background returns to ivory for the poem: a visual breath between
  // the identity section and the wider collective web.
  gsap.to(document.documentElement, {
    '--bg': '#F8EFE0',
    '--fg': '#241E12',
    scrollTrigger: { trigger: '#inosculation', start: 'top 90%', end: 'top 20%', scrub: true }
  });
  gsap.to(document.documentElement, {
    '--bg': '#241E12',
    '--fg': '#F8F6F7',
    scrollTrigger: { trigger: '#group-project', start: 'top 90%', end: 'top 20%', scrub: true }
  });

  // The poem's text is slightly staggered in two columns as it reaches the viewport.
  gsap.fromTo('.poem-text p',
    { y: 24, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: '#inosculation', start: 'top 72%', end: 'top 12%', scrub: true } }
  );

  // Sequentially reveal the six roles while keeping the complete page in normal
  // vertical flow; the presenter can pause or reverse at any point.
  gsap.fromTo('.role-item',
    { y: 30, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, stagger: 0.11, ease: 'none',
      scrollTrigger: { trigger: '#role', start: 'top 80%', end: 'top 18%', scrub: true } }
  );

  // Help native scroll-snap recalculate after font and viewport changes.
  window.addEventListener('load', () => ScrollTrigger.refresh());
  window.addEventListener('resize', () => ScrollTrigger.refresh());
})();
