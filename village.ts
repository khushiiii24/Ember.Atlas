import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const PI = Math.PI,
  snow = "#f8fcff",
  navy = "#102958",
  cobalt = "#144fc4",
  scarlet = "#ed452b",
  coal = "#172446";
type Parent = T.Object3D;
function group(p: Parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
function mesh(
  p: Parent,
  geo: T.BufferGeometry,
  c: string,
  x: number,
  y: number,
  z: number,
) {
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color: c, roughness: 0.83 }),
  );
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
function ball(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  a: number,
  b = a,
  d = a,
) {
  const m = mesh(
    p,
    new T.SphereGeometry(1, a > 0.8 ? 40 : 16, a > 0.8 ? 28 : 12),
    c,
    x,
    y,
    z,
  );
  m.scale.set(a, b, d);
  return m;
}
function box(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0.045,
) {
  return mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
}
function tube(p: Parent, c: string, r: number, pts: number[][]) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))),
      18,
      r,
      8,
      false,
    ),
    c,
    0,
    0,
    0,
  );
}
function shade(
  p: Parent,
  x: number,
  z: number,
  w: number,
  d: number,
  opacity = 0.54,
  y = 0,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!,
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#305189");
  grad.addColorStop(0.48, "#598ccdaa");
  grad.addColorStop(1, "#598ccd00");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const plane = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map,
      opacity,
      transparent: true,
      depthWrite: false,
    }),
  );
  plane.rotation.x = -PI / 2;
  plane.position.set(x, y, z);
  p.add(plane);
}
function pine(p: Parent, x: number, z: number, k: number) {
  const g = group(p, x, 0, z);
  g.scale.setScalar(k);
  shade(g, 0, 0, 3.5, 2.7);
  box(g, "#855041", 0, 0.38, 0, 0.27, 0.8, 0.27);
  for (let i = 0; i < 4; i++) {
    const r = 1.05 - i * 0.18;
    mesh(
      g,
      new T.ConeGeometry(r, 1.65, 12),
      i % 2 ? "#163a78" : "#102958",
      0,
      1.36 + i * 0.65,
      0,
    );
    mesh(
      g,
      new T.ConeGeometry(r * 0.98, 1.65, 12),
      snow,
      0,
      1.56 + i * 0.65,
      0,
    );
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 5;
      ball(
        g,
        snow,
        r * 0.8 * Math.cos(a),
        0.82 + i * 0.65 + 0.04 * Math.cos(7 * j),
        r * 0.8 * Math.sin(a),
        r * 0.29,
        0.135,
        r * 0.29,
      );
    }
  }
}
function igloo(p: Parent) {
  const g = group(p, 2.55, 0, -1.42);
  g.rotation.y = -0.435;
  shade(g, 0, 0, 6, 6);
  const radius = 2.02;
  mesh(
    g,
    new T.SphereGeometry(1.96, 48, 24, 0, 2 * PI, 0, PI / 2),
    "#91b5d6",
    0,
    0,
    0,
  );
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.5) * PI) / 15,
      r = radius * Math.cos(a),
      count = Math.max(6, Math.round((2 * PI * r) / 0.8));
    for (let j = 0; j < count; j++) {
      const angle = ((j + (i % 2) * 0.5) * PI * 2) / count;
      const tile = group(
        g,
        Math.sin(angle) * r,
        Math.sin(a) * radius,
        Math.cos(angle) * r,
      );
      tile.rotation.y = angle;
      const brick = box(
        tile,
        (i + j) % 3 ? "#e4f6ff" : "#d5efff",
        0,
        0,
        0,
        2 * r * Math.tan(PI / count) - 0.016,
        0.41,
        0.23,
        0.055,
      );
      brick.rotation.x = -a;
    }
  }
  ball(g, snow, 0, 2.02, 0, 0.42, 0.15, 0.42);
  const porch = group(g, 0, 0.02, 2.05);
  for (const sign of [-1, 1])
    for (let i = 0; i < 2; i++)
      box(porch, "#e3f7ff", sign * 0.7, 0.18 + i * 0.35, 0, 0.32, 0.34, 1.46);
  for (let j = 0; j < 9; j++) {
    const a = ((j + 0.5) * PI) / 9;
    box(
      porch,
      "#eefaff",
      0.7 * Math.cos(a),
      0.68 + 0.7 * Math.sin(a),
      0,
      0.32,
      0.244,
      1.46,
    ).rotation.z = a;
  }
  const glow = "#ffab39";
  for (const part of [
    box(porch, glow, 0, 0.33, 0.52, 1.12, 0.7, 0.07),
    ball(porch, glow, 0, 0.66, 0.52, 0.56, 0.56, 0.04),
  ]) {
    part.material.emissive.set("#ff8a16");
    part.material.emissiveIntensity = 0.85;
  }
  const fire = new T.PointLight("#ff9335", 4, 2.5);
  fire.position.set(0, 0.59, 1);
  porch.add(fire);
  for (let j = 0; j < 14; j++) {
    const a = ((j + 0.5) * PI) / 14;
    const bulb = ball(
      porch,
      j % 3 ? "#ffda75" : scarlet,
      0.87 * Math.cos(a),
      0.64 + 0.87 * Math.sin(a),
      0.745,
      0.049,
    );
    bulb.material.emissive.set(j % 3 ? "#ffac21" : "#ee3418");
  }
}
function snowman(p: Parent) {
  const g = group(p, -1.38, 0, 0.32);
  g.scale.setScalar(1.12);
  g.rotation.y = -0.21;
  shade(g, 0.28, 0.07, 5.5, 3.7, 0.58);
  shade(g, 0, 0.22, 3.6, 3.1, 0.85);
  ball(g, snow, 0, 1.18, 0, 1.38, 1.45, 1.3);
  const head = group(g, 0, 3.04, 0);
  ball(head, snow, 0, 0, 0, 1.18, 1.045, 1.12);
  for (const side of [-1, 1]) {
    ball(head, coal, 0.407 * side, 0.055, 1.044, 0.098, 0.124, 0.065);
    ball(head, "#ffffff", 0.407 * side - 0.026, 0.098, 1.103, 0.025);
    ball(
      head,
      "#ffaba0",
      0.68 * side,
      -0.134,
      0.898,
      0.168,
      0.089,
      0.037,
    ).rotation.y = side * 0.6;
    const arm = group(g, side * 1.03, 1.68, 0);
    arm.scale.x = side;
    const high = side < 0 ? 0.84 : 0.56;
    tube(arm, "#603931", 0.079, [
      [0, 0, 0],
      [0.39, 0.22, 0],
      [0.82, high, 0],
    ]);
    tube(arm, "#603931", 0.053, [
      [0.51, high * 0.52, 0],
      [0.58, high * 0.86, 0],
      [0.54, high + 0.05, 0],
    ]);
    tube(arm, "#603931", 0.052, [
      [0.61, high * 0.68, 0],
      [0.89, high * 0.7, 0],
      [1.04, high * 0.8, 0],
    ]);
  }
  tube(head, coal, 0.031, [
    [-0.38, -0.255, 1.025],
    [-0.2, -0.365, 1.036],
    [0, -0.394, 1.041],
    [0.2, -0.365, 1.036],
    [0.38, -0.255, 1.025],
  ]);
  const nose = mesh(
    head,
    new T.ConeGeometry(0.143, 0.61, 32),
    "#ff791b",
    -0.109,
    -0.068,
    1.37,
  );
  nose.rotation.order = "YXZ";
  nose.rotation.y = -0.36;
  nose.rotation.x = 1.62;
  for (let i = 0; i < 3; i++) {
    const h = 1.72 - i * 0.49;
    ball(
      g,
      coal,
      0,
      h,
      1.29 * Math.sqrt(1 - ((h - 1.18) / 1.45) ** 2),
      0.115,
      0.115,
      0.08,
    );
  }
  const scarf = group(g, 0, 2.185, 0);
  scarf.rotation.z = -0.07;
  for (let i = 0; i < 2; i++) {
    const tail = group(scarf, i ? 0.82 : 0.62, -0.52, 1.085 - i * 0.14);
    tail.rotation.z = i ? 0.52 : 0.19;
    tail.rotation.x = -0.25;
    const len = i ? 0.97 : 1.35;
    box(tail, scarlet, 0, 0, 0, 0.4, len, 0.175, 0.08);
    for (const shift of [0.18, 0.28])
      box(tail, "#ffb16c", 0, -len / 2 + shift, 0.01, 0.404, 0.048, 0.18, 0.02);
    for (let k = -2; k <= 2; k++)
      ball(tail, scarlet, k * 0.074, -len / 2 - 0.03, 0, 0.035, 0.11, 0.07);
  }
  for (let i = 0; i < 2; i++) {
    const ring = mesh(
      scarf,
      new T.TorusGeometry(0.949, 0.2, 20, 64),
      i ? "#fa5033" : "#db2b24",
      0,
      i * 0.116 - 0.075,
      0,
    );
    ring.rotation.x = PI / 2;
  }
  const hat = group(head, 0, 0.55, 0);
  hat.rotation.z = -0.135;
  ball(hat, cobalt, 0, 0.07, 0, 1.15, 1.024, 1.108);
  for (let n = 0; n < 60; n++) {
    const a = (n * Math.PI) / 30;
    const rib = ball(
      hat,
      cobalt,
      Math.sin(a) * 1.115,
      0,
      Math.cos(a) * 1.078,
      0.093,
      0.244,
      0.118,
    );
    rib.rotation.y = a;
  }
  ball(hat, cobalt, 0, 0, 0, 1.2, 0.24, 1.17);
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12;
    tube(
      hat,
      "#397bd3",
      0.022,
      [0.24, 0.45, 0.65, 0.88, 1.15].map((t) => [
        1.15 * Math.sin(a) * Math.cos(t),
        0.07 + 1.024 * Math.sin(t),
        1.108 * Math.cos(a) * Math.cos(t),
      ]),
    );
  }
  ball(hat, snow, 0, 1.26, 0, 0.326);
  for (let i = 0; i < 20; i++)
    ball(
      hat,
      snow,
      0.245 * Math.cos(i * 2.4),
      1.26 + 0.16 * Math.sin(i),
      0.245 * Math.sin(i * 2.4),
      0.103,
    );
  const patch = box(hat, "#ffe2a3", 0, 0.01, 1.206, 0.365, 0.299, 0.055, 0.04);
  for (let n = 0; n < 3; n++)
    box(hat, navy, 0, 0.01, 1.245, 0.024, 0.194, 0.018, 0.01).rotation.z =
      (n * PI) / 3;
  return head;
}
function van(p: Parent) {
  const g = group(p, 3.25, 0, 2.62);
  g.rotation.y = 0.49;
  g.scale.setScalar(0.768);
  shade(g, 0, 0, 5.6, 3.3, 0.8);
  box(g, navy, 0, 0.42, 0, 3.36, 0.29, 1.44);
  box(g, "#144fc4", -1.16, 0.84, 0, 1.23, 0.76, 1.47, 0.16);
  box(g, "#144fc4", -1.03, 1.39, 0, 0.94, 0.83, 1.4, 0.14);
  box(g, "#a6e3ff", -1.078, 1.393, 0, 0.685, 0.505, 1.427, 0.08);
  box(g, "#8ccaff", -1.51, 1.39, 0, 0.053, 0.51, 1.15, 0.024);
  box(g, snow, -1, 1.82, 0, 1.04, 0.133, 1.45, 0.07);
  box(g, "#e9f7ff", 0.648, 1.27, 0, 2.19, 1.64, 1.58, 0.128);
  box(g, "#144fc4", 0.648, 0.699, 0, 2.195, 0.235, 1.591);
  box(g, snow, 0.648, 2.09, 0, 2.19, 0.108, 1.58);
  box(g, navy, -1.78, 0.53, 0, 0.175, 0.187, 1.56);
  for (const side of [-1, 1]) {
    const light = ball(
      g,
      "#ffdc72",
      -1.777,
      0.834,
      side * 0.49,
      0.07,
      0.136,
      0.156,
    );
    light.material.emissive.set("#ffc037");
    for (const x of [-1.2, 1.13]) {
      const tire = mesh(
        g,
        new T.CylinderGeometry(0.38, 0.38, 0.24, 32),
        coal,
        x,
        0.38,
        side * 0.705,
      );
      tire.rotation.x = PI / 2;
      ball(g, "#598ccd", x, 0.38, side * 0.84, 0.218, 0.218, 0.043);
      ball(g, navy, x, 0.38, side * 0.878, 0.089, 0.089, 0.028);
    }
  }
  const logo = group(g, 0.645, 1.447, 0.808);
  for (const i of [-1, 1])
    ball(logo, scarlet, i * 0.127, 0.036, 0, 0.168, 0.268, 0.033).rotation.z =
      -i * 0.735;
  return g;
}
export function mount(
  canvas: HTMLCanvasElement,
  still: boolean,
  look: (i: number) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const adjust = () =>
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  const resize = new ResizeObserver(adjust);
  adjust();
  resize.observe(canvas);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5.5, 5.5, 6.6, -1.15, 0.1, 100);
  camera.position.set(0, 5.2, 22);
  camera.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight(0xf0faff, 0xa6c8c1, 1.86));
  const sun = new T.DirectionalLight(0xfff1d4, 2.07);
  sun.position.set(-7, 9, 4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xdef7ff, 1.42);
  rim.position.set(4, 6, -5);
  scene.add(rim);
  const world = group(scene);
  pine(world, 4.51, -2.97, 1.21);
  pine(world, 0.97, -3.51, 1.04);
  pine(world, 3.14, -4.95, 0.75);
  pine(world, -3.72, -2.8, 0.67);
  const shelter = group(world),
    donor = group(world);
  igloo(shelter);
  const head = snowman(donor),
    truck = van(world);
  const subjects = [donor, shelter, truck];
  const ray = new T.Raycaster();
  function hit(e: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      ),
      camera,
    );
    const intersection = ray
      .intersectObjects(
        subjects.filter((s) => s.visible),
        true,
      )
      .find(
        ({ object }) =>
          object instanceof T.Mesh &&
          !(object.geometry instanceof T.PlaneGeometry),
      );
    if (!intersection) return -1;
    let node = intersection.object;
    while (node.parent && node.parent !== world) node = node.parent;
    return subjects.findIndex((s) => s === node);
  }
  function choose(e: MouseEvent) {
    const i = hit(e);
    if (i >= 0) look(i === Number(canvas.dataset.focus) ? -1 : i);
  }
  function hover(e: PointerEvent) {
    if (e.pointerType === "mouse")
      canvas.style.cursor = hit(e) >= 0 ? "pointer" : "";
  }
  canvas.addEventListener("click", choose);
  canvas.addEventListener("pointermove", hover);
  for (const [x, z, r] of [
    [-3.28, 1.25, 0.3],
    [-3.68, 1.15, 0.14],
    [-2.86, 1.45, 0.191],
    [0.04, 1.13, 0.215],
    [0.36, 0.99, 0.127],
    [4.47, 0.05, 0.33],
  ]) {
    shade(world, x, z, 3 * r, 3 * r);
    ball(world, snow, x, r * 0.54, z, r);
  }
  let slowFrames = 0;
  let raf = 0,
    prev = 0,
    tx = 0,
    ty = 0,
    visible = true;
  function pointer(e: PointerEvent) {
    tx = (e.clientX / innerWidth - 0.5) * 0.16;
    ty = (e.clientY / innerHeight - 0.5) * 0.06;
  }
  const observer = new IntersectionObserver(
    ([e]) => (visible = e.isIntersecting),
  );
  observer.observe(canvas);
  let paused = false;
  const updates = new MutationObserver(() => {
    if (paused) draw(0);
  });
  updates.observe(canvas, {
    attributes: true,
    attributeFilter: ["data-focus"],
  });
  function draw(t: number) {
    if (!still && !paused) raf = requestAnimationFrame(draw);
    if (!visible || (t && t - prev < 40)) return;
    // Let the lightweight snow layer carry the animation on software renderers.
    if (prev && t - prev > 170 && ++slowFrames >= 4) {
      cancelAnimationFrame(raf);
      paused = true;
    }
    prev = t;
    const focus = Number(canvas.dataset.focus ?? -1);
    const [zoom, x, y] = [
      [1.08, -1.38, 0.14],
      [1.47, 2.55, -0.8],
      [2.08, 3.25, -2.32],
    ][focus] ?? [1, 0, 0];
    for (const child of world.children)
      child.visible = focus < 0 || child === subjects[focus];
    const ease = paused ? 1 : 0.23;
    camera.zoom += (zoom - camera.zoom) * ease;
    camera.position.x += (x - camera.position.x) * ease;
    camera.position.y += (5.2 + y - camera.position.y) * ease;
    camera.updateProjectionMatrix();
    world.rotation.y += (tx - world.rotation.y) * 0.075;
    head.rotation.z = still ? 0 : 0.041 * Math.sin(t * 0.0013);
    head.rotation.x += (ty - head.rotation.x) * 0.06;
    truck.position.x = 3.25 + (still ? 0 : 0.12 * Math.sin(t * 0.0009));
    renderer.render(scene, camera);
  }
  if (!still) window.addEventListener("pointermove", pointer);
  draw(0);
  return () => {
    resize.disconnect();
    canvas.removeEventListener("click", choose);
    canvas.removeEventListener("pointermove", hover);
    canvas.style.cursor = "";
    updates.disconnect();
    observer.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", pointer);
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    renderer.dispose();
  };
}
