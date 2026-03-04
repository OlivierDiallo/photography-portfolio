(() => {

  // ─── Theme Toggle ─────────────────────────────────────────────────────────

  const themeToggle = document.getElementById('themeToggle');
  const htmlEl      = document.documentElement;

  // Restore saved preference (default: dark)
  const saved = localStorage.getItem('od-theme') || 'dark';
  htmlEl.setAttribute('data-theme', saved);
  themeToggle.setAttribute('aria-label',
    saved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');

  themeToggle.addEventListener('click', () => {
    const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', next);
    localStorage.setItem('od-theme', next);
    themeToggle.setAttribute('aria-label',
      next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  });


  // ─── Burger / Menu ────────────────────────────────────────────────────────

  const burgerBtn    = document.getElementById('burgerBtn');
  const menuOverlay  = document.getElementById('menuOverlay');
  const marqueeTrack = document.getElementById('marqueeTrack');

  function openMenu() {
    menuOverlay.classList.add('open');
    burgerBtn.classList.add('is-open');
    burgerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (marqueeTrack) marqueeTrack.style.animationPlayState = 'paused';
  }

  function closeMenu() {
    menuOverlay.classList.remove('open');
    burgerBtn.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (marqueeTrack) marqueeTrack.style.animationPlayState = '';
  }

  burgerBtn.addEventListener('click', () =>
    menuOverlay.classList.contains('open') ? closeMenu() : openMenu());

  menuOverlay.querySelectorAll('.menu-link').forEach(l => l.addEventListener('click', closeMenu));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOverlay.classList.contains('open')) closeMenu();
  });


  // ─── Lightbox ─────────────────────────────────────────────────────────────

  const lightbox    = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCap = document.getElementById('lightboxCaption');
  const btnClose    = document.getElementById('lightboxClose');
  const btnPrev     = document.getElementById('lightboxPrev');
  const btnNext     = document.getElementById('lightboxNext');

  let galleryItems = [], currentIndex = 0;

  function openLightbox(items, index) {
    galleryItems = items; currentIndex = index;
    showPhoto(currentIndex);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lightboxImg.src = '';
  }

  function showPhoto(index) {
    const item    = galleryItems[index];
    lightboxImg.classList.add('loading');
    lightboxCap.textContent = item.dataset.caption || '';
    const tmp = new Image();
    tmp.onload = () => {
      lightboxImg.src = item.dataset.src;
      lightboxImg.alt = item.dataset.caption || '';
      lightboxImg.classList.remove('loading');
    };
    tmp.src = item.dataset.src;
    btnPrev.style.visibility = index > 0 ? 'visible' : 'hidden';
    btnNext.style.visibility = index < galleryItems.length - 1 ? 'visible' : 'hidden';
  }

  function navigate(dir) {
    const next = currentIndex + dir;
    if (next < 0 || next >= galleryItems.length) return;
    currentIndex = next; showPhoto(currentIndex);
  }

  document.querySelectorAll('.gallery-section').forEach(section => {
    const items = Array.from(section.querySelectorAll('.photo-item'));
    items.forEach((item, i) => item.addEventListener('click', () => openLightbox(items, i)));
  });

  btnClose.addEventListener('click', closeLightbox);
  btnPrev.addEventListener('click',  () => navigate(-1));
  btnNext.addEventListener('click',  () => navigate(1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  });

  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
  }, { passive: true });


  // ─── Active nav highlight on scroll ───────────────────────────────────────

  const menuLinks = document.querySelectorAll('.menu-link');
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      menuLinks.forEach(link => {
        const active = link.getAttribute('href') === `#${id}`;
        link.style.color = active ? 'var(--text-primary)' : '';
        const em = link.querySelector('em');
        if (em) em.style.color = active ? 'var(--text-secondary)' : '';
      });
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.gallery-section').forEach(s => sectionObserver.observe(s));


  // ─── Scroll fade-in ───────────────────────────────────────────────────────

  const fadeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateY(0)';
      fadeObserver.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.photo-item').forEach((item, i) => {
    item.style.opacity    = '0';
    item.style.transform  = 'translateY(18px)';
    item.style.transition = `opacity 0.5s ease ${(i % 6) * 55}ms, transform 0.5s ease ${(i % 6) * 55}ms`;
    fadeObserver.observe(item);
  });

})();
