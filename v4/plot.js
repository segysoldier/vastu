/**
 * Plot: a house plot on a stone plinth, cut into the nine zones a Vaastu
 * reading uses. North is the far right edge, marked by a dotted guide. At rest
 * the plot steps down from the south-west, kept heaviest, to the north-east,
 * kept open and low, and the north-east's edge is the bright one. On first
 * view the zones rise out of the plinth once, from the north-east outwards.
 * The pointer picks a zone: it lifts and its neighbours follow less, staggered
 * out from it on the 700ms lift curve. The slider is the lift.
 *
 * The pattern: discrete items (Riffle), hit-tested on each zone's own rest
 * top (rule 01), with a stagger by distance (rule 02).
 */
const {
  Cam, facing, fit, prism, proj, rings, unproj, tween, tset, tval, tdone,
  flatDot, mk, open, place, pointer, put, register, disposer, solid,
} = HL;

const N = 3, CELL = 36, FOOT = 31, PAD = 7, PB = 6, EXT = N * CELL, STEP = 45, NE = 2;
/** k = j * 3 + i: i runs west to east, j runs north to south. Each zone's rest height. */
const ZONES = [
  ["north-west", 9], ["north", 5], ["north-east", 2],
  ["west", 13], ["centre", 3], ["east", 5],
  ["south-west", 22], ["south", 15], ["south-east", 9],
];
/** The share of the lift a zone takes at 0, 1 and 2 cells from the one picked. */
const FALL = [1, 0.34, 0.1];
const cheb = (a, b) => Math.max(Math.abs(a.i - b.i), Math.abs(a.j - b.j));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;

  // Fitted to the highest pose (the south-west lifted at full intensity) and the north guide.
  const C = Cam(45, 0.5, 1.88);
  fit(C, [[-PAD, -PAD, -PB], [EXT + PAD, EXT + PAD, -PB], [EXT + PAD, -PAD, -PB], [-PAD, EXT + PAD, -PB],
    [0, EXT, 22 + 26], [EXT / 2, -PAD - 20, 0]], 200, 168);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  // North: a dotted guide off the far right edge, painted first so the plinth covers its foot.
  mk("path", { d: open([P(EXT / 2, -PAD, 0), P(EXT / 2, -PAD - 16, 0)]), class: "nf dash sil" }, g);
  place(flatDot(g, C, 1.3, "dot m"), P(EXT / 2, -PAD - 19.5, 0));
  const [pr, pi] = rings(-PAD, -PAD, EXT + PAD, EXT + PAD, 10, 2.2);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  // Diagonal by diagonal from the north-west corner, so appending is painting back to front.
  const settle = document.visibilityState === "visible";
  const zones = [];
  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const k = j * N + i, h0 = ZONES[k][1];
    const x0 = i * CELL + (CELL - FOOT) / 2, y0 = j * CELL + (CELL - FOOT) / 2;
    const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 3.4, 1.2);
    zones[k] = { i, j, h0, ring, inner, z: tween(settle ? 0.6 : h0), el: solid(g), drawn: NaN };
  }
  zones[NE].el.sil.classList.add("hi");

  // The one entrance: the zones rise to their rest heights, spreading out from the north-east.
  if (settle) {
    const now = performance.now();
    zones.forEach((zn) => tset(zn.z, zn.h0, now, 120 + cheb(zn, zones[NE]) * 90));
  }

  function draw(zn, now) {
    const h = Math.max(0.6, tval(zn.z, now));
    if (h === zn.drawn) return;
    zn.drawn = h;
    put(zn.el, prism(P, front, zn.ring, zn.inner, 0, h));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    zones.forEach((zn) => { draw(zn, now); if (!tdone(zn.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  /** The zone under a screen point, tested on each zone's own rest top, never on what is drawn now. */
  function hit([sx, sy]) {
    let best = -1, bd = Infinity;
    zones.forEach((zn, k) => {
      const [x, y] = unproj(C, sx, sy, zn.h0);
      const d = Math.max(Math.abs(x - (zn.i + 0.5) * CELL), Math.abs(y - (zn.j + 0.5) * CELL));
      if (d <= CELL / 2 && d < bd) { bd = d; best = k; }
    });
    if (best >= 0) return best;
    // On a side face, or between tops at different heights: the cell under the pointer on the ground, which never moves.
    const [gx, gy] = unproj(C, sx, sy, 0);
    if (gx < -PAD || gy < -PAD || gx > EXT + PAD || gy > EXT + PAD) return -1;
    const ci = Math.min(N - 1, Math.max(0, Math.floor(gx / CELL))), cj = Math.min(N - 1, Math.max(0, Math.floor(gy / CELL)));
    return cj * N + ci;
  }

  /** Picks zone a (-1 puts the plot back to rest). The stagger spreads out from the zone picked, or the one let go. */
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = zones[a >= 0 ? a : act >= 0 ? act : NE];
    act = a;
    zones.forEach((zn, k) => {
      const to = a < 0 ? zn.h0 : zn.h0 + lift * FALL[cheb(zn, zones[a])];
      tset(zn.z, to, now, cheb(zn, from) * STEP);
      zn.el.sil.classList.toggle("hi", a < 0 ? k === NE : k === a);
    });
    read.textContent = a < 0 ? "rest" : ZONES[a][0];
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = v; if (act >= 0) setActive(act, true); },
    pick: (k) => setActive(k),
    destroy: bag.dispose,
  };
}

hairline({
  name: "plot",
  means: "A house plot in nine Vaastu zones, stepping down from a heavy south-west to an open north-east. The zone you point to lifts.",
  rules: [1, 2, 5, 9],
  range: [8, 16, 26],
  tour: [[295, 150], [202, 160], [104, 128], null],
  mount,
});
