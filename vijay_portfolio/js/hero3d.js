/**
 * Interactive 3D Particle Sphere in Hero Section (Three.js)
 * Features a Fibonacci-distributed neon particle sphere with harmonic surface waves,
 * subtle inner wireframe core, orbital ring, and mouse-reactive 3D rotation.
 */
(function initHero3DSphere() {
  const canvas = document.getElementById("hero3dCanvas");
  if (!canvas) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.THREE === "undefined") {
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (_err) {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 7.4;

  const isMobile = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.4 : 2));

  const sphereGroup = new THREE.Group();
  scene.add(sphereGroup);

  // Interactive 3D Fibonacci Particle Sphere
  const particleCount = isMobile ? 420 : 960;
  const radius = isMobile ? 1.85 : 2.15;
  const positions = new Float32Array(particleCount * 3);
  const basePositions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const colorCyan = new THREE.Color(0x22d3ee);
  const colorBlue = new THREE.Color(0xd4d4d8);
  const colorPurple = new THREE.Color(0xff7a2f);
  const tempColor = new THREE.Color();

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < particleCount; i += 1) {
    const y = 1 - (i / (particleCount - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;

    const nx = Math.cos(theta) * r;
    const nz = Math.sin(theta) * r;
    const ny = y;

    const px = nx * radius;
    const py = ny * radius;
    const pz = nz * radius;

    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;

    basePositions[i * 3] = nx;
    basePositions[i * 3 + 1] = ny;
    basePositions[i * 3 + 2] = nz;

    const t = (ny + 1) * 0.5;
    if (t < 0.5) {
      tempColor.lerpColors(colorPurple, colorBlue, t * 2);
    } else {
      tempColor.lerpColors(colorBlue, colorCyan, (t - 0.5) * 2);
    }
    colors[i * 3] = tempColor.r;
    colors[i * 3 + 1] = tempColor.g;
    colors[i * 3 + 2] = tempColor.b;
  }

  const sphereGeo = new THREE.BufferGeometry();
  sphereGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  sphereGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const sphereMat = new THREE.PointsMaterial({
    size: isMobile ? 0.05 : 0.048,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particleSphere = new THREE.Points(sphereGeo, sphereMat);
  sphereGroup.add(particleSphere);

  // Subtle Inner Geometric Core
  const coreGeo = new THREE.IcosahedronGeometry(1.18, 1);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xff7a2f,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  sphereGroup.add(coreMesh);

  // Equatorial Orbital Ring
  const orbitGeo = new THREE.TorusGeometry(radius + 0.42, 0.012, 10, 110);
  const orbitMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.28
  });
  const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
  orbitRing.rotation.x = Math.PI * 0.36;
  orbitRing.rotation.y = Math.PI * 0.14;
  sphereGroup.add(orbitRing);

  let targetRotX = 0;
  let targetRotY = 0;
  let pointerInfluence = 0;

  if (!isMobile) {
    window.addEventListener(
      "mousemove",
      (e) => {
        targetRotY = (e.clientX / window.innerWidth - 0.5) * 0.85;
        targetRotX = (e.clientY / window.innerHeight - 0.5) * 0.55;
        pointerInfluence = 1;
      },
      { passive: true }
    );
  }

  function onResize() {
    const hero = canvas.parentElement;
    const w = hero ? hero.clientWidth : window.innerWidth;
    const h = hero ? hero.clientHeight : window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    const compact = window.innerWidth < 980;
    sphereGroup.position.set(compact ? 0 : 2.15, compact ? 0.3 : 0, 0);
  }

  window.addEventListener("resize", onResize);

  let rafId = null;
  let elapsed = 0;

  function animate() {
    elapsed += 0.018;

    const posAttr = sphereGeo.getAttribute("position");
    const arr = posAttr.array;
    const rippleAmp = 0.055 + pointerInfluence * 0.025;

    for (let i = 0; i < particleCount; i += 1) {
      const idx = i * 3;
      const nx = basePositions[idx];
      const ny = basePositions[idx + 1];
      const nz = basePositions[idx + 2];

      const wave = Math.sin(elapsed * 1.4 + nx * 3.2 + ny * 2.6 + nz * 2.1) * rippleAmp;
      const rNow = radius + wave;

      arr[idx] = nx * rNow;
      arr[idx + 1] = ny * rNow;
      arr[idx + 2] = nz * rNow;
    }
    posAttr.needsUpdate = true;
    pointerInfluence *= 0.96;

    particleSphere.rotation.y += 0.0024;
    coreMesh.rotation.y -= 0.0032;
    coreMesh.rotation.x += 0.0014;
    orbitRing.rotation.z += 0.0028;

    sphereGroup.rotation.y += (targetRotY - sphereGroup.rotation.y) * 0.045;
    sphereGroup.rotation.x += (targetRotX - sphereGroup.rotation.x) * 0.045;

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(animate);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = window.requestAnimationFrame(animate);
    }
  });

  onResize();
  animate();
})();
