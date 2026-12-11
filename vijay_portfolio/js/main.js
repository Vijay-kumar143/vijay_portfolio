/**
 * Core Application Logic:
 * - Animated VK Preloader dismissal
 * - Sticky navbar & active section scroll spy
 * - Scroll progress indicator
 * - Responsive mobile drawer
 * - Interactive skills category filter
 * - Featured project interactive module preview tabs
 * - Resume placeholder modal (and automatic PDF serving if PDF is added)
 */
(function initPortfolioApp() {
  const RESUME_PDF_PATH = "assets/Gaddam_Vijay_Kumar_Resume.pdf";
  const HAS_RESUME_PDF = true;

  // 1. Preloader
  const preloader = document.getElementById("preloader");
  function finishLoader() {
    if (!preloader || preloader.classList.contains("is-done")) return;
    preloader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    window.dispatchEvent(new CustomEvent("portfolio:ready"));
  }

  document.body.classList.add("is-loading");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener("load", () => {
    window.setTimeout(finishLoader, prefersReduced ? 80 : 1100);
  });
  // Safety fallback in case external fonts/CDN delay load event
  window.setTimeout(finishLoader, 1900);

  // 2. Sticky Navbar, Scroll Progress & Active Section Spy
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  function updateScrollState() {
    const scrollY = window.scrollY;
    if (navbar) {
      navbar.classList.toggle("scrolled", scrollY > 24);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      scrollProgress.style.width = `${pct.toFixed(1)}%`;
    }

    let currentId = sections[0]?.id || "home";
    const offset = 140;
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop - offset) {
        currentId = sec.id;
      }
    });
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
      currentId = sections[sections.length - 1]?.id || currentId;
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", target === currentId);
    });
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  // 3. Mobile Navigation Drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerClose = document.getElementById("drawerClose");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("modal-open", open);
  }

  menuToggle?.addEventListener("click", () => setDrawerOpen(true));
  drawerClose?.addEventListener("click", () => setDrawerOpen(false));
  drawerBackdrop?.addEventListener("click", () => setDrawerOpen(false));
  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  // 4. Interactive Skills Filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible");
          card.querySelectorAll(".skill-meter").forEach((meter) => {
            const fill = meter.querySelector(".skill-fill");
            if (fill) {
              fill.style.width = `${meter.dataset.level || "80"}%`;
            }
          });
        }
      });
    });
  });

  // 5. Featured Project Interactive Preview Tabs
  const previewTabs = document.querySelectorAll(".preview-tab");
  const previewPanels = document.querySelectorAll(".preview-panel");

  previewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.preview;
      previewTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      previewPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.panel === target);
      });
    });
  });

  // 5b. 3D Rotating Featured Project Showcase Orbit Toggle
  const projectStage = document.getElementById("project3dStage");
  const rotateToggleBtn = document.getElementById("projectRotateToggle");
  if (projectStage && rotateToggleBtn) {
    let orbiting = !prefersReduced;
    function syncOrbitState() {
      projectStage.classList.toggle("is-orbiting", orbiting);
      rotateToggleBtn.setAttribute("aria-pressed", String(orbiting));
      const label = rotateToggleBtn.querySelector("span:last-child");
      if (label) {
        label.textContent = orbiting ? "3D Orbit: ON" : "3D Orbit: OFF";
      }
    }
    syncOrbitState();
    rotateToggleBtn.addEventListener("click", () => {
      orbiting = !orbiting;
      syncOrbitState();
    });
  }

  // 5c. Interactive 3D Workspace File Tabs
  const wsTabs = document.querySelectorAll(".ws-tab");
  const wsPanels = document.querySelectorAll(".ws-code-panel");
  const wsFilePath = document.getElementById("wsFilePath");
  const wsLangBadge = document.getElementById("wsLangBadge");
  const wsMeta = {
    classifier: { path: "ai/classifier.py", lang: "Python" },
    queries: { path: "sql/schema.sql", lang: "SQLite" },
    linux: { path: "ops/system.sh", lang: "Linux" }
  };

  wsTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.ws;
      wsTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      wsPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.wsPanel === target);
      });
      if (target && wsMeta[target]) {
        if (wsFilePath) wsFilePath.textContent = wsMeta[target].path;
        if (wsLangBadge) wsLangBadge.textContent = wsMeta[target].lang;
      }
    });
  });

  // 6. Resume Links (close mobile drawer after triggering direct PDF download)
  document.querySelectorAll(".js-resume-link").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerOpen(false);
    }
  });

  // 7. Dynamic Footer Year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
