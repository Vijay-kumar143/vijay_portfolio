/**
 * Interactive Animations & 2026 Micro-interactions:
 * - Advanced glowing cursor with smooth Bezier liquid trail & neon click ripples (desktop only)
 * - Mouse-following background & glass-card spotlights + holographic angle shift
 * - Spring-interpolated magnetic buttons with inner depth parallax
 * - Spring-interpolated 3D tilt cards & 3D rotating featured project stage
 * - Creative text masking, letter-by-letter hero reveal, and smooth photo reveal
 * - Typing animation
 * - Cinematic staggered scroll reveals, storytelling dividers, skill meters, timeline, parallax
 */
(function initPortfolioEffects() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchOrCoarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

  // 1. Mouse-following background spotlight
  const root = document.documentElement;
  if (!isTouchOrCoarse) {
    window.addEventListener(
      "mousemove",
      (e) => {
        root.style.setProperty("--mouse-x", `${e.clientX}px`);
        root.style.setProperty("--mouse-y", `${e.clientY}px`);
      },
      { passive: true }
    );
  }

  // 2. Mouse-following spotlight & subtle holographic gradient shift on glass cards
  if (!isTouchOrCoarse) {
    document.querySelectorAll(".glass-card").forEach((card) => {
      card.addEventListener(
        "mousemove",
        (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty("--card-x", `${x}px`);
          card.style.setProperty("--card-y", `${y}px`);
          const angle = 110 + ((x / Math.max(1, rect.width)) - 0.5) * 44;
          card.style.setProperty("--holo-angle", `${angle.toFixed(1)}deg`);
        },
        { passive: true }
      );
    });
  }

  // 3. Advanced Glowing Cursor, Bezier Liquid Trail & Neon Click Ripple (Desktop only)
  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const trailCanvas = document.getElementById("cursorTrailCanvas");

  if (cursorDot && cursorRing && !isTouchOrCoarse && !prefersReduced) {
    document.body.classList.add("custom-cursor-active");
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;

    const trailCtx = trailCanvas ? trailCanvas.getContext("2d") : null;
    const trailLength = 16;
    const trailPoints = Array.from({ length: trailLength }, () => ({ x: -100, y: -100 }));
    const clickRipples = [];

    function resizeTrailCanvas() {
      if (!trailCanvas) return;
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    }
    resizeTrailCanvas();
    window.addEventListener("resize", resizeTrailCanvas);

    window.addEventListener(
      "mousemove",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!visible) {
          visible = true;
          cursorDot.style.opacity = "1";
          cursorRing.style.opacity = "1";
          trailPoints.forEach((pt) => {
            pt.x = mouseX;
            pt.y = mouseY;
          });
        }
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      },
      { passive: true }
    );

    window.addEventListener(
      "mousedown",
      (e) => {
        clickRipples.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.72 });
      },
      { passive: true }
    );

    const interactiveTargets = document.querySelectorAll("a, button, .tilt-card, [role='tab']");
    interactiveTargets.forEach((el) => {
      el.addEventListener("mouseenter", () => cursorRing.classList.add("is-hovering"));
      el.addEventListener("mouseleave", () => cursorRing.classList.remove("is-hovering"));
    });

    function renderCursorAndTrail() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      if (trailCtx && trailCanvas && visible) {
        trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

        trailPoints[0].x += (mouseX - trailPoints[0].x) * 0.44;
        trailPoints[0].y += (mouseY - trailPoints[0].y) * 0.44;
        for (let i = 1; i < trailLength; i += 1) {
          trailPoints[i].x += (trailPoints[i - 1].x - trailPoints[i].x) * 0.48;
          trailPoints[i].y += (trailPoints[i - 1].y - trailPoints[i].y) * 0.48;
        }

        // Smooth quadratic Bezier liquid trail
        for (let i = 0; i < trailLength - 2; i += 1) {
          const p0 = trailPoints[i];
          const p1 = trailPoints[i + 1];
          const p2 = trailPoints[i + 2];
          const midX1 = (p0.x + p1.x) * 0.5;
          const midY1 = (p0.y + p1.y) * 0.5;
          const midX2 = (p1.x + p2.x) * 0.5;
          const midY2 = (p1.y + p2.y) * 0.5;
          const ratio = 1 - i / trailLength;

          trailCtx.beginPath();
          trailCtx.moveTo(midX1, midY1);
          trailCtx.quadraticCurveTo(p1.x, p1.y, midX2, midY2);
          trailCtx.lineCap = "round";
          trailCtx.lineWidth = Math.max(1.2, ratio * 11.5);
          trailCtx.strokeStyle =
            i < trailLength * 0.52
              ? `rgba(255, 122, 47, ${(ratio * 0.26).toFixed(3)})`
              : `rgba(34, 211, 238, ${(ratio * 0.2).toFixed(3)})`;
          trailCtx.stroke();
        }

        // Warm amber click ripples
        for (let i = clickRipples.length - 1; i >= 0; i -= 1) {
          const rip = clickRipples[i];
          rip.r += 2.2;
          rip.alpha *= 0.91;
          if (rip.alpha < 0.03) {
            clickRipples.splice(i, 1);
            continue;
          }
          trailCtx.beginPath();
          trailCtx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
          trailCtx.strokeStyle = `rgba(255, 122, 47, ${rip.alpha.toFixed(3)})`;
          trailCtx.lineWidth = 1.6;
          trailCtx.stroke();
        }
      }

      window.requestAnimationFrame(renderCursorAndTrail);
    }
    renderCursorAndTrail();
  }

  // 4. Smooth Spring-Lerp Magnetic Buttons
  if (!isTouchOrCoarse && !prefersReduced) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      const innerEls = el.querySelectorAll("span, svg");
      const state = { tx: 0, ty: 0, cx: 0, cy: 0, raf: null };

      function step() {
        state.cx += (state.tx - state.cx) * 0.18;
        state.cy += (state.ty - state.cy) * 0.18;
        el.style.transform = `translate3d(${state.cx.toFixed(2)}px, ${state.cy.toFixed(2)}px, 0)`;
        innerEls.forEach((child) => {
          child.style.transform = `translate3d(${(state.cx * 0.28).toFixed(2)}px, ${(state.cy * 0.28).toFixed(2)}px, 0)`;
        });

        if (Math.abs(state.tx - state.cx) > 0.05 || Math.abs(state.ty - state.cy) > 0.05) {
          state.raf = window.requestAnimationFrame(step);
        } else {
          state.raf = null;
          if (state.tx === 0 && state.ty === 0) {
            el.style.transform = "";
            innerEls.forEach((child) => {
              child.style.transform = "";
            });
          }
        }
      }

      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        state.tx = (e.clientX - rect.left - rect.width / 2) * 0.26;
        state.ty = (e.clientY - rect.top - rect.height / 2) * 0.26;
        if (!state.raf) state.raf = window.requestAnimationFrame(step);
      });

      el.addEventListener("mouseleave", () => {
        state.tx = 0;
        state.ty = 0;
        if (!state.raf) state.raf = window.requestAnimationFrame(step);
      });
    });
  }

  // 5. Smooth Spring-Lerp 3D Tilt on Hover (Cards + Featured Project Stage)
  if (!isTouchOrCoarse && !prefersReduced) {
    function attachSmoothTilt(el, maxTilt, liftPx) {
      const state = { trx: 0, try: 0, crx: 0, cry: 0, lift: 0, tlift: 0, raf: null };

      function step() {
        state.crx += (state.trx - state.crx) * 0.14;
        state.cry += (state.try - state.cry) * 0.14;
        state.lift += (state.tlift - state.lift) * 0.14;

        el.style.transform = `perspective(1000px) rotateX(${state.crx.toFixed(2)}deg) rotateY(${state.cry.toFixed(2)}deg) translateY(${state.lift.toFixed(2)}px)`;

        if (
          Math.abs(state.trx - state.crx) > 0.04 ||
          Math.abs(state.try - state.cry) > 0.04 ||
          Math.abs(state.tlift - state.lift) > 0.04
        ) {
          state.raf = window.requestAnimationFrame(step);
        } else {
          state.raf = null;
          if (state.trx === 0 && state.try === 0 && state.tlift === 0) {
            el.style.transform = "";
          }
        }
      }

      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        state.try = (px - 0.5) * (maxTilt * 2);
        state.trx = (0.5 - py) * (maxTilt * 2);
        state.tlift = liftPx;
        if (!state.raf) state.raf = window.requestAnimationFrame(step);
      });

      el.addEventListener("mouseleave", () => {
        state.trx = 0;
        state.try = 0;
        state.tlift = 0;
        if (!state.raf) state.raf = window.requestAnimationFrame(step);
      });
    }

    document.querySelectorAll(".tilt-card").forEach((card) => {
      attachSmoothTilt(card, Number(card.dataset.tiltMax || 8), -5);
    });

    const stage = document.getElementById("project3dStage");
    if (stage) {
      attachSmoothTilt(stage, 8, 0);
    }

    const workspaceStage = document.getElementById("workspace3dStage");
    if (workspaceStage) {
      attachSmoothTilt(workspaceStage, 5, 0);
    }
  }

  // 6. Letter-by-letter Masked Hero Text Reveal (word-grouped so letters never wrap mid-word)
  const letterEl = document.querySelector(".letter-reveal");
  if (letterEl) {
    const rawText = letterEl.dataset.text || letterEl.textContent.trim();
    letterEl.setAttribute("aria-label", rawText);
    letterEl.textContent = "";

    const words = rawText.split(/\s+/).filter(Boolean);
    const fragment = document.createDocumentFragment();
    let charIndex = 0;

    function createWordSpan(word, extraClass) {
      const wordSpan = document.createElement("span");
      wordSpan.className = extraClass ? `name-word ${extraClass}` : "name-word";
      wordSpan.setAttribute("aria-hidden", "true");
      Array.from(word).forEach((ch) => {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = ch;
        span.style.transitionDelay = `${charIndex * 30}ms`;
        charIndex += 1;
        wordSpan.appendChild(span);
      });
      return wordSpan;
    }

    if (words.length >= 3) {
      const primaryGroup = document.createElement("span");
      primaryGroup.className = "name-primary-line";
      primaryGroup.setAttribute("aria-hidden", "true");
      for (let i = 0; i < words.length - 1; i += 1) {
        primaryGroup.appendChild(createWordSpan(words[i], ""));
      }
      fragment.appendChild(primaryGroup);
      fragment.appendChild(createWordSpan(words[words.length - 1], "name-last-word"));
    } else {
      words.forEach((word, idx) => {
        fragment.appendChild(createWordSpan(word, idx === words.length - 1 ? "name-last-word" : ""));
      });
    }

    letterEl.appendChild(fragment);

    window.addEventListener("portfolio:ready", () => {
      window.setTimeout(() => letterEl.classList.add("is-revealed"), 80);
    });
  }

  // 6b. Smooth Hero Profile Photo Reveal
  const heroPhotoViewport = document.getElementById("heroPhotoViewport");
  if (heroPhotoViewport) {
    if (prefersReduced) {
      heroPhotoViewport.classList.add("is-revealed");
    } else {
      window.addEventListener("portfolio:ready", () => {
        window.setTimeout(() => heroPhotoViewport.classList.add("is-revealed"), 120);
      });
    }
  }

  // 7. Typing Animation
  const typingTarget = document.getElementById("typingText");
  if (typingTarget) {
    const roles = [
      "Software Developer",
      "AI & Data Science Student",
      "Python Programmer"
    ];

    if (prefersReduced) {
      typingTarget.textContent = roles[0];
    } else {
      let roleIdx = 0;
      let charIdx = roles[0].length;
      let deleting = false;

      function tickTyping() {
        const current = roles[roleIdx];
        if (!deleting) {
          charIdx += 1;
          typingTarget.textContent = current.slice(0, charIdx);
          if (charIdx >= current.length) {
            deleting = true;
            window.setTimeout(tickTyping, 1650);
            return;
          }
          window.setTimeout(tickTyping, 72);
        } else {
          charIdx -= 1;
          typingTarget.textContent = current.slice(0, charIdx);
          if (charIdx <= 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            window.setTimeout(tickTyping, 320);
            return;
          }
          window.setTimeout(tickTyping, 38);
        }
      }

      window.setTimeout(() => {
        deleting = true;
        tickTyping();
      }, 1800);
    }
  }

  // 8. Cinematic Staggered Scroll Reveals, Storytelling Section Transitions & Skill Indicators
  document.querySelectorAll(".skills-grid, .certs-grid, .achievements-grid, .timeline").forEach((group) => {
    group.querySelectorAll(":scope > .reveal-up").forEach((child, idx) => {
      if (!child.style.getPropertyValue("--delay")) {
        child.style.setProperty("--delay", `${Math.min(idx, 5) * 0.065}s`);
      }
    });
  });

  const revealEls = document.querySelectorAll(".reveal-up");
  const skillMeters = document.querySelectorAll(".skill-meter");
  const storySections = document.querySelectorAll("main .section");

  function revealElement(el) {
    el.classList.add("is-visible");
  }

  function fillMeter(meter) {
    const fill = meter.querySelector(".skill-fill");
    const level = meter.dataset.level || "80";
    if (fill) {
      fill.style.width = `${level}%`;
    }
  }

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(revealElement);
    skillMeters.forEach(fillMeter);
    storySections.forEach((s) => s.classList.add("section-active"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const skillObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            fillMeter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    skillMeters.forEach((m) => skillObserver.observe(m));

    const sectionStoryObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("section-active");
          }
        });
      },
      { threshold: 0.18 }
    );
    storySections.forEach((sec) => sectionStoryObserver.observe(sec));
  }

  // 9. Animated Education Timeline Progress & Subtle Parallax
  const timeline = document.getElementById("educationTimeline");
  const timelineProgress = document.getElementById("timelineProgress");
  const parallaxEls = document.querySelectorAll("[data-parallax]");

  function onScrollEffects() {
    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const viewH = window.innerHeight;
      const total = rect.height;
      const passed = viewH * 0.65 - rect.top;
      const ratio = Math.max(0, Math.min(1, passed / Math.max(1, total)));
      timelineProgress.style.height = `${(ratio * 100).toFixed(1)}%`;
    }

    if (!isTouchOrCoarse && !prefersReduced) {
      const scrollY = window.scrollY;
      parallaxEls.forEach((el) => {
        const speed = Number(el.dataset.parallax || 0.04);
        el.style.transform = `translate3d(0, ${(scrollY * speed).toFixed(1)}px, 0)`;
      });
    }
  }

  window.addEventListener("scroll", onScrollEffects, { passive: true });
  onScrollEffects();
})();
