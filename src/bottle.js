import * as THREE from 'three';

/**
 * Pump-dispenser bottle — wide, squat, angled like the reference PDF.
 */
export function initBottleScene(canvasEl) {

  // Version marker — check your browser console. If you don't see this
  // log line when the page loads, the file you're running is NOT this
  // one, and no amount of editing here will change what you see.
  console.log('[bottleScene] v4 loaded — flat-sided body profile');

  /* ─── Renderer ─── */
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();

  /* ─── Camera ─── */
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  /* ─── Lights ─── */
  scene.add(new THREE.AmbientLight(0xffffff, 1.2));

  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.position.set(4, 6, 5);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xebe0ff, 1.5);
  fill.position.set(-5, 2, 4);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffffff, 2.0);
  rim.position.set(-2, -3, -5);
  scene.add(rim);

  /* ─── Materials ─── */
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x5a31cc,
    metalness: 0.1,
    roughness: 0.25,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
  });

  const pumpMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdfdfd,
    metalness: 0.05,
    roughness: 0.40,
    clearcoat: 0.1,
  });

  /* ─── Label texture ─── */
  function buildLabel() {
    const W = 1024, H = 1024;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');

    g.clearRect(0, 0, W, H);
    // "bolly" — large italic, positioned so it faces front at rotation.y = 0
    g.font = 'italic 900 220px Arial, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    // Place text at center of texture (UV x=0.5 = front of cylinder)
    g.fillText('bolly', W / 2, 460);

    // "Clarify"
    g.font = '600 62px Arial, sans-serif';
    g.fillText('Clarify', W / 2, 590);

    // "Shampoo"
    g.font = '400 50px Arial, sans-serif';
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.fillText('Shampoo', W / 2, 655);

    // Fine print
    g.font = '300 22px Arial, sans-serif';
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillText('Gentle Formula • 250 ml', W / 2, 740);

    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  const labelMat = new THREE.MeshPhysicalMaterial({
    map: buildLabel(),
    transparent: true,
    roughness: 0.25,
    metalness: 0.1,
    clearcoat: 0.5,
  });

  /* ─── Bottle body (LatheGeometry) ───
     Deliberately can-like: a large constant-radius straight wall
     dominates the profile, with only a short rounded corner at the
     bottom and a compact shoulder/neck at the top — matching the
     squat, flat-sided silhouette in the reference image. */
  const pts = [
    [0.000, -1.750],
    [1.550, -1.750],
    [1.720, -1.720],   // rounded bottom corner (quarter-circle, r=0.3)
    [1.850, -1.630],
    [1.920, -1.480],
    [1.930, -1.300],
    [1.930, 0.950],    // long straight vertical wall (dominant feature)
    [1.870, 1.130],    // shoulder curve, compressed into a shorter span
    [1.600, 1.320],
    [1.150, 1.470],
    [0.700, 1.570],
    [0.520, 1.650],
    [0.520, 1.900],    // short straight neck
    [0.280, 1.950],
    [0.000, 1.970],
  ].map(([r, y]) => new THREE.Vector2(r, y));

  const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), bodyMat);

  /* ─── Label wrap ─── */
  const labelArc = THREE.MathUtils.degToRad(100);       // how much of the bottle the label covers
  const labelThetaStart = -labelArc / 2;                  // centers the arc on +Z (facing the camera)
  const lblGeom = new THREE.CylinderGeometry(
    1.95, 1.95, 2.2, 48, 1, true, labelThetaStart, labelArc
  );
  const lblMesh = new THREE.Mesh(lblGeom, labelMat);
  lblMesh.position.y = -0.35;

  /* ─── Pump assembly ───
     Sized smaller and closer to the neck than before — the previous
     version was tall enough that the bottle's slight tilt/roll made
     it visually drift off to one side. Keeping it compact keeps it
     reading as centered, matching the reference. */
  // Collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.25, 32), pumpMat);
  collar.position.y = 2.095;

  // Stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.30, 32), pumpMat);
  stem.position.y = 2.37;

  // Head — flattened block rather than a cylinder, closer to the
  // squarish trigger-top shape in the reference image
  const headBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.45), pumpMat);
  headBase.position.y = 2.68;

  // Nozzle arm (horizontal cylinder) — points left, as in the reference image
  const nozzleArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.75, 20),
    pumpMat
  );
  nozzleArm.rotation.z = Math.PI / 2;
  nozzleArm.position.set(-0.75, 2.65, 0);

  // Nozzle tip
  const nozzleTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.055, 0.12, 16),
    pumpMat
  );
  nozzleTip.rotation.z = Math.PI / 2;
  nozzleTip.position.set(-1.175, 2.65, 0);

  /* ─── Assemble ─── */
  const bottle = new THREE.Group();
  bottle.add(bodyMesh, lblMesh, collar, stem, headBase, nozzleArm, nozzleTip);
  // Initial rotation: Y=0 means UV center (bolly text) faces camera
  bottle.rotation.set(0.22, 0.0, -0.08);
  bottle.position.set(0, -0.5, 0);
  scene.add(bottle);

  /* ─── Resize ─── */
  function resize() {
    const w = canvasEl.clientWidth || canvasEl.parentElement.clientWidth;
    const h = canvasEl.clientHeight || canvasEl.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvasEl.parentElement);

  /* ─── Drag-to-rotate ─── */
  let drag = false, px = 0, py = 0, vx = 0, vy = 0, autoRotate = true, timer;

  canvasEl.addEventListener('pointerdown', e => {
    drag = true; autoRotate = false;
    px = e.clientX; py = e.clientY; vx = 0; vy = 0;
    clearTimeout(timer);
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    vx += (e.clientX - px) * 0.006;
    vy += (e.clientY - py) * 0.006;
    px = e.clientX; py = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    drag = false;
    timer = setTimeout(() => { autoRotate = true; }, 2500);
  });

  /* ─── Animate ─── */
  const clock = new THREE.Clock();
  let raf;

  function animate() {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (drag) {
      bottle.rotation.y += vx;
      bottle.rotation.x += vy;
      vx *= 0.5; vy *= 0.5;
    } else if (autoRotate) {
      // Slowly oscillate around the front face (Y=0) so bolly text stays visible
      bottle.rotation.y += (Math.sin(t * 0.4) * 0.25 - bottle.rotation.y) * 0.02;
      bottle.rotation.x += (0.22 + Math.cos(t * 0.3) * 0.04 - bottle.rotation.x) * 0.03;
    }

    bottle.position.y = -0.5 + Math.sin(t * 1.5) * 0.05;
    renderer.render(scene, camera);
  }
  animate();

  return { bottle, dispose() { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } };
}