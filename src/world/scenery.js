import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import fontData from "three/examples/fonts/helvetiker_bold.typeface.json";
import { zones, evaluationSteps } from "../content.js";

// All landscape, vehicle and architectural geometry is authored for Kai Loop Island.
export async function buildScenery({ scene, collider, mobile, reduceMotion }) {
  let seed = 4721;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const M = {},
    makeMat = (name, color, options = {}) =>
      (M[name] = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.86,
        flatShading: true,
        ...options,
      }));
  makeMat("cream", "#fff1cc");
  makeMat("white", "#fffbed");
  makeMat("sand", "#e4ca93");
  makeMat("sandSide", "#c6a675");
  makeMat("cliff", "#b3845c");
  makeMat("grass", "#a8bd71");
  makeMat("grassLight", "#b9c987");
  makeMat("pine", "#315d40");
  makeMat("leaf", "#668342");
  makeMat("leaf2", "#819645");
  makeMat("leafLight", "#a0ab54");
  makeMat("blue", "#456be1");
  makeMat("blueLight", "#84a8e8");
  makeMat("blueDark", "#284b89");
  makeMat("coral", "#dd6953");
  makeMat("orange", "#ee9d48");
  makeMat("lime", "#dbeb62");
  makeMat("wood", "#b88a54");
  makeMat("darkWood", "#6f5640");
  makeMat("black", "#243d35");
  makeMat("glass", "#86bbbf", { roughness: 0.2, metalness: 0.25 });
  makeMat("road", "#d3c199");
  makeMat("asphalt", "#737a65");
  makeMat("metal", "#90a091", { metalness: 0.25 });
  makeMat("pink", "#e69cae");
  makeMat("stone", "#929a75");
  makeMat("water", "#78b7b0", { roughness: 0.34, metalness: 0.06 });
  makeMat("waterLight", "#aad0c1", {
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const staticMeshes = [],
    dynamicRoots = [],
    animations = [],
    plants = new THREE.Group();
  scene.add(plants);
  const cube = new THREE.BoxGeometry(1, 1, 1),
    cylinder = new THREE.CylinderGeometry(1, 1, 1, 10),
    sphere = new THREE.IcosahedronGeometry(1, 1);
  function mesh(
    geometry,
    mat,
    x,
    y,
    z,
    sx = 1,
    sy = 1,
    sz = 1,
    parent = scene,
    batch = true,
  ) {
    const item = new THREE.Mesh(
      geometry,
      typeof mat === "string" ? M[mat] : mat,
    );
    item.position.set(x, y, z);
    item.scale.set(sx, sy, sz);
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item);
    if (batch) staticMeshes.push(item);
    return item;
  }
  const box = (x, y, z, w, h, d, mat, parent = scene, batch = true) =>
    mesh(cube, mat, x, y, z, w, h, d, parent, batch);
  const cyl = (x, y, z, r, h, mat, parent = scene, batch = true) =>
    mesh(cylinder, mat, x, y, z, r, h, r, parent, batch);
  const ball = (x, y, z, r, mat, parent = scene, batch = true) =>
    mesh(sphere, mat, x, y, z, r, r, r, parent, batch);
  function torus(x, y, z, r, t, mat, parent = scene, batch = true) {
    return mesh(
      new THREE.TorusGeometry(r, t, 7, 32),
      mat,
      x,
      y,
      z,
      1,
      1,
      1,
      parent,
      batch,
    );
  }
  function bar(a, b, width, mat, parent = scene, batch = true) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b),
      mid = start.clone().add(end).multiplyScalar(0.5);
    const item = box(
      mid.x,
      mid.y,
      mid.z,
      width,
      start.distanceTo(end),
      width,
      mat,
      parent,
      batch,
    );
    item.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      end.sub(start).normalize(),
    );
    return item;
  }
  function group(x = 0, y = 0, z = 0, parent = scene) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function dynamic(g) {
    dynamicRoots.push(g);
    g.traverse((o) => (o.userData.dynamic = true));
    return g;
  }
  const font = new FontLoader().parse(fontData);
  function text3d(text, x, y, z, size, mat, depth = 0.18, parent = scene) {
    return mesh(
      new TextGeometry(text, {
        font,
        size,
        depth,
        curveSegments: 3,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.025,
        bevelSegments: 1,
      }),
      mat,
      x,
      y,
      z,
      1,
      1,
      1,
      parent,
    );
  }
  function label(
    text,
    x,
    y,
    z,
    width = 7,
    bg = "#f6f2e8",
    fg = "#244630",
    sub = "",
    parent = scene,
  ) {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = sub ? 190 : 115;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.strokeStyle = fg;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(3, 3, c.width - 6, c.height - 6, 15);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fg;
    ctx.font = '600 47px "PingFang SC",sans-serif';
    ctx.fillText(text, 320, sub ? 65 : 58, 600);
    if (sub) {
      ctx.font = "500 21px sans-serif";
      ctx.fillText(sub, 320, 139, 580);
    }
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: texture, depthWrite: false, toneMapped: false, fog: false }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.set(width, (width * c.height) / c.width, 1);
    parent.add(sprite);
    return sprite;
  }
  function sign(text, x, z, options = {}) {
    const { width = 7, height = 3.3, bg, sub } = options;
    box(x, height / 2, z, 0.18, height, 0.18, "darkWood");
    box(x - width * 0.27, height / 2, z, 0.18, height, 0.18, "darkWood");
    label(
      text,
      x - width * 0.12,
      height + 0.5,
      z,
      width,
      bg || "#f6f2e8",
      "#244630",
      sub || "",
    );
  }
  function areaDisk(x, z, r, mat = "sand") {
    const d = cyl(x, 0.015, z, r, 0.08, mat);
    d.geometry = new THREE.CylinderGeometry(1, 1, 1, 48);
    return d;
  }
  function outlineShape(scale, y, depth, top, side) {
    const shape = new THREE.Shape();
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2,
        r = 1 + 0.036 * Math.sin(a * 5) + 0.025 * Math.cos(a * 9);
      const x = Math.cos(a) * 46 * r * scale,
        z = Math.sin(a) * 47 * r * scale;
      if (i === 0) shape.moveTo(x, z);
      else shape.lineTo(x, z);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.45,
      bevelThickness: 0.35,
      curveSegments: 1,
    });
    geo.rotateX(-Math.PI / 2);
    const item = new THREE.Mesh(geo, [M[top], M[side]]);
    // Extrusion bevel adds 0.35 above the nominal top; keep the drivable lawn at y=0.
    item.position.y = y - 0.35;
    item.receiveShadow = true;
    item.castShadow = true;
    scene.add(item);
    // Multi-material shore mesh stays separate from material batching.
    return item;
  }
  const water = mesh(new THREE.PlaneGeometry(500, 500), "water", 0, -3.6, 0);
  water.rotation.x = -Math.PI / 2;
  water.castShadow = false;
  outlineShape(1.025, -3.2, 1.2, "sand", "cliff");
  outlineShape(0.994, -1.8, 1.7, "sand", "sandSide");
  outlineShape(0.935, -0.08, 0.08, "grass", "grass");
  // Shallow-water halos and little wavelets around the shoreline.
  const rippleM = new THREE.MeshBasicMaterial({
    color: "#e5edce",
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const pts = [];
    for (let j = 0; j <= 128; j++) {
      const a = (j / 128) * Math.PI * 2,
        r = 1 + 0.035 * Math.sin(a * 5) + 0.025 * Math.cos(a * 9);
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * (48 + i * 1.7) * r,
          -3.53,
          Math.sin(a) * (49 + i * 1.7) * r,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const wave = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 128, 0.12 + i * 0.025, 3, false),
      rippleM,
    );
    scene.add(wave);
  }
  for (let i = 0; i < 95; i++) {
    const a = random() * Math.PI * 2,
      r = 57 + random() * 60,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const wave = box(
      x,
      -3.48,
      z,
      1.2 + random() * 2,
      0.015,
      0.055,
      "waterLight",
    );
    wave.rotation.y = random() * 0.4;
    wave.castShadow = false;
  }
  const roads = [];
  function path(points, width = 3.7, mat = "road", dashed = false) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(p[0], 0.095, p[1])),
    );
    roads.push({ curve, width });
    const pts = curve.getPoints(100),
      positions = [],
      indices = [];
    pts.forEach((p, i) => {
      const tangent = curve.getTangent(i / 100),
        right = new THREE.Vector3(-tangent.z, 0, tangent.x).multiplyScalar(
          width / 2,
        );
      positions.push(
        p.x + right.x,
        p.y,
        p.z + right.z,
        p.x - right.x,
        p.y,
        p.z - right.z,
      );
      if (i < 100) {
        const n = i * 2;
        indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
      }
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    mesh(geometry, mat, 0, 0, 0);
    if (dashed) {
      const length = curve.getLength();
      for (let l = 1; l < length; l += 3) {
        const t = l / length,
          p = curve.getPointAt(t),
          v = curve.getTangentAt(t);
        const mark = box(p.x, 0.14, p.z, 0.13, 0.02, 0.9, "cream");
        mark.rotation.y = Math.atan2(v.x, v.z);
      }
    }
    return curve;
  }
  path(
    [
      [0, 36],
      [0, 25],
      [-2, 17],
      [-13, 12],
      [-24, 8],
      [-26, 0],
      [-22, -12],
      [-10, -22],
      [4, -26],
      [13, -26],
    ],
    4.3,
    "road",
    true,
  );
  path(
    [
      [-3, 17],
      [10, 14],
      [20, 18],
      [31, 23],
    ],
    4.2,
    "road",
    true,
  );
  path(
    [
      [-3, 22],
      [-13, 27],
      [-29, 31],
      [-35, 22],
      [-29, 8],
    ],
    3.5,
    "road",
  );
  path(
    [
      [8, 15],
      [10, 4],
      [11, -5],
    ],
    4,
    "road",
    true,
  );
  path(
    [
      [26, 17],
      [35, 7],
      [36, -5],
    ],
    3.6,
    "road",
  );
  const trackCenter = { x: 22, z: -14 },
    rx = 14.5,
    rz = 10.5;
  const trackPoints = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    trackPoints.push([22 + Math.sin(a) * rx, -14 + Math.cos(a) * rz]);
  }
  path(trackPoints, 4.8, "asphalt", true);
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * Math.PI * 2;
    for (const side of [-1, 1]) {
      const x = 22 + Math.sin(a) * (rx + side * 2.6),
        z = -14 + Math.cos(a) * (rz + side * 2.6),
        curb = box(x, 0.19, z, 1, 0.18, 0.4, i % 2 ? "cream" : "coral");
      curb.rotation.y =
        Math.atan2(rx * Math.cos(a), -rz * Math.sin(a)) + Math.PI / 2;
    }
  }
  // START PLAZA — giant physical letters, benches, a loop sculpture and a tiny greeting bot.
  areaDisk(0, 17, 8.8, "sand");
  for (let x = -3; x <= 3; x++)
    for (let z = -2; z <= 2; z++)
      if ((x + z) % 2 === 0)
        box(x * 1.35, 0.07, 18 + z * 1.35, 1.28, 0.035, 1.28, "cream");
  text3d("KAI", -5.8, 0.15, 12, 4.1, "cream", 0.8);
  text3d("LOOP", -4.7, 0.17, 10, 1.35, "blue", 0.3);
  const loop = torus(5, 2.8, 11, 2, 0.55, "orange");
  loop.rotation.y = -0.25;
  box(5, 0.35, 11, 4.7, 0.55, 2.1, "cream");
  sign("你好，探索者！", -3, 23, {
    width: 6.5,
    height: 2.1,
    bg: "#e5f28b",
    sub: "WELCOME TO KAI LOOP ISLAND",
  });
  function bench(x, z, yaw = 0) {
    const g = group(x, 0, z);
    g.rotation.y = yaw;
    box(0, 0.8, 0, 2.6, 0.2, 0.7, "wood", g);
    box(0, 1.4, -0.28, 2.6, 0.6, 0.13, "wood", g);
    for (const q of [-1, 1]) {
      box(q, 0.4, 0, 0.16, 0.8, 0.55, "black", g);
      box(q, 1.1, -0.3, 0.15, 1.5, 0.15, "black", g);
    }
  }
  bench(7, 18, Math.PI / 2);
  bench(-8, 18, -Math.PI / 2);
  collider(7,18,.8,2.8);collider(-8,18,.8,2.8);
  // Match the separate K / AI letter groups instead of blocking the entire plaza.
  // The gap remains driveable and gives a clear, forgiving route out of spawn.
  collider(-4.5,12,3,1.4);collider(2.1,12,2.5,1.4);collider(5,11,4.7,2.1);
  function robot(x, z, mat = "blue", size = 1, parent = scene) {
    const g = group(x, 0, z, parent);
    g.scale.setScalar(size);
    box(0, 0.65, 0, 0.7, 0.7, 0.6, mat, g);
    box(0, 1.26, -0.06, 0.88, 0.63, 0.68, "cream", g);
    box(0, 1.28, -0.412, 0.64, 0.3, 0.025, "black", g);
    for (const k of [-1, 1]) {
      ball(k * 0.16, 1.31, -0.445, 0.055, "lime", g);
      box(k * 0.23, 0.15, 0, 0.19, 0.35, 0.27, "black", g);
      bar([k * 0.39, 0.94, 0], [k * 0.58, 0.65, -0.08], 0.13, mat, g);
    }
    cyl(0, 1.73, 0, 0.045, 0.32, "metal", g);
    ball(0, 1.93, 0, 0.09, "coral", g);
    return g;
  }
  const greeter = dynamic(robot(3, 21, "blue", 0.95));
  animations.push((t) => {
    greeter.rotation.y = Math.sin(t * 0.5) * 0.3;
    greeter.position.y = Math.sin(t * 2) * 0.06;
  });
  // Architectural primitives: low-poly gable roofs, windows, doors and hand-built street details.
  function roof(x, y, z, w, h, d, mat, parent = scene) {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(0, h);
    shape.lineTo(w / 2, 0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: false,
      steps: 1,
    });
    geo.translate(0, 0, -d / 2);
    return mesh(geo, mat, x, y, z, 1, 1, 1, parent);
  }
  function windowPane(x, y, z, w = 1.3, h = 1.4, parent = scene) {
    box(x, y, z, w + 0.18, h + 0.18, 0.16, "cream", parent);
    box(x, y, z + 0.09, w, h, 0.07, "blueDark", parent);
    box(x, y, z + 0.15, 0.055, h, 0.02, "cream", parent);
    box(x, y, z + 0.16, w, 0.05, 0.025, "cream", parent);
  }
  function planter(x, z, w = 1.5) {
    box(x, 0.25, z, w, 0.5, 0.75, "coral");
    for (let j = 0; j < 3; j++)
      ball(x + ((j - 1) * w) / 3, 0.6, z, 0.34, "leafLight");
  }
  function lamp(x, z) {
    cyl(x, 1.9, z, 0.09, 3.8, "black");
    bar([x, 3.7, z], [x + 0.6, 4, z], 0.12, "black");
    cyl(x + 0.6, 3.95, z, 0.36, 0.16, "black");
    ball(x + 0.6, 3.8, z, 0.18, "cream");
  }
  function fence(x, z, length, yaw = 0) {
    const g = group(x, 0, z);
    g.rotation.y = yaw;
    for (let k = 0; k <= length; k += 1.8)
      box(k, 1, 0, 0.13, 2, 0.13, "cream", g);
    box(length / 2, 0.72, 0, length, 0.12, 0.1, "cream", g);
    box(length / 2, 1.5, 0, length, 0.12, 0.1, "cream", g);
  }
  // HARNESS WORKSHOP — open loading bay, conveyor, modular machinery, solar roof.
  areaDisk(-25, 1, 10, "sand");
  const workshop = group(-26, 0, -2);
  box(0, 1.65, 0, 10, 3.3, 6, "cream", workshop);
  box(0, 0.25, 0, 10.5, 0.5, 6.5, "blueDark", workshop);
  roof(0, 3.3, 0, 10.8, 2, 6.8, "coral", workshop);
  box(0, 3.3, 3.45, 11, 0.25, 0.23, "wood", workshop);
  box(1, 1.5, 3.06, 4.3, 2.7, 0.07, "black", workshop);
  for (let i = -1; i <= 1; i++)
    box(1 + i * 1.2, 2.85, 3.15, 1.1, 0.12, 0.08, "metal", workshop);
  windowPane(-3, 1.8, 3.12, 1.7, 1.5, workshop);
  box(4, 1.5, 3.11, 0.8, 2.5, 0.13, "blue", workshop);
  box(4.22, 1.5, 3.2, 0.1, 0.1, 0.05, "lime", workshop);
  for (let i = 0; i < 4; i++) {
    const panel = box(
      -3.7 + i * 2.25,
      4.23,
      1.8,
      1.75,
      0.08,
      1.7,
      "blueDark",
      workshop,
    );
    panel.rotation.x = 0.35;
    for (let j = 0; j < 3; j++) {
      const line = box(
        -3.7 + i * 2.25,
        4.32 + j * 0.08,
        1.4 + j * 0.45,
        1.6,
        0.02,
        0.03,
        "blueLight",
        workshop,
      );
      line.rotation.x = 0.35;
    }
  }
  box(-4.2, 4.7, -1, 0.7, 3, 0.8, "blueDark", workshop);
  box(-4.2, 6.2, -1, 1, 0.2, 1, "cream", workshop);
  label("交付工坊", -26, 7, -3, 8, "#e6ef99", "#2a503a", "HARNESS WORKSHOP");
  collider(-26, -2, 10, 6);
  // Working conveyor in front, physically clear of the visitor interaction point.
  box(-21, 0.65, 5.5, 3.7, 0.25, 5.5, "metal");
  box(-21, 0.82, 5.5, 3.3, 0.12, 5.6, "black");
  for (let j = 0; j < 10; j++)
    box(-21, 0.9, 3 + j * 0.53, 3.2, 0.06, 0.18, "metal");
  for (const x of [-22.4, -19.6])
    for (const z of [3.5, 7.5]) box(x, 0.38, z, 0.14, 0.75, 0.14, "black");
  const parcels = [];
  for (let j = 0; j < 4; j++) {
    const parcel = group(-21, 1.1, 3 + j * 1.3);
    box(0, 0.35, 0, 0.9, 0.7, 0.85, j % 2 ? "orange" : "lime", parcel);
    box(0, 0.71, 0, 0.16, 0.025, 0.87, "cream", parcel);
    parcels.push(dynamic(parcel));
  }
  let assemblyPower = 0;
  animations.push((t) =>
    parcels.forEach(
      (p, j) =>
        (p.position.z = 3 + ((t * (0.5 + assemblyPower) + j * 1.3) % 5.2)),
    ),
  );
  // Eight tangible modules on a rack, corresponding to the public content model.
  for (let j = 0; j < 8; j++) {
    const x = -32 + (j % 4) * 1.55,
      z = 5.8 + Math.floor(j / 4) * 1.5;
    box(x, 0.5, z, 1.2, 1, 1.1, ["blue", "coral", "orange", "lime"][j % 4]);
    box(x, 0.7, z + 0.57, 0.8, 0.15, 0.035, "cream");
  }
  sign("Context → Evidence → Loop", -30, 9, { width: 7, height: 1.8 });
  const robotArm = group(-34, 0, 0);
  cyl(0, 0.4, 0, 0.8, 0.8, "blueDark", robotArm);
  bar([0, 0.6, 0], [0, 2.8, 0.5], 0.35, "orange", robotArm);
  ball(0, 2.8, 0.5, 0.34, "black", robotArm);
  bar([0, 2.8, 0.5], [1.8, 2, 1.5], 0.28, "orange", robotArm);
  box(1.8, 1.8, 1.5, 0.5, 0.5, 0.5, "black", robotArm);
  dynamic(robotArm);
  animations.push((t) => (robotArm.rotation.y = Math.sin(t * 0.45) * 0.35));
  planter(-31, 3);
  fence(-34, -7, 13);
  lamp(-18, 5);
  // EVALUATION CIRCUIT — six physical arches, pit podium and chequered flags.
  const gates = [];
  const gateRoots = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2,
      x = 22 + Math.sin(a) * rx,
      z = -14 + Math.cos(a) * rz,
      tx = rx * Math.cos(a),
      tz = -rz * Math.sin(a),
      yaw = Math.atan2(-tx, -tz);
    const g = group(x, 0, z);
    g.rotation.y = yaw;
    const gateColor = i % 2 ? "coral" : "blue";
    for (const side of [-1, 1]) {
      box(side * 2.75, 1.8, 0, 0.4, 3.6, 0.55, gateColor, g);
      box(side * 2.75, 0.2, 0, 0.95, 0.4, 0.95, "cream", g);
      collider(x+Math.cos(yaw)*side*2.75,z-Math.sin(yaw)*side*2.75,.6,.7,yaw);
    }
    box(0, 3.6, 0, 5.95, 0.5, 0.6, gateColor, g);
    box(0, 3.6, 0.32, 5.4, 0.3, 0.045, "cream", g);
    label(
      `0${i + 1}  ${evaluationSteps[i][0]}`,
      x,
      5,
      z,
      7.3,
      i === 0 ? "#d9ed80" : "#f6f2e8",
      "#244630",
    );
    const halo = torus(0, 1.9, 0, 2.35, 0.07, "lime", g, false);
    halo.visible = false;
    dynamic(g);
    gateRoots.push({ g, halo });
    gates.push({ x, z });
  }
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++)
      box(
        22 + (j - 0.5) * 0.65,
        0.16,
        -3.5 + (i - 2.5) * 0.73,
        0.65,
        0.025,
        0.73,
        (i + j) % 2 ? "black" : "cream",
      );
  areaDisk(22, -14, 6.2, "grassLight");
  cyl(22, 0.5, -15, 3, 0.9, "cream");
  cyl(22, 1, -15, 2.3, 0.15, "blue");
  const trophy = group(22, 1.1, -15);
  cyl(0, 0.3, 0, 0.45, 0.6, "orange", trophy);
  cyl(0, 0.65, 0, 1, 0.16, "orange", trophy);
  mesh(
    new THREE.CylinderGeometry(1.2, 0.5, 1.4, 12, 1, true),
    "orange",
    0,
    1.4,
    0,
    1,
    1,
    1,
    trophy,
  );
  torus(-1.2, 1.5, 0, 0.6, 0.13, "orange", trophy);
  torus(1.2, 1.5, 0, 0.6, 0.13, "orange", trophy);
  dynamic(trophy);
  animations.push((t) => (trophy.rotation.y = t * 0.22));
  label(
    "评测赛道",
    22,
    6.4,
    -16,
    8,
    "#d8e2ff",
    "#2b448b",
    "FROM DEMO TO PRODUCTION",
  );
  for (let i = 0; i < 3; i++) {
    box(17.5 + i * 2, 0.25, -13, 1.6, 0.5, 1.2, "blue");
    box(17.5 + i * 2, 0.8, -13, 1.7, 0.15, 1.3, "cream");
  }
  function flag(x, z, color = "blue") {
    cyl(x, 2.5, z, 0.07, 5, "metal");
    const g = group(x, 4, z);
    box(0.75, 0, 0, 1.5, 0.8, 0.035, color, g);
    box(0.75, 0, 0.025, 0.12, 0.8, 0.02, "cream", g);
    return g;
  }
  flag(4, -10);
  flag(39, -18, "coral");
  flag(18, -28);
  flag(39, -8, "coral");
  // SERVICE HARBOR — docks, signal branches, a warehouse and a bobbing delivery boat.
  areaDisk(28, 20, 8.5, "sand");
  for (let j = 0; j < 16; j++)
    box(33 + j * 0.62, -0.05, 27, 0.53, 0.3, 6, "wood");
  for (const x of [33, 36, 39, 42])
    for (const z of [24.5, 29.5]) {
      cyl(x, -1.3, z, 0.17, 4, "darkWood");
      cyl(x, 0.9, z, 0.21, 0.2, "cream");
    }
  const harbor = group(31, 0, 16);
  box(0, 1.55, 0, 7, 3.1, 5.5, "cream", harbor);
  roof(0, 3.15, 0, 7.8, 1.9, 6.2, "blue", harbor);
  box(0, 1.5, 2.79, 2.3, 2.5, 0.05, "pine", harbor);
  windowPane(-2.4, 1.8, 2.9, 1.25, 1.3, harbor);
  windowPane(2.4, 1.8, 2.9, 1.25, 1.3, harbor);
  for (let i = 0; i < 6; i++)
    box(
      -3 + i * 1.2,
      2.9,
      3.65,
      1.16,
      0.12,
      1.55,
      i % 2 ? "cream" : "coral",
      harbor,
    );
  for (const side of [-1, 1])
    box(side * 3.4, 1.4, 4.25, 0.1, 2.8, 0.1, "darkWood", harbor);
  collider(31, 16, 7, 5.5);
  label(
    "客服港口",
    31,
    6.8,
    17,
    7,
    "#ffe0c4",
    "#57452a",
    "RETRIEVE · ACT · HAND OFF",
  );
  for (let i = 0; i < 3; i++) {
    const x = 22.5 + i * 3;
    box(x, 0.15, 23, 1.8, 0.2, 3.2, ["lime", "blue", "coral"][i]);
    label(
      ["知识检索", "工具调用", "转人工"][i],
      x,
      1.2,
      24.5,
      2.6,
      "#fff5da",
      "#324f3a",
    );
  }
  const boat = group(43, -2, 32);
  const hull = mesh(
    new THREE.CylinderGeometry(1.6, 1.15, 1, 6),
    "blue",
    0,
    0,
    0,
    1,
    0.7,
    2.3,
    boat,
  );
  hull.rotation.y = Math.PI / 6;
  box(0, 0.6, 0, 2, 0.9, 2.2, "cream", boat);
  box(0, 1.25, 0, 2.2, 0.2, 2.4, "coral", boat);
  box(0, 0.8, -1.13, 1.5, 0.5, 0.04, "glass", boat);
  bar([0, 1.3, 0], [0, 3.5, 0], 0.08, "darkWood", boat);
  const sail = mesh(
    new THREE.ConeGeometry(1.2, 2, 3),
    "cream",
    0.5,
    2.4,
    0.03,
    1,
    1,
    0.07,
    boat,
  );
  sail.rotation.z = -Math.PI / 2;
  dynamic(boat);
  animations.push((t) => {
    boat.position.y = -2 + Math.sin(t * 1.4) * 0.15;
    boat.rotation.z = Math.sin(t * 0.8) * 0.03;
  });
  for (let i = 0; i < 4; i++) {
    cyl(38 + i * 0.9, 0.45, 25, 0.36, 0.9, i % 2 ? "orange" : "blue");
    torus(39 + i * 0.7, 0, 29, 0.4, 0.14, "black").rotation.x = Math.PI / 2;
  }
  bench(27, 28);
  lamp(25, 14);
  // REVIEW LIGHTHOUSE — evidence at the top, human arbitration beside the path.
  areaDisk(-9, -29, 8, "sand");
  mesh(new THREE.CylinderGeometry(2.4, 3.2, 9.5, 12), "cream", -10, 4.8, -31);
  mesh(new THREE.CylinderGeometry(2.58, 2.72, 1.8, 12), "coral", -10, 5.2, -31);
  mesh(new THREE.CylinderGeometry(2.85, 3, 1.1, 12), "coral", -10, 1.8, -31);
  cyl(-10, 9.5, -31, 3.2, 0.3, "blueDark");
  cyl(-10, 10.7, -31, 2, 2.1, "glass");
  roof(-10, 11.8, -31, 5.2, 1.7, 4.8, "blue");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    box(
      -10 + Math.sin(a) * 2,
      10.7,
      -31 + Math.cos(a) * 2,
      0.12,
      2.3,
      0.12,
      "cream",
    );
    cyl(
      -10 + Math.sin(a) * 2.8,
      10.15,
      -31 + Math.cos(a) * 2.8,
      0.06,
      1.2,
      "cream",
    );
  }
  torus(-10, 10.7, -31, 2.8, 0.06, "cream").rotation.x = Math.PI / 2;
  box(-10, 1.25, -27.78, 1.2, 2.5, 0.08, "pine");
  const light = dynamic(group(-10, 10.5, -31));
  box(0, 0, 0, 1, 0.6, 0.7, "orange", light, false);
  const beam = mesh(
    new THREE.ConeGeometry(2.5, 9, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: "#fff2a6",
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    0,
    0,
    5,
    1,
    1,
    1,
    light,
    false,
  );
  beam.rotation.x = -Math.PI / 2;
  animations.push((t) => (light.rotation.y = t * 0.25));
  collider(-10, -31, 5.5, 5.5);
  label("审核塔 · V5", -9, 15, -30, 8, "#ffe2a8", "#514f34", "AGENT × HUMAN");
  path(
    [
      [-10, -24],
      [-4, -24],
      [0, -29],
    ],
    1.7,
    "coral",
  );
  path(
    [
      [-10, -24],
      [-15, -25],
      [-18, -30],
    ],
    1.7,
    "lime",
  );
  const reviewDesk = group(-1, 0, -29);
  box(0, 1, 0, 3, 0.15, 1.6, "wood", reviewDesk);
  for (const s of [-1, 1])
    box(s * 1.2, 0.5, 0, 0.1, 1, 0.1, "black", reviewDesk);
  box(0.2, 1.6, 0, 1.1, 0.85, 0.12, "blue", reviewDesk);
  box(0.2, 1.6, 0.075, 0.9, 0.65, 0.03, "glass", reviewDesk);
  robot(-1, -31, "coral", 0.8);
  sign("边界案例 → 人工仲裁", -2, -26, { width: 5.5, height: 1.8 });
  // CREATIVE STREET — three distinct little facades, made for playful side quests.
  areaDisk(-28, 29, 9, "sand");
  const shops = [
    { x: -36, z: 24, color: "pink", roof: "coral", name: "Fitme", icon: "✿" },
    {
      x: -29,
      z: 25,
      color: "cream",
      roof: "pine",
      name: "江湖裁决",
      icon: "⚔",
    },
    {
      x: -22,
      z: 28,
      color: "blueLight",
      roof: "blue",
      name: "未来之家",
      icon: "⌂",
    },
  ];
  for (let i = 0; i < shops.length; i++) {
    const s = shops[i],
      g = group(s.x, 0, s.z);
    g.rotation.y = -0.1 + i * 0.05;
    box(0, 1.4, 0, 4.6, 2.8, 4.2, s.color, g);
    roof(0, 2.8, 0, 5.3, 1.7, 4.8, s.roof, g);
    box(0, 1.15, 2.16, 1, 2.3, 0.1, "pine", g);
    windowPane(-1.55, 1.55, 2.2, 0.9, 1.2, g);
    windowPane(1.55, 1.55, 2.2, 0.9, 1.2, g);
    label(
      s.name,
      s.x,
      5.5,
      s.z + 1,
      5.2,
      i === 0 ? "#ffd6e0" : i === 1 ? "#e4e9bd" : "#d5e1fc",
      "#304632",
    );
    collider(s.x, s.z, 4.8, 4.3);
    planter(s.x - 2, s.z + 3, 0.9);
    if (i === 0) {
      for (let j = 0; j < 5; j++)
        box(
          s.x - 2 + j,
          2.6,
          s.z + 2.8,
          0.95,
          0.15,
          1.1,
          j % 2 ? "cream" : "coral",
        );
    }
    if (i === 1) {
      for (const k of [-1, 1]) {
        cyl(s.x + k * 2, 2.6, s.z + 2.8, 0.25, 0.65, "coral");
        bar(
          [s.x + k * 2, 3, s.z + 2.7],
          [s.x + k * 2, 3.6, s.z + 2.6],
          0.06,
          "black",
        );
      }
    }
    if (i === 2) {
      const antenna = torus(s.x, 4.8, s.z, 0.55, 0.09, "metal");
      antenna.rotation.y = 0.4;
      bar([s.x, 3.7, s.z], [s.x, 4.5, s.z], 0.1, "black");
    }
  }
  sign("创意街区", -28, 34, {
    width: 6.8,
    height: 2.1,
    bg: "#ffd9e5",
    sub: "SIDE QUESTS / JUST FOR FUN",
  });
  const buntingPoints = [
    [-39, 4.3, 29],
    [-34, 3.6, 31],
    [-28, 3.3, 33],
    [-20, 4, 32],
  ];
  for (let i = 0; i < buntingPoints.length - 1; i++)
    bar(buntingPoints[i], buntingPoints[i + 1], 0.035, "darkWood");
  for (let i = 0; i < 15; i++) {
    const x = -39 + i * 1.3,
      z = 29 + Math.sin((i / 14) * Math.PI) * 4,
      y = 4.3 - Math.sin((i / 14) * Math.PI) * 0.9;
    const flag = mesh(
      new THREE.ConeGeometry(0.32, 0.55, 3),
      "coral",
      x,
      y - 0.25,
      z,
    );
    flag.rotation.z = Math.PI;
    flag.material = M[["lime", "coral", "blue", "cream"][i % 4]];
  }
  // TIME MACHINE — an inviting cobalt portal with a real door into the resume.
  areaDisk(4, 36, 5, "sand");
  const portal = group(4, 0, 36);
  box(0, 0.2, 0, 5, 0.4, 3, "blueDark", portal);
  box(0, 2.1, 0.2, 3.9, 3.9, 1.8, "blue", portal);
  box(0, 2.3, 1.13, 3.1, 2.9, 0.06, "black", portal);
  box(0, 2.3, 1.2, 2.8, 2.55, 0.04, "blueLight", portal);
  for (let i = 0; i < 4; i++)
    box(0, 1.2 + i * 0.5, 1.25, 2.6, 0.02, 0.015, "cream", portal);
  label("☺", 4, 2.5, 37.3, 1.8, "#dae6ff", "#3557ff");
  box(0, 4.3, 0.2, 4.3, 0.45, 2.1, "cream", portal);
  cyl(1.4, 4.75, 0.2, 0.2, 0.5, "orange", portal);
  const timeRing = torus(4, 2.6, 36.8, 3.15, 0.2, "lime");
  dynamic(timeRing);
  animations.push((t) => (timeRing.rotation.z = Math.sin(t * 0.8) * 0.12));
  label(
    "时光机 ↗",
    4,
    7.1,
    36,
    6.7,
    "#d8e4fd",
    "#354c8b",
    "BACK TO MY DESKTOP",
  );
  collider(4, 36, 4.4, 2.4);
  // PARK DETAILS — picnic spot, mushrooms, flower beds, power cables and stones.
  const picnic = group(-10, 0, 2);
  box(0, 1, 0, 2.8, 0.15, 1.6, "wood", picnic);
  for (const s of [-1, 1]) {
    bar([s, 0, -0.6], [s, 1.1, 0.4], 0.15, "darkWood", picnic);
    bar([s, 0, 0.6], [s, 1.1, -0.4], 0.15, "darkWood", picnic);
    box(0, 0.6, s * 1.2, 3, 0.12, 0.5, "wood", picnic);
  }
  cyl(-10, 2, 2, 0.065, 4, "cream");
  mesh(new THREE.ConeGeometry(2.4, 0.9, 8), "coral", -10, 4.1, 2);
  for (const [x, z] of [
    [-15, 9],
    [12, 23],
    [-4, 31],
    [3, -13],
    [-27, -16],
    [14, -31],
  ])
    lamp(x, z);
  const stoneGeo = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 90; i++) {
    const a = random() * Math.PI * 2,
      r = 44 + random() * 2.5,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const rock = mesh(
      stoneGeo,
      i % 3 ? "stone" : "sandSide",
      x,
      -0.2,
      z,
      0.5 + random() * 1.2,
      0.4 + random() * 0.6,
      0.5 + random() * 0.9,
    );
    rock.rotation.set(random(), random(), random());
  }
  function distanceToRoad(x, z) {
    let min = 1000;
    for (const road of roads) {
      for (let i = 0; i <= 40; i++) {
        const p = road.curve.getPoint(i / 40);
        min = Math.min(min, Math.hypot(x - p.x, z - p.z) - road.width / 2);
      }
    }
    return min;
  }
  const safeTree = (x, z) => {
    if (Math.sqrt((x / 41) ** 2 + (z / 42) ** 2) > 1) return false;
    if (
      zones.some(
        (q) =>
          Math.hypot(q.x - x, q.z - z) <
          (q.id === "agent-evaluation" ? 19 : 10),
      )
    )
      return false;
    if (Math.hypot(x - 22, z + 14) < 20) return false;
    if (distanceToRoad(x, z) < 2.7) return false;
    return true;
  };
  // Instanced vegetation: rich silhouettes without thousands of individual draw calls.
  const dummy = new THREE.Object3D(),
    treeLocations = [];
  for (let i = 0; i < 1100 && treeLocations.length < 105; i++) {
    const x = random() * 83 - 41.5,
      z = random() * 85 - 42.5;
    if (safeTree(x, z))
      treeLocations.push({
        x,
        z,
        s: 0.7 + random() * 0.65,
        pine: random() > 0.66,
      });
  }
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.13, 0.24, 2.6, 6),
    M.wood,
    treeLocations.length,
  );
  const crownsA = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1),
    M.leaf,
    treeLocations.length * 3,
  );
  const crownsB = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1, 2.2, 7),
    M.pine,
    treeLocations.length * 3,
  );
  plants.add(trunks, crownsA, crownsB);
  let broad = 0,
    pines = 0;
  treeLocations.forEach((t, i) => {
    dummy.position.set(t.x, 1.35 * t.s, t.z);
    dummy.scale.setScalar(t.s);
    dummy.rotation.set(0, random() * 6, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    for (let j = 0; j < 3; j++) {
      if (t.pine) {
        dummy.position.set(t.x, (2.2 + j * 0.85) * t.s, t.z);
        const s = t.s * (1.5 - j * 0.28);
        dummy.scale.set(s, t.s, s);
        dummy.updateMatrix();
        crownsB.setMatrixAt(pines++, dummy.matrix);
      } else {
        dummy.position.set(
          t.x + Math.sin(j * 2.1) * 0.65 * t.s,
          (2.8 + (j === 2 ? 0.9 : 0)) * t.s,
          t.z + Math.cos(j * 2.1) * 0.65 * t.s,
        );
        dummy.scale.set(1.25 * t.s, 1.2 * t.s, 1.15 * t.s);
        dummy.rotation.set(j * 0.4, random() * 6, 0.2);
        dummy.updateMatrix();
        crownsA.setMatrixAt(broad++, dummy.matrix);
      }
    }
    collider(t.x, t.z, 0.45, 0.45);
  });
  crownsA.count = broad;
  crownsB.count = pines;
  [trunks, crownsA, crownsB].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.instanceMatrix.needsUpdate = true;
  });
  const grass = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.12, 0.5, 3),
      M.leafLight,
      1800,
    ),
    flowers = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.11, 0),
      M.cream,
      700,
    );
  let grassCount = 0,
    flowerCount = 0;
  for (let i = 0; i < 3200; i++) {
    const x = random() * 82 - 41,
      z = random() * 84 - 42;
    if (
      Math.sqrt((x / 42) ** 2 + (z / 43) ** 2) > 1 ||
      zones.some((q) => Math.hypot(q.x - x, q.z - z) < 7.8) ||
      Math.hypot(x - 22, z + 14) < 18 ||
      distanceToRoad(x, z) < 0.8
    )
      continue;
    dummy.position.set(x, 0.2, z);
    dummy.rotation.set(0, random() * 6, random() * 0.2);
    dummy.scale.setScalar(0.5 + random());
    dummy.updateMatrix();
    if (grassCount < 1800) grass.setMatrixAt(grassCount++, dummy.matrix);
    if (random() < 0.3 && flowerCount < 700) {
      dummy.position.y = 0.42;
      dummy.scale.setScalar(0.7 + random());
      dummy.updateMatrix();
      flowers.setMatrixAt(flowerCount++, dummy.matrix);
    }
  }
  grass.count = grassCount;
  flowers.count = flowerCount;
  plants.add(grass, flowers);
  grass.receiveShadow = true;
  flowers.receiveShadow = true;
  // Bush clusters soften the flat lawn and building edges.
  for (const [x, z] of [
    [-17, -8],
    [-33, -15],
    [-27, -29],
    [6, -32],
    [-7, -6],
    [7, 28],
    [19, 30],
    [-39, 3],
    [-13, 34],
  ]) {
    for (let j = 0; j < 4; j++)
      ball(
        x + (j % 2) * 1.1,
        0.55,
        z + Math.floor(j / 2),
        0.8,
        j % 2 ? "leafLight" : "leaf2",
      );
  }
  // A tiny campsite tucked into the western trees.
  const tent = group(-31, 0, -23);
  roof(0, 0, 0, 4, 2.8, 4, "orange", tent);
  roof(0, 0.02, 2.02, 2.8, 2.1, 0.03, "darkWood", tent);
  bar([-2, 0, 2.1], [0, 2.8, 2.1], 0.08, "cream", tent);
  bar([0, 2.8, 2.1], [2, 0, 2.1], 0.08, "cream", tent);
  for (let j = 0; j < 7; j++) {
    const a = (j / 7) * 6.28;
    mesh(
      stoneGeo,
      "stone",
      -27 + Math.cos(a),
      0.15,
      -22 + Math.sin(a),
      0.35,
      0.22,
      0.3,
    );
  }
  box(-27, 0.3, -22, 1.2, 0.18, 0.25, "darkWood").rotation.y = 0.6;
  box(-27, 0.3, -22, 1.2, 0.18, 0.25, "darkWood").rotation.y = -0.6;
  mesh(new THREE.ConeGeometry(0.5, 0.9, 5), "orange", -27, 0.7, -22);
  // Clouds, seagulls and little drifting details — all optional in reduced/low modes.
  const clouds = [];
  for (const [x, z, s] of [
    [-42, -42, 1.4],
    [38, -42, 1],
    [-46, 38, 0.8],
    [48, 35, 1.1],
  ]) {
    const cloud = group(x, 16 + random() * 4, z);
    for (let i = 0; i < 5; i++) {
      const b = ball(
        (i - 2) * 1.7,
        Math.sin(i) * 0.3,
        Math.cos(i) * 0.6,
        2,
        "white",
        cloud,
      );
      b.scale.set(2, 1, 1.2);
    }
    cloud.scale.setScalar(s);
    dynamic(cloud);
    clouds.push(cloud);
  }
  clouds.forEach((g, i) => {
    const origin = g.position.x;
    animations.push(
      (t) => (g.position.x = origin + Math.sin(t * 0.07 + i) * 2),
    );
  });
  const birds = [];
  for (let i = 0; i < 4; i++) {
    const bird = group(33 + i * 3, 8 + i, -1 - i * 2);
    bar([-0.35, 0, 0], [0, 0.15, 0.1], 0.055, "cream", bird);
    bar([0, 0.15, 0.1], [0.35, 0, 0], 0.055, "cream", bird);
    dynamic(bird);
    birds.push(bird);
    animations.push((t) => {
      bird.position.x = 33 + Math.sin(t * 0.25 + i) * 8;
      bird.position.z = 4 + Math.cos(t * 0.25 + i) * 10;
      bird.rotation.y = -t * 0.25 - i;
    });
  }
  // THE CAR — original compact electric rover, no real-world brand or copied vehicle.
  const car = group(0, 0.7, 23);
  makeMat("carPaint", "#dd6953");
  const carShell = group(0, 0, 0, car);
  box(0, -0.05, 0, 1.65, 0.47, 2.65, "carPaint", carShell, false);
  box(0, 0.12, -0.05, 1.75, 0.2, 2.4, "carPaint", carShell, false);
  box(0, 0.22, -0.8, 1.62, 0.27, 0.9, "carPaint", carShell, false);
  box(0, 0.46, 0.25, 1.36, 0.63, 1.45, "cream", carShell, false);
  box(0, 0.48, -0.495, 1.13, 0.4, 0.045, "blueDark", carShell, false);
  box(0, 0.48, 1, 1.13, 0.36, 0.035, "blueDark", carShell, false);
  for (const side of [-1, 1]) {
    box(
      side * 0.69,
      0.48,
      0.25,
      0.035,
      0.38,
      1.06,
      "blueDark",
      carShell,
      false,
    );
    box(side * 0.7, 0.48, 0.15, 0.04, 0.44, 0.06, "cream", carShell, false);
    box(side * 0.89, 0.31, -0.33, 0.24, 0.14, 0.22, "black", carShell, false);
    box(side * 0.5, -0.01, -1.355, 0.38, 0.21, 0.045, "cream", carShell, false);
    box(side * 0.52, -0.04, 1.35, 0.27, 0.17, 0.04, "orange", carShell, false);
    box(side * 0.85, 0.13, 0.58, 0.025, 0.04, 0.26, "cream", carShell, false);
  }
  box(0, 0.8, 0.27, 1.52, 0.13, 1.67, "carPaint", carShell, false);
  box(0, -0.21, -1.35, 1.7, 0.18, 0.15, "black", carShell, false);
  box(0, -0.21, 1.35, 1.7, 0.18, 0.15, "black", carShell, false);
  box(0, 0.885, 0.3, 0.95, 0.04, 0.85, "blue", carShell, false);
  box(0, 0.925, 0.3, 0.77, 0.055, 0.7, "lime", carShell, false);
  // Front badge and white rally stripes give the toy rover its own personality.
  box(0, 0.378, -0.9, 0.27, 0.025, 0.65, "cream", carShell, false);
  box(0, 0.08, -1.39, 0.24, 0.12, 0.018, "blue", carShell, false);
  const cargo=group(0,0,0,carShell);
  box(0,1.05,.5,1.6,.25,1.3,"black",cargo,false);
  box(-.36,1.48,.35,.66,.65,.95,"orange",cargo,false);
  box(.36,1.44,.6,.65,.55,.65,"cream",cargo,false);
  for(const side of [-1,1])box(side*.55,1.5,.34,.045,.76,1.08,"blueDark",cargo,false);
  const expedition=group(0,0,0,carShell);
  for(const x of [-.58,.58]){bar([x,.9,-.3],[x,1.24,-.1],.06,"black",expedition,false);bar([x,1.24,-.1],[x,1.24,.85],.06,"black",expedition,false);}
  box(0,1.15,.7,1.05,.23,.65,"wood",expedition,false);
  const spare=torus(0,.26,1.48,.37,.14,"black",expedition,false);
  box(0,.8,-1.35,1.2,.15,.12,"black",expedition,false);
  for(const x of [-.4,.4])ball(x,.8,-1.45,.1,"cream",expedition,false);
  function setVehicle(id){
    const selected=["rover","delivery","explorer"].includes(id)?id:"rover";
    cargo.visible=selected==="delivery";expedition.visible=selected==="explorer";
    M.carPaint.color.set({rover:"#dd6953",delivery:"#b6d446",explorer:"#456be1"}[selected]);
  }
  setVehicle("rover");
  const wheelGroups = [];
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const x of [-0.85, 0.85])
    for (const z of [-0.86, 0.87]) {
      const pivot = group(x, -0.24, z, car),
        wheel = group(0, 0, 0, pivot);
      mesh(wheelGeo, "black", 0, 0, 0, 1, 1, 1, wheel, false);
      const hub = cyl(0, 0, 0, 0.2, 0.285, "cream", wheel, false);
      hub.rotation.z = Math.PI / 2;
      const cap = cyl(0, 0, 0, 0.09, 0.31, "blueDark", wheel, false);
      cap.rotation.z = Math.PI / 2;
      wheelGroups.push({ pivot, wheel, front: z < 0 });
    }
  dynamic(car);
  // Dust particles use a fixed pool and never allocate during driving.
  const dustGeometry = new THREE.PlaneGeometry(0.3, 0.3),
    dustMaterial = new THREE.MeshBasicMaterial({
      color: "#e7d3a6",
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });
  const dust = new THREE.InstancedMesh(dustGeometry, dustMaterial, 30);
  scene.add(dust);
  dust.count = 0;
  let dustTime = 0;
  // A small confetti pool for side quests; only activated on explicit interaction.
  const confetti = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.12, 0.12, 0.035),
    M.coral,
    55,
  );
  scene.add(confetti);
  confetti.count = 0;
  let celebration = 0;
  for (let i = 0; i < 55; i++)
    confetti.setColorAt(
      i,
      new THREE.Color(["#d7ff3f", "#3557ff", "#ff6b55", "#f6f2e8"][i % 4]),
    );
  // Flatten static geometry by material. This preserves hand-built detail at a small draw-call cost.
  scene.updateMatrixWorld(true);
  const buckets = new Map();
  for (const obj of staticMeshes) {
    if (obj.userData.dynamic || obj.parent?.userData.dynamic) continue;
    let parent = obj.parent,
      skip = false;
    while (parent) {
      if (parent.userData.dynamic) {
        skip = true;
        break;
      }
      parent = parent.parent;
    }
    if (skip) continue;
    const key = obj.material.uuid;
    if (!buckets.has(key))
      buckets.set(key, { material: obj.material, geometries: [] });
    const geo = obj.geometry.clone().applyMatrix4(obj.matrixWorld);
    // Normalize index/UV layout before merging primitive geometry families.
    const normalized = geo.index ? geo.toNonIndexed() : geo;
    if (normalized !== geo) geo.dispose();
    normalized.deleteAttribute("uv");
    normalized.deleteAttribute("uv1");
    normalized.deleteAttribute("color");
    buckets.get(key).geometries.push(normalized);
    obj.removeFromParent();
  }
  for (const { material, geometries } of buckets.values()) {
    const geo = mergeGeometries(geometries, false);
    if (!geo) throw new Error("Unable to merge world geometry");
    const combined = new THREE.Mesh(geo, material);
    combined.castShadow = material !== M.water && material !== M.waterLight;
    combined.receiveShadow = true;
    scene.add(combined);
    geometries.forEach((g) => g.dispose());
  }
  let lowQuality = mobile;
  function setQuality(low) {
    lowQuality = low;
    grass.visible = !low;
    flowers.visible = !low;
    clouds.forEach((g) => (g.visible = !low));
    birds.forEach((g) => (g.visible = !low));
    beam.visible = !low;
    dust.visible = !low;
  }
  function update(t, dt, exploring, position) {
    if (!reduceMotion) animations.forEach((fn) => fn(t));
    if (celebration > 0) {
      celebration -= dt;
      confetti.count = 55;
      for (let i = 0; i < 55; i++) {
        const a = i * 2.399,
          age = 2 - celebration;
        dummy.position.set(
          position.x + Math.cos(a) * age * (1 + (i % 3)),
          3 + Math.sin(i) * 0.8 + age * 2 - age * age,
          position.z + Math.sin(a) * age * (1 + (i % 3)),
        );
        dummy.rotation.set(age * 3 + i, age * 4, age * 5);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        confetti.setMatrixAt(i, dummy.matrix);
      }
      confetti.instanceMatrix.needsUpdate = true;
    } else confetti.count = 0;
    // Low mode removes decorative animation and vegetation, but all landmarks stay present.
  }
  function updateCar(speed, steer, direction, dt, throttle) {
    for (const w of wheelGroups) {
      w.wheel.rotation.x -= (speed * Math.sign(direction) * dt) / 0.38;
      if (w.front) w.pivot.rotation.y = steer * 0.38;
    }
    carShell.rotation.z = THREE.MathUtils.damp(
      carShell.rotation.z,
      -steer * Math.min(speed / 12, 1) * 0.045,
      8,
      dt,
    );
    carShell.rotation.x = THREE.MathUtils.damp(
      carShell.rotation.x,
      throttle * 0.025,
      8,
      dt,
    );
    if (!lowQuality && !reduceMotion && speed > 2) {
      dustTime += dt;
      dust.count = 18;
      for (let i = 0; i < 18; i++) {
        const age = (dustTime + i * 0.04) % 0.7,
          side = i % 2 ? 1 : -1;
        dummy.position.set(
          car.position.x +
            Math.sin(car.rotation.y) * (1 + age * speed) +
            Math.cos(car.rotation.y) * side * 0.5,
          Math.max(0.1, 0.2 + age * 0.4),
          car.position.z +
            Math.cos(car.rotation.y) * (1 + age * speed) -
            Math.sin(car.rotation.y) * side * 0.5,
        );
        dummy.rotation.set(-Math.PI / 2, 0, age);
        dummy.scale.setScalar(0.5 + age * 2);
        dummy.updateMatrix();
        dust.setMatrixAt(i, dummy.matrix);
      }
      dust.instanceMatrix.needsUpdate = true;
    } else dust.count = 0;
  }
  function setCheckpoint(index) {
    gateRoots.forEach(({ g, halo }, i) => {
      halo.visible = i === index;
    });
  }
  setQuality(mobile);
  return {
    car,
    setVehicle,
    gates,
    setQuality,
    update,
    updateCar,
    setCheckpoint,
    animateWorkshop(value) {
      assemblyPower = value;
    },
    celebrate() {
      if (!reduceMotion) celebration = 2;
    },
  };
}
