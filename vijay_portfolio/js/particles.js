/**
 * Interactive particle field background with gentle luminous breathing and pointer responsiveness.
 * Automatically scales down on mobile viewports and respects prefers-reduced-motion.
 */
(function initParticleField() {
  const canvas = document.getElementById("particleCanvas");
  if (!canvas) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;
  let phase = 0;

  const isMobile = window.innerWidth < 768;
  const particleCount = isMobile ? 26 : 68;
  const maxLinkDist = isMobile ? 95 : 140;
  const mouse = { x: -9999, y: -9999, active: false };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: Math.random() * 1.9 + 0.85,
      hue: Math.random() > 0.42 ? "255, 122, 47" : "34, 211, 238",
      twinkleOffset: Math.random() * Math.PI * 2,
      hasHalo: Math.random() > 0.72
    }));
  }

  function draw() {
    phase += 0.025;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      let nearMouse = false;
      if (mouse.active && !isMobile) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 165) {
          nearMouse = true;
          p.x -= (dx / dist) * 0.34;
          p.y -= (dy / dist) * 0.34;
        }
      }

      const alpha = 0.48 + 0.32 * Math.sin(phase + p.twinkleOffset) + (nearMouse ? 0.2 : 0);

      if (p.hasHalo && !isMobile) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${(alpha * 0.14).toFixed(3)})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, ${Math.min(1, alpha).toFixed(3)})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < maxLinkDist) {
          const baseAlpha = (1 - dist / maxLinkDist) * (nearMouse ? 0.34 : 0.2);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(229, 231, 235, ${(baseAlpha * 0.72).toFixed(3)})`;
          ctx.lineWidth = nearMouse ? 1.05 : 0.78;
          ctx.stroke();
        }
      }
    }

    rafId = window.requestAnimationFrame(draw);
  }

  if (!isMobile) {
    window.addEventListener(
      "mousemove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      },
      { passive: true }
    );
    window.addEventListener("mouseleave", () => {
      mouse.active = false;
    });
  }

  window.addEventListener("resize", () => {
    resize();
    createParticles();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = window.requestAnimationFrame(draw);
    }
  });

  resize();
  createParticles();
  draw();
})();
