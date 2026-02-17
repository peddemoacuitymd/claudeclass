/* ============================================
   AcuityMD Platform — Animations & Interactivity
   ============================================ */

// ---- Utility ----
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

// ---- Cursor Glow ----
const cursorGlow = document.getElementById('cursorGlow');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let glowX = mouseX;
let glowY = mouseY;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function updateCursorGlow() {
  glowX = lerp(glowX, mouseX, 0.08);
  glowY = lerp(glowY, mouseY, 0.08);
  if (cursorGlow) {
    cursorGlow.style.left = glowX + 'px';
    cursorGlow.style.top = glowY + 'px';
  }
  requestAnimationFrame(updateCursorGlow);
}
updateCursorGlow();

// ---- Navbar Scroll ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ---- Scroll Reveal (Intersection Observer) ----
const revealElements = document.querySelectorAll('.scroll-reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -60px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// ---- Animated Number Counters ----
const statNumbers = document.querySelectorAll('.stat-number[data-target]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      animateCounter(el, 0, target, 2000);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

statNumbers.forEach(el => counterObserver.observe(el));

function animateCounter(el, start, end, duration) {
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out expo
    const eased = 1 - Math.pow(1 - progress, 4);
    const current = Math.round(start + (end - start) * eased);
    el.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ---- Hero Particle Canvas ----
const heroCanvas = document.getElementById('heroCanvas');
if (heroCanvas) {
  const ctx = heroCanvas.getContext('2d');
  let particles = [];
  let connections = [];

  function resizeHeroCanvas() {
    heroCanvas.width = heroCanvas.offsetWidth * window.devicePixelRatio;
    heroCanvas.height = heroCanvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  resizeHeroCanvas();
  window.addEventListener('resize', resizeHeroCanvas);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * heroCanvas.offsetWidth;
      this.y = Math.random() * heroCanvas.offsetHeight;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 0.5;
      this.opacity = Math.random() * 0.4 + 0.1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Mouse attraction
      const dx = mouseX - this.x;
      const dy = mouseY + window.scrollY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200) {
        this.vx += dx * 0.00005;
        this.vy += dy * 0.00005;
      }

      // Speed limit
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed > 1) {
        this.vx *= 0.98;
        this.vy *= 0.98;
      }

      // Wrap around
      if (this.x < -10) this.x = heroCanvas.offsetWidth + 10;
      if (this.x > heroCanvas.offsetWidth + 10) this.x = -10;
      if (this.y < -10) this.y = heroCanvas.offsetHeight + 10;
      if (this.y > heroCanvas.offsetHeight + 10) this.y = -10;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(249, 115, 22, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particles
  const particleCount = Math.min(80, Math.floor(window.innerWidth / 15));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 150) {
          const opacity = (1 - dist / 150) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(249, 115, 22, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animateHero() {
    ctx.clearRect(0, 0, heroCanvas.offsetWidth, heroCanvas.offsetHeight);

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    drawConnections();
    requestAnimationFrame(animateHero);
  }

  animateHero();
}

// ---- Network Canvas (Data Section) ----
const networkCanvas = document.getElementById('networkCanvas');
if (networkCanvas) {
  const nCtx = networkCanvas.getContext('2d');
  let networkNodes = [];

  function resizeNetworkCanvas() {
    const container = networkCanvas.parentElement;
    networkCanvas.width = container.offsetWidth * window.devicePixelRatio;
    networkCanvas.height = container.offsetHeight * window.devicePixelRatio;
    nCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  resizeNetworkCanvas();
  window.addEventListener('resize', resizeNetworkCanvas);

  class NetworkNode {
    constructor(x, y, type) {
      this.x = x;
      this.y = y;
      this.baseX = x;
      this.baseY = y;
      this.radius = type === 'hub' ? 8 : type === 'mid' ? 5 : 3;
      this.type = type;
      this.phase = Math.random() * Math.PI * 2;
      this.speed = 0.005 + Math.random() * 0.01;
      this.amplitude = 10 + Math.random() * 20;
      this.connections = [];
      this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update(time) {
      this.x = this.baseX + Math.sin(time * this.speed + this.phase) * this.amplitude;
      this.y = this.baseY + Math.cos(time * this.speed * 0.7 + this.phase) * this.amplitude * 0.6;
    }

    draw(time) {
      const pulseFactor = 0.5 + Math.sin(time * 0.003 + this.pulsePhase) * 0.5;

      // Glow
      if (this.type === 'hub') {
        const gradient = nCtx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 30);
        gradient.addColorStop(0, `rgba(249, 115, 22, ${0.15 * pulseFactor})`);
        gradient.addColorStop(1, 'rgba(249, 115, 22, 0)');
        nCtx.beginPath();
        nCtx.arc(this.x, this.y, 30, 0, Math.PI * 2);
        nCtx.fillStyle = gradient;
        nCtx.fill();
      }

      // Node
      nCtx.beginPath();
      nCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      const alpha = this.type === 'hub' ? 0.9 : this.type === 'mid' ? 0.6 : 0.35;
      nCtx.fillStyle = this.type === 'hub'
        ? `rgba(249, 115, 22, ${alpha})`
        : `rgba(16, 185, 129, ${alpha * pulseFactor})`;
      nCtx.fill();
    }
  }

  function initNetwork() {
    const w = networkCanvas.offsetWidth || 400;
    const h = networkCanvas.offsetHeight || 400;
    networkNodes = [];

    // Hub nodes
    const hubs = [
      { x: w * 0.5, y: h * 0.5 },
      { x: w * 0.25, y: h * 0.3 },
      { x: w * 0.75, y: h * 0.35 },
      { x: w * 0.3, y: h * 0.7 },
      { x: w * 0.7, y: h * 0.65 },
    ];

    hubs.forEach(h => networkNodes.push(new NetworkNode(h.x, h.y, 'hub')));

    // Mid nodes
    for (let i = 0; i < 15; i++) {
      networkNodes.push(new NetworkNode(
        Math.random() * w * 0.8 + w * 0.1,
        Math.random() * h * 0.8 + h * 0.1,
        'mid'
      ));
    }

    // Small nodes
    for (let i = 0; i < 30; i++) {
      networkNodes.push(new NetworkNode(
        Math.random() * w * 0.9 + w * 0.05,
        Math.random() * h * 0.9 + h * 0.05,
        'small'
      ));
    }

    // Build connections
    networkNodes.forEach((node, i) => {
      const distances = networkNodes
        .map((other, j) => ({ index: j, dist: Math.sqrt(Math.pow(node.baseX - other.baseX, 2) + Math.pow(node.baseY - other.baseY, 2)) }))
        .filter(d => d.index !== i)
        .sort((a, b) => a.dist - b.dist);

      const numConnections = node.type === 'hub' ? 5 : node.type === 'mid' ? 3 : 2;
      node.connections = distances.slice(0, numConnections).map(d => d.index);
    });
  }

  initNetwork();

  let networkTime = 0;
  let networkVisible = false;

  const networkObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      networkVisible = entry.isIntersecting;
    });
  }, { threshold: 0.1 });

  networkObserver.observe(networkCanvas);

  function drawNetwork() {
    if (!networkVisible) {
      requestAnimationFrame(drawNetwork);
      return;
    }

    networkTime++;
    const w = networkCanvas.offsetWidth;
    const h = networkCanvas.offsetHeight;

    nCtx.clearRect(0, 0, w, h);

    // Update nodes
    networkNodes.forEach(node => node.update(networkTime));

    // Draw connections
    networkNodes.forEach(node => {
      node.connections.forEach(ci => {
        const other = networkNodes[ci];
        const dist = Math.sqrt(Math.pow(node.x - other.x, 2) + Math.pow(node.y - other.y, 2));
        const maxDist = 200;
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.2;

          // Animated pulse along line
          const pulsePos = (Math.sin(networkTime * 0.02 + node.pulsePhase) + 1) / 2;
          const pulseX = node.x + (other.x - node.x) * pulsePos;
          const pulseY = node.y + (other.y - node.y) * pulsePos;

          nCtx.beginPath();
          nCtx.moveTo(node.x, node.y);
          nCtx.lineTo(other.x, other.y);
          nCtx.strokeStyle = `rgba(249, 115, 22, ${opacity})`;
          nCtx.lineWidth = 0.8;
          nCtx.stroke();

          // Pulse dot
          nCtx.beginPath();
          nCtx.arc(pulseX, pulseY, 1.5, 0, Math.PI * 2);
          nCtx.fillStyle = `rgba(249, 115, 22, ${opacity * 2})`;
          nCtx.fill();
        }
      });
    });

    // Draw nodes
    networkNodes.forEach(node => node.draw(networkTime));

    requestAnimationFrame(drawNetwork);
  }

  drawNetwork();
}

