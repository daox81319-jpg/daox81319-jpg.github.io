(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const meter = document.querySelector('.scroll-meter');
  const cursor = document.querySelector('.cursor');
  const loaderCount = document.querySelector('.loader-count');
  let pointerX = innerWidth / 2;
  let pointerY = innerHeight / 2;

  if (!reduced) {
    let value = 0;
    const loaderTimer = setInterval(() => {
      value = Math.min(100, value + Math.ceil(Math.random() * 17));
      if (loaderCount) loaderCount.textContent = String(value).padStart(2, '0');
      if (value >= 100) clearInterval(loaderTimer);
    }, 90);
  }
  addEventListener('load', () => setTimeout(() => document.body.classList.add('loaded'), reduced ? 0 : 650));
  setTimeout(() => document.body.classList.add('loaded'), reduced ? 0 : 1800);

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (meter) meter.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
  };
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
      entry.target.querySelectorAll?.('[data-count]').forEach(animateCounter);
      if (entry.target.matches?.('[data-count]')) animateCounter(entry.target);
    }
  }, { threshold: .12, rootMargin: '0px 0px -6%' });
  document.querySelectorAll('.reveal,.reveal-lines').forEach((node, index) => {
    node.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(node);
  });

  function animateCounter(node) {
    if (node.dataset.animated) return;
    node.dataset.animated = 'true';
    const target = Number(node.dataset.count);
    const decimals = String(target).includes('.') ? 2 : 0;
    const start = performance.now();
    const run = (now) => {
      const p = reduced ? 1 : Math.min(1, (now - start) / 1000);
      node.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
      if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }

  if (matchMedia('(pointer:fine)').matches && !reduced) {
    addEventListener('pointermove', (event) => {
      pointerX = event.clientX; pointerY = event.clientY;
      cursor.style.left = `${pointerX}px`; cursor.style.top = `${pointerY}px`; cursor.style.opacity = '1';
    }, { passive: true });
    document.querySelectorAll('a,[data-tilt]').forEach((node) => {
      node.addEventListener('pointerenter', () => cursor.classList.add('big'));
      node.addEventListener('pointerleave', () => { cursor.classList.remove('big'); node.style.transform = ''; });
    });
    document.querySelectorAll('[data-tilt]').forEach((node) => node.addEventListener('pointermove', (event) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      node.style.transform = `perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) translateY(-3px)`;
    }));
    document.querySelectorAll('.magnetic').forEach((node) => node.addEventListener('pointermove', (event) => {
      const rect = node.getBoundingClientRect();
      node.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .12}px,${(event.clientY - rect.top - rect.height / 2) * .12}px)`;
    }));
  }
})();
