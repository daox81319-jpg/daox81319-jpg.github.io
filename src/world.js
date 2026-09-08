import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { zones, evaluationSteps } from "./content.js";

export async function createWorld(canvas, events) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 760px)").matches;
  const context=canvas.getContext("webgl2",{alpha:false,antialias:true,powerPreference:"high-performance"});
  if(!context)throw new Error("This browser does not support WebGL 2");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.7));
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#f6f2e8");
  scene.fog = new THREE.Fog("#b8d4c9", 230, 420);
  const camera = new THREE.OrthographicCamera(-60, 60, 60, -60, 0.1, 400);
  camera.position.set(80, 95, 110);
  camera.lookAt(0, 0, 3);
  scene.add(new THREE.HemisphereLight("#fff6df", "#729269", 1.6));
  const sunlight = new THREE.DirectionalLight("#fff2cd", 2.5);
  sunlight.position.set(-45, 70, 35);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);
  Object.assign(sunlight.shadow.camera, {
    left: -65,
    right: 65,
    top: 65,
    bottom: -65,
    near: 1,
    far: 170,
  });
  sunlight.shadow.normalBias = 0.09;
  sunlight.shadow.bias = -0.00025;
  sunlight.shadow.radius = 3;
  scene.add(sunlight);
  scene.add(sunlight.target);
  const fill = new THREE.DirectionalLight("#c4e5ff", 0.75);
  fill.position.set(40, 25, -40);
  scene.add(fill);
  await RAPIER.init();
  const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  physics.timestep = 1 / 60;
  const obstacles = [];
  function collider(x, z, w, d, yaw = 0) {
    const desc = RAPIER.ColliderDesc.cuboid(w / 2, 3, d / 2)
      .setTranslation(x, 1.5, z)
      .setFriction(0.3)
      .setRestitution(0.08);
    if (yaw)
      desc.setRotation({
        x: 0,
        y: Math.sin(yaw / 2),
        z: 0,
        w: Math.cos(yaw / 2),
      });
    physics.createCollider(desc);
    obstacles.push({ x, z, w, d, yaw });
  }
  const { buildScenery } = await import("./world/scenery.js");
  const scenery = await buildScenery({ scene, collider, mobile, reduceMotion });
  const body = physics.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, 0.7, 23)
      .setLinearDamping(0.1)
      .setCcdEnabled(true),
  );
  body.setEnabledTranslations(true, false, true, true);
  body.setEnabledRotations(false, false, false, true);
  physics.createCollider(
    RAPIER.ColliderDesc.cuboid(0.68, 0.4, 1.18)
      .setDensity(1.4)
      .setFriction(0.25)
      .setRestitution(0.1),
    body,
  );
  const car = scenery.car;
  let yaw = 0,
    exploring = false,
    paused = false,
    visible = true,
    nearby = null,
    accumulator = 0,
    lastTime = performance.now(),
    lastUi = 0;
  let speed = 0,
    steer = 0,
    lastThrottle = 0,
    stuckTime = 0,
    recoveryTime = 0,
    recoveryTurn = 1,
    quality = "auto",
    raceIndex = -1,
    autoLow = mobile,
    frames = 0,
    frameSum = 0,
    lastFps = 0;
  const keys = new Set(),
    cameraTarget = new THREE.Vector3(0, 0, 3),
    desiredPosition = new THREE.Vector3(),
    desiredTarget = new THREE.Vector3();
  const followOffset = new THREE.Vector3(23, 29, 31),
    overviewOffset = new THREE.Vector3(80, 95, 110),
    rotation = new THREE.Quaternion();
  const nearRadius = 8.8;
  function resize() {
    const rect = canvas.getBoundingClientRect(),
      w = Math.max(rect.width, 1),
      h = Math.max(rect.height, 1);
    renderer.setSize(w, h, false);
    const view = exploring ? (w < 760 ? 32 : 39) : w < 760 ? 102 : 100;
    camera.left = (-view * w) / h / 2;
    camera.right = (view * w) / h / 2;
    camera.top = view / 2;
    camera.bottom = -view / 2;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();
  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
    },
    { rootMargin: "100px" },
  );
  observer.observe(canvas);
  document.addEventListener("visibilitychange", () => {
    keys.clear();
    lastTime = performance.now();
    accumulator = 0;
  });
  function setQuality(value) {
    quality = value;
    const low = value === "low" || (value === "auto" && autoLow);
    renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1.15 : 1.7));
    renderer.shadowMap.enabled = !low;
    scenery.setQuality(low);
    resize();
    canvas.dataset.quality = low ? "low" : "high";
  }
  function setPaused(value) {
    paused = value;
    keys.clear();
    if (value) {
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      speed = 0;
    }
  }
  function travel(id) {
    const z = zones.find((z) => z.id === id);
    if (!z) return;
    const point =
      id === "agent-evaluation" ? { x: 22, z: -6.5 } : { x: z.x, z: z.z + 6 };
    body.setTranslation({ x: point.x, y: 0.7, z: point.z }, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    yaw = 0;
    speed = 0;
    stuckTime = 0;
    recoveryTime = 0;
    keys.clear();
    car.position.set(point.x, 0.7, point.z);
    rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    body.setRotation(rotation, true);
    canvas.dataset.x = point.x.toFixed(2);
    canvas.dataset.z = point.z.toFixed(2);
    canvas.dataset.heading = yaw.toFixed(3);
    canvas.dataset.speed = "0.00";
    events.onPosition(point.x, point.z, 0, yaw, 0);
    if (exploring) {
      cameraTarget.set(point.x, 0, point.z - 2);
      camera.position.copy(cameraTarget).add(followOffset);
      camera.lookAt(cameraTarget);
    }
    checkNear();
  }
  function reset() {
    const p = body.translation();
    let closest = zones[0],
      distance = Infinity;
    for (const z of zones) {
      const d = Math.hypot(z.x - p.x, z.z - p.z);
      if (d < distance) {
        closest = z;
        distance = d;
      }
    }
    travel(closest.id);
  }
  function checkNear() {
    const p = body.translation();
    let id = null,
      distance = nearRadius;
    for (const z of zones) {
      const d = Math.hypot(z.x - p.x, z.z - p.z);
      if (d < distance) {
        id = z.id;
        distance = d;
      }
    }
    if (id !== nearby) {
      nearby = id;
      events.onNear(id);
    }
  }
  function setKey(key, down) {
    if (down && exploring && !paused) keys.add(key);
    else keys.delete(key);
  }
  function keyEvent(e, down) {
    if (
      !exploring ||
      paused ||
      document.querySelector("dialog[open]") ||
      ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)
    )
      return;
    if (
      [
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Space",
        "ShiftLeft",
        "ShiftRight",
      ].includes(e.code)
    ) {
      e.preventDefault();
      setKey(e.code, down);
    }
  }
  window.addEventListener("keydown", (e) => keyEvent(e, true));
  window.addEventListener("keyup", (e) => keyEvent(e, false));
  window.addEventListener("blur", () => keys.clear());
  const held = (...list) => list.some((k) => keys.has(k));
  function hitsObstacle(x, z, obstacle, padding = 0.9) {
    const dx = x - obstacle.x,
      dz = z - obstacle.z,
      cos = Math.cos(obstacle.yaw || 0),
      sin = Math.sin(obstacle.yaw || 0),
      localX = dx * cos - dz * sin,
      localZ = dx * sin + dz * cos;
    return (
      Math.abs(localX) < obstacle.w / 2 + padding &&
      Math.abs(localZ) < obstacle.d / 2 + padding
    );
  }
  function obstacleScore(position, candidate, reach) {
    let score = 0;
    for (let distance = 1.5; distance <= reach; distance += 0.75) {
      const angle = yaw + candidate * 0.9 * (distance / reach);
      const x = position.x - Math.sin(angle) * distance;
      const z = position.z - Math.cos(angle) * distance;
      if (obstacles.some((obstacle) => hitsObstacle(x, z, obstacle)))
        score += reach - distance + 1;
    }
    return score;
  }
  function simulate(dt) {
    const requestedThrottle =
      Number(held("KeyW", "ArrowUp")) - Number(held("KeyS", "ArrowDown"));
    const requestedTurn =
      Number(held("KeyA", "ArrowLeft")) - Number(held("KeyD", "ArrowRight"));
    const brake = held("Space");
    const boost = held("ShiftLeft", "ShiftRight");
    const vel = body.linvel();
    const fx = -Math.sin(yaw),
      fz = -Math.cos(yaw),
      forwardSpeed = vel.x * fx + vel.z * fz;
    const position = body.translation();
    let throttle = requestedThrottle,
      turn = requestedTurn,
      assisted = false;
    if (recoveryTime > 0) {
      recoveryTime -= dt;
      throttle = -1;
      turn = recoveryTurn;
      assisted = true;
    } else if (requestedThrottle > 0 && !requestedTurn && speed > 1.2) {
      const reach = Math.min(12, 8 + speed * 0.25);
      if (obstacleScore(position, 0, reach) > 0) {
        const left = obstacleScore(position, 1, reach);
        const right = obstacleScore(position, -1, reach);
        turn = left <= right ? 1 : -1;
        assisted = true;
      }
    }
    let next = forwardSpeed;
    if (throttle)
      next += throttle * (throttle > 0 ? (boost ? 56 : 38) : 34) * dt;
    else next *= Math.exp(-2.2 * dt);
    if (brake) next *= Math.exp(-15 * dt);
    next = THREE.MathUtils.clamp(next, -7.2, boost ? 24 : 18);
    steer = THREE.MathUtils.damp(steer, turn, 12, dt);
    const steeringGrip = Math.max(
      Math.min(Math.abs(next) / 2.5, 1),
      throttle ? 0.25 : 0,
    );
    const steeringRate = 2.7 - Math.min(Math.abs(next) / 24, 1) * 0.9;
    yaw +=
      steer *
      steeringRate *
      steeringGrip *
      Math.sign(next || throttle) *
      dt;
    rotation.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
    body.setRotation(rotation, true);
    // Lateral grip preserves contact response instead of teleporting through obstacles.
    const blend = 1 - Math.exp(-24 * dt),
      nx = -Math.sin(yaw),
      nz = -Math.cos(yaw);
    body.setLinvel(
      {
        x: THREE.MathUtils.lerp(vel.x, nx * next, blend),
        y: 0,
        z: THREE.MathUtils.lerp(vel.z, nz * next, blend),
      },
      true,
    );
    physics.step();
    const pos = body.translation();
    speed = Math.hypot(body.linvel().x, body.linvel().z);
    lastThrottle = throttle;
    if (
      requestedThrottle > 0 &&
      !brake &&
      speed < 0.42 &&
      recoveryTime <= 0
    )
      stuckTime += dt;
    else stuckTime = 0;
    if (stuckTime > 0.7) {
      recoveryTime = 0.62;
      recoveryTurn = Math.sin(pos.x * 1.7 + pos.z) >= 0 ? 1 : -1;
      stuckTime = 0;
      events.onAssist?.();
    }
    canvas.dataset.assist = assisted ? "active" : "idle";
    car.position.set(pos.x, 0.7, pos.z);
    car.rotation.y = yaw;
    scenery.updateCar(speed, steer, forwardSpeed, dt, throttle);
    const edge = Math.sqrt((pos.x / 47) ** 2 + (pos.z / 49) ** 2);
    if (edge > 1.04 || !Number.isFinite(pos.x)) reset();
    if (raceIndex >= 0 && raceIndex < 7) {
      const gate = scenery.gates[raceIndex % 6];
      if (Math.hypot(pos.x - gate.x, pos.z - gate.z) < 2.8) {
        raceIndex++;
        scenery.setCheckpoint(raceIndex===6?0:raceIndex===7?-1:raceIndex);
        events.onCheckpoint(raceIndex);
      }
    }
  }
  function setExploring(value) {
    exploring = value;
    keys.clear();
    setPaused(false);
    scene.background.set(value ? "#b8d8d1" : "#f6f2e8");
    if (!value) {
      raceIndex = -1;
      scenery.setCheckpoint(-1);
    }
    if (reduceMotion) {
      const p = body.translation();
      cameraTarget.set(value ? p.x : 0, 0, value ? p.z - 2 : 3);
      camera.position
        .copy(cameraTarget)
        .add(value ? followOffset : overviewOffset);
      camera.lookAt(cameraTarget);
    }
    resize();
    checkNear();
    events.onNear(value ? nearby : null);
  }
  function startRace() {
    const gate = scenery.gates[0];
    raceIndex = 0;
    scenery.setCheckpoint(0);
    keys.clear();
    yaw = -Math.PI / 2;
    body.setTranslation({ x: gate.x - 5, y: 0.7, z: gate.z }, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    rotation.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
    body.setRotation(rotation, true);
    cameraTarget.set(gate.x - 5, 0, gate.z);
    camera.position.copy(cameraTarget).add(followOffset);
    camera.lookAt(cameraTarget);
  }
  const clock = new THREE.Clock();
  function frame(now) {
    requestAnimationFrame(frame);
    const rawDelta = (now - lastTime) / 1000;
    const delta = Math.min(rawDelta, 0.05);
    lastTime = now;
    if (document.hidden || (!visible && !exploring)) return;
    const elapsed = clock.getElapsedTime();
    if (exploring && !paused) {
      accumulator += delta;
      while (accumulator >= 1 / 60) {
        simulate(1 / 60);
        accumulator -= 1 / 60;
      }
    } else {
      accumulator = 0;
      const p = body.translation();
      car.position.set(p.x, 0.7, p.z);
      car.rotation.y = yaw;
    }
    const p = body.translation();
    if (exploring) {
      desiredTarget.set(p.x, 0, p.z - 2);
      desiredPosition.copy(desiredTarget).add(followOffset);
    } else {
      desiredTarget.set(0, 0, 3);
      desiredPosition.copy(desiredTarget).add(overviewOffset);
    }
    const smoothing = reduceMotion
      ? 1
      : 1 - Math.exp(-delta * (exploring ? 5 : 3));
    cameraTarget.lerp(desiredTarget, smoothing);
    camera.position.lerp(desiredPosition, smoothing);
    camera.lookAt(cameraTarget);
    scenery.update(reduceMotion ? 0 : elapsed, delta, exploring, p);
    if (now - lastUi > 130) {
      if (exploring) {
        checkNear();
        events.onPosition(p.x, p.z, speed, yaw, lastThrottle);
      }
      canvas.dataset.x = p.x.toFixed(2);
      canvas.dataset.z = p.z.toFixed(2);
      canvas.dataset.heading = yaw.toFixed(3);
      canvas.dataset.speed = speed.toFixed(2);
      canvas.dataset.race = String(raceIndex);
      lastUi = now;
    }
    renderer.render(scene, camera);
    frames++;
    frameSum += rawDelta;
    if (frameSum > 3) {
      const fps = Math.round(frames / frameSum);
      canvas.dataset.fps = String(fps);
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      if (
        exploring &&
        quality === "auto" &&
        !autoLow &&
        fps < 28 &&
        lastFps < 28 &&
        lastFps > 0
      ) {
        autoLow = true;
        setQuality("auto");
      }
      lastFps = fps;
      frames = 0;
      frameSum = 0;
    }
  }
  renderer.compile(scene, camera);
  requestAnimationFrame(frame);
  canvas.dataset.ready = "true";
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    setPaused(true);
    document.querySelector("#world-fallback").hidden = false;
  });
  return {
    setExploring,
    setPaused,
    setQuality,
    setVehicle: scenery.setVehicle,
    setKey,
    travel,
    reset,
    startRace,
    stopRace() {
      raceIndex = -1;
      scenery.setCheckpoint(-1);
    },
    animateWorkshop: scenery.animateWorkshop,
    celebrate: scenery.celebrate,
  };
}
