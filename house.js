/* The 3D house in the first screen. Needs vendor/three.min.js.
   House.mount(box, onDone) returns { go(step), destroy() }, or null when the device has no WebGL.
   Steps: 0 walls rise, 1 compass finds north, 2 zones light up, 3 remedies drop in. */
window.House = (() => {
  const NORTH = 24;               // the plot is inclined: true north sits 24 degrees off the wall
  const WALL = 0.6;               // wall height
  const C = { ink: '#2b0a1c', white: '#ffffff', red: '#e0432b', sun: '#ffb938', teal: '#0b5d66', floor: '#f1d3b5' };
  const ZONES = ['#ff8f7a', '#ffd166', '#8fd3c1', '#8ec9e8', '#c3b5f2'];
  const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  // Walls on a 600 x 600 plan: x1, y1, x2, y2. Gaps between them are doors.
  const WALLS = [
    [130, 130, 285, 130], [325, 130, 470, 130], [470, 130, 470, 470], [130, 470, 470, 470], [130, 130, 130, 470],
    [240, 130, 240, 180], [240, 212, 240, 230], [130, 230, 240, 230],
    [370, 130, 370, 165], [370, 200, 370, 230], [370, 230, 470, 230],
    [130, 330, 250, 330], [290, 330, 290, 375], [290, 410, 290, 470],
    [360, 340, 470, 340], [360, 340, 360, 385], [360, 420, 360, 470],
  ];
  const at = (n) => (n - 300) / 100;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const back = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2); // overshoots a little, then settles

  function canvasTexture(T, size, paint) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    const draw = (...a) => { const g = c.getContext('2d'); g.clearRect(0, 0, size, size); paint(g, size, ...a); tex.needsUpdate = true; };
    return { tex, draw };
  }

  function paintDial(g, s) {
    const m = s / 2, R = s * 0.485;
    g.translate(m, m);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = s * 0.0022;
    g.beginPath(); g.arc(0, 0, R * 0.985, 0, 7); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 80; i++) {
      g.save(); g.rotate(i * Math.PI / 40);
      if (i % 5) { g.beginPath(); g.moveTo(0, -R * 0.965); g.lineTo(0, -R * 0.94); g.stroke(); }
      else {
        const d = DIRS[i / 5], big = i % 20 === 0;
        g.fillStyle = d === 'N' ? C.red : C.ink;
        g.font = `${big ? 800 : 500} ${s * (big ? 0.052 : 0.024)}px "Anek Latin", sans-serif`;
        g.fillText(d, 0, -R * 0.915);
      }
      g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  function paintZones(g, s, shown) {
    const m = s / 2, step = Math.PI / 8, north = NORTH * Math.PI / 180 - Math.PI / 2;
    for (let i = 0; i < 16; i++) {
      const t = clamp(shown - i); if (!t) break;
      g.globalAlpha = t; g.fillStyle = ZONES[i % 5];
      g.beginPath(); g.moveTo(m, m); g.arc(m, m, s * t, north + (i - 0.5) * step, north + (i + 0.5) * step); g.fill();
    }
    g.globalAlpha = 1;
  }

  function mount(box, onDone = () => {}) {
    const T = window.THREE;
    if (!T) return null;
    let gl;
    try { gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { return null; }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    gl.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    box.prepend(gl.domElement);
    gl.domElement.setAttribute('aria-hidden', 'true');

    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(26, 1, 1, 40);
    const house = new T.Group(); scene.add(house);
    const mat = (color, o = {}) => new T.MeshLambertMaterial({ color, ...o });
    const put = (mesh, x, y, z, parent = house) => { mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh; };
    // w, h, d in units; x and z on the 600 plan; y is the bottom of the box
    const block = (w, h, d, color, x, z, y = 0, parent = house) => put(new T.Mesh(new T.BoxGeometry(w, h, d), mat(color)), at(x), y + h / 2, at(z), parent);

    /* Light */
    scene.add(new T.HemisphereLight('#ffffff', '#ffe3cf', 2.1));
    const sun = new T.DirectionalLight('#fff1d6', 2.4);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 18 });
    scene.add(sun, sun.target);

    /* Compass */
    const dialPaint = canvasTexture(T, 1024, paintDial); dialPaint.draw();
    const dial = new T.Mesh(new T.CircleGeometry(2.95, 96), mat('#ffffff', { map: dialPaint.tex, transparent: true }));
    dial.rotation.x = -Math.PI / 2; dial.position.y = -0.1; dial.receiveShadow = true; house.add(dial);
    document.fonts?.load('800 40px "Anek Latin"').then(() => { dialPaint.draw(); wake(); }).catch(() => {});

    /* Floors */
    block(3.56, 0.1, 3.56, C.white, 300, 300, -0.1);
    const room = (x1, y1, x2, y2, color) => block((x2 - x1) / 100, 0.02, (y2 - y1) / 100, color, (x1 + x2) / 2, (y1 + y2) / 2);
    room(130, 130, 470, 470, C.floor).position.y = 0.004;
    room(130, 130, 240, 230, '#c9e6f2'); room(370, 130, 470, 230, '#ffe08f'); room(130, 330, 290, 470, '#ffcfc7'); room(360, 340, 470, 470, '#d3ecd6');

    /* Zones lie on the floor as one picture */
    const zonePaint = canvasTexture(T, 512, paintZones);
    const zones = new T.Mesh(new T.PlaneGeometry(3.34, 3.34), mat('#ffffff', { map: zonePaint.tex, transparent: true, depthWrite: false }));
    zones.rotation.x = -Math.PI / 2; zones.position.y = 0.032; zones.receiveShadow = true; house.add(zones);

    /* Walls: white sides, dark top, so it still reads as a plan */
    const side = mat(C.white), top = mat(C.ink);
    const walls = WALLS.map(([x1, y1, x2, y2]) => {
      const g = new T.BoxGeometry(Math.abs(x2 - x1) / 100 + 0.09, WALL, Math.abs(y2 - y1) / 100 + 0.09);
      g.translate(0, WALL / 2, 0); // grow from the floor, not from the middle
      return put(new T.Mesh(g, [side, side, top, side, side, side]), at((x1 + x2) / 2), 0.01, at((y1 + y2) / 2));
    });

    /* Furniture */
    const things = new T.Group(); house.add(things);
    const bed = new T.Group(); bed.position.set(at(200), 0, at(408)); things.add(bed);
    const b = (w, h, d, c, x, y, z) => put(new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)), x, y + h / 2, z, bed);
    b(0.82, 0.14, 0.62, C.white, 0, 0.02, 0); b(0.56, 0.05, 0.64, C.red, 0.13, 0.15, 0); b(0.07, 0.36, 0.64, C.ink, -0.43, 0.02, 0); b(0.16, 0.07, 0.24, '#ffe9e4', -0.27, 0.16, -0.15); b(0.16, 0.07, 0.24, '#ffe9e4', -0.27, 0.16, 0.15);
    block(0.32, 0.16, 0.78, C.teal, 188, 280, 0.02, things); block(0.1, 0.34, 0.78, C.teal, 174, 280, 0.02, things);
    block(0.9, 0.012, 0.66, '#fff6ea', 268, 280, 0.024, things); block(0.42, 0.15, 0.32, '#c98b5a', 268, 280, 0.03, things);
    block(0.24, 0.27, 1.0, C.white, 454, 407, 0.02, things); // kitchen counter: one plain block, no lines
    block(0.34, 0.2, 0.34, C.white, 440, 162, 0.02, things); block(0.22, 0.16, 0.22, C.sun, 440, 162, 0.22, things);
    const dome = put(new T.Mesh(new T.ConeGeometry(0.15, 0.22, 4), mat(C.red)), at(440), 0.49, at(162), things); dome.rotation.y = Math.PI / 4;
    block(0.34, 0.2, 0.62, C.white, 156, 172, 0.02, things); block(0.24, 0.02, 0.5, '#6fb9d6', 156, 172, 0.205, things);

    /* Remedies: [name, object, label height] */
    const cure = (name, x, y, z, lift) => { const g = new T.Group(); g.position.set(at(x), y, at(z)); g.userData.y = y; house.add(g); return { name, g, lift }; };
    const colour = cure('Colour', 136, 0.02, 281, 0.62);
    put(new T.Mesh(new T.BoxGeometry(0.03, WALL - 0.04, 0.9), mat(C.red)), 0.015, WALL / 2 - 0.02, 0, colour.g);
    const lamp = cure('Lamp', 420, 0.02, 284, 0.55);
    put(new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.06, 20), mat(C.ink)), 0, 0.03, 0, lamp.g);
    const salt = put(new T.Mesh(new T.IcosahedronGeometry(0.15, 0), mat('#ff8a3c', { emissive: '#ff6a1f', emissiveIntensity: 0.75, flatShading: true })), 0, 0.23, 0, lamp.g); salt.scale.y = 1.35;
    const glow = new T.PointLight('#ff9a4a', 0, 1.6, 1.6); glow.position.y = 0.35; lamp.g.add(glow);
    const crystal = cure('Crystal', 268, 0.19, 280, 0.5);
    put(new T.Mesh(new T.OctahedronGeometry(0.15, 0), mat('#7fe0ee', { emissive: '#3fb8cf', emissiveIntensity: 0.35, flatShading: true })), 0, 0.16, 0, crystal.g);
    const mirror = cure('Mirror', 186, 0.36, 235.5, 1);
    put(new T.Mesh(new T.TorusGeometry(0.15, 0.028, 10, 32), mat(C.sun)), 0, 0, 0.01, mirror.g);
    put(new T.Mesh(new T.CircleGeometry(0.15, 32), mat('#e8f7fb')), 0, 0, 0.012, mirror.g);
    const cures = [colour, lamp, crystal, mirror];
    const tags = [...cures.map((c) => c.name), 'Bed turned'].map((name) => {
      const s = document.createElement('span'); s.className = 'tag'; s.textContent = name; s.setAttribute('aria-hidden', 'true'); box.append(s); return s;
    });

    /* State: four numbers move from 0 to 1, everything on screen is drawn from them */
    const now = [0, 0, 0, 0], goal = [0, 0, 0, 0], time = [1.5, 1.7, 1.5, 1.6];
    let yaw = -0.62, yawGoal = yaw, held = null, raf = 0, last = 0, w = 0, h = 0, dead = false, seen = true;

    function pose() {
      const [a, n, z, c] = now;
      walls.forEach((m, i) => { m.scale.y = Math.max(0.001, back(clamp(a * 2.2 - i * 0.07))); });
      things.scale.setScalar(Math.max(0.001, out(clamp(a * 2.5 - 1.5))));
      dial.material.opacity = clamp(n * 3); dial.visible = n > 0;
      dial.rotation.z = -(NORTH - 200 * (1 - back(n))) * Math.PI / 180;
      zones.visible = z > 0; zones.material.opacity = 0.9 - 0.5 * c;
      if (pose.z !== z) { pose.z = z; zonePaint.draw(z * 17); }
      cures.forEach(({ g }, i) => { const t = clamp(c * 2.4 - i * 0.35); g.visible = t > 0; g.scale.setScalar(Math.max(0.001, back(t))); g.position.y = g.userData.y + 0.9 * (1 - out(t)); });
      glow.intensity = 2.2 * clamp(c * 2 - 1);
      bed.rotation.y = -Math.PI / 2 * out(clamp(c * 2 - 1));
      const day = (a * 0.4 + n + z + c) / 3.4, s = -0.95 + day * 1.5; // the sun travels from low in the east to high
      sun.position.set(-Math.sin(s) * 7, 3 + day * 4.5, 3.4 - day * 1.2);
      sun.color.set('#ffc69a').lerp(new T.Color('#fff6e6'), day);
      house.rotation.y = yaw;
    }

    const v = new T.Vector3();
    function labels() {
      const show = now[3] > 0.75;
      tags.forEach((tag, i) => {
        tag.classList.toggle('on', show);
        if (!show) return;
        const c = cures[i];
        if (c) c.g.getWorldPosition(v).setY(c.g.userData.y + c.lift); else bed.getWorldPosition(v).setY(0.45);
        v.project(cam);
        tag.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%, -100%)`;
      });
    }

    function frame(t) {
      raf = 0;
      if (dead) return;
      const dt = last ? Math.min(0.1, (t - last) / 1000) : 0.016; last = t;
      let moving = false, stepping = false;
      now.forEach((n, i) => {
        if (n === goal[i]) return;
        const d = dt / time[i] * (goal[i] < n ? 2.5 : 1); // going back is quicker
        now[i] = goal[i] > n ? Math.min(goal[i], n + d) : Math.max(goal[i], n - d);
        moving = stepping = true;
      });
      if (Math.abs(yawGoal - yaw) > 0.0005) { yaw += (yawGoal - yaw) * Math.min(1, dt * 7); moving = true; }
      pose(); gl.render(scene, cam); labels();
      if (stepping && now.every((n, i) => n === goal[i])) onDone();
      if (moving && seen) wake(); else last = 0; // nothing changes, so stop drawing and save battery
    }
    function wake() { if (!raf && !dead) raf = requestAnimationFrame(frame); }

    function size() {
      w = box.clientWidth; h = box.clientHeight;
      if (!w || !h) return;
      gl.setSize(w, h);
      cam.aspect = w / h;
      const far = 14.2 * Math.max(1, 1.16 / cam.aspect); // step back on narrow screens so the compass fits
      cam.position.set(0, far * 0.72, far * 0.7); cam.lookAt(0, -0.05, 0);
      cam.updateProjectionMatrix();
      wake();
    }
    const ro = new ResizeObserver(size); ro.observe(box);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(box);

    /* Drag sideways to turn the house */
    box.addEventListener('pointerdown', (e) => { held = e.clientX; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', (e) => { if (held === null) return; yawGoal += (e.clientX - held) * 0.008; held = e.clientX; wake(); });
    const drop = () => { held = null; };
    box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);

    size(); pose();
    return {
      go(step) { goal.forEach((_, i) => { goal[i] = i <= step ? 1 : 0; if (calm) now[i] = goal[i]; }); wake(); },
      destroy() {
        dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
        gl.dispose(); gl.forceContextLoss(); gl.domElement.remove(); tags.forEach((t) => t.remove());
      },
    };
  }
  return { mount };
})();