// ---- Dashboard Chart Bars Animation ----
const chartBars = document.querySelectorAll('.chart-bar');
const chartObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate');
      chartObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

chartBars.forEach(bar => chartObserver.observe(bar));

// ---- Metric Fill Bars Animation ----
const metricFills = document.querySelectorAll('.metric-fill');
const metricObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate');
      metricObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

metricFills.forEach(fill => metricObserver.observe(fill));

// ---- Parallax on Scroll ----
let scrollY = 0;
let ticking = false;

function updateParallax() {
  scrollY = window.scrollY;

  // Flywheel rotation on scroll
  const flywheelRing = document.getElementById('flywheelRing');
  if (flywheelRing) {
    const rect = flywheelRing.getBoundingClientRect();
    const centerY = rect.top + rect.height / 2;
    const viewportCenter = window.innerHeight / 2;
    const offset = (centerY - viewportCenter) * 0.1;
    flywheelRing.style.transform = `rotate(${scrollY * 0.05}deg)`;
  }

  // 3D tilt on intel dashboard based on scroll position
  const dashboard = document.querySelector('.intel-dashboard');
  if (dashboard) {
    const rect = dashboard.getBoundingClientRect();
    const centerY = rect.top + rect.height / 2;
    const viewportCenter = window.innerHeight / 2;
    const normalizedY = clamp((centerY - viewportCenter) / viewportCenter, -1, 1);
    dashboard.style.transform = `rotateY(${normalizedY * -8}deg) rotateX(${normalizedY * 3}deg)`;
  }

  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateParallax);
    ticking = true;
  }
});

// ---- Floating Particles (Data Section) ----
const dataParticlesContainer = document.getElementById('dataParticles');
if (dataParticlesContainer) {
  for (let i = 0; i < 20; i++) {
    const particle = document.createElement('div');
    const size = Math.random() * 6 + 2;
    const x = Math.random() * 100;
    const duration = 8 + Math.random() * 12;
    const delay = Math.random() * -20;

    particle.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${Math.random() > 0.5 ? 'rgba(249,115,22,0.15)' : 'rgba(16,185,129,0.12)'};
      left: ${x}%;
      bottom: -10px;
      animation: floatUp ${duration}s linear ${delay}s infinite;
      pointer-events: none;
    `;
    dataParticlesContainer.appendChild(particle);
  }

  // Add the animation dynamically
  const style = document.createElement('style');
  style.textContent = `
    @keyframes floatUp {
      0% { transform: translateY(0) translateX(0); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(-100vh) translateX(${Math.random() * 40 - 20}px); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}

// ---- Module Card Tilt Effect ----
document.querySelectorAll('.module-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / centerY * -3;
    const rotateY = (x - centerX) / centerX * 3;

    card.style.transform = `translateY(-4px) perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ---- Feature Card Hover Glow ----
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mouse-x', x + 'px');
    card.style.setProperty('--mouse-y', y + 'px');

    const afterEl = card.querySelector('::after') || card;
    card.style.background = `
      radial-gradient(circle at ${x}px ${y}px, rgba(249,115,22,0.04) 0%, transparent 60%),
      var(--color-bg-card)
    `;
  });

  card.addEventListener('mouseleave', () => {
    card.style.background = '';
  });
});

// ---- Smooth Anchor Links ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---- Page Load Animation ----
window.addEventListener('load', () => {
  document.body.style.opacity = '1';

  // Trigger hero reveals after a short delay
  setTimeout(() => {
    document.querySelectorAll('.hero .scroll-reveal').forEach(el => {
      el.classList.add('revealed');
    });
  }, 200);
});
