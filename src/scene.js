import * as THREE from "three";

export function createScene(canvas) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050509, 0.035);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x050509, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  scene.add(group);

  const icosa = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.6, 1),
    new THREE.MeshStandardMaterial({
      color: 0x7cf6ff,
      emissive: 0x14333a,
      metalness: 0.65,
      roughness: 0.25,
      wireframe: true,
    })
  );
  group.add(icosa);

  const torus = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.04, 16, 180),
    new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.7 })
  );
  torus.rotation.x = Math.PI / 2.6;
  group.add(torus);

  const torus2 = torus.clone();
  torus2.rotation.x = Math.PI / 1.4;
  torus2.material = torus.material.clone();
  torus2.material.color.set(0x7cf6ff);
  torus2.material.opacity = 0.35;
  group.add(torus2);

  const count = 1800;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 4 + Math.random() * 14;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
    positions[i * 3 + 2] = r * Math.cos(phi);
  }

  const particles = new THREE.BufferGeometry();
  particles.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(
    particles,
    new THREE.PointsMaterial({
      color: 0xd8fff8,
      size: 0.028,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    })
  );
  scene.add(points);

  scene.add(new THREE.AmbientLight(0x6b6b88, 0.7));
  const key = new THREE.PointLight(0x7cf6ff, 18, 20);
  key.position.set(4, 3, 5);
  scene.add(key);
  const fill = new THREE.PointLight(0xc084fc, 12, 18);
  fill.position.set(-5, -2, 3);
  scene.add(fill);

  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (event) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  const startedAt = performance.now();
  let scrollProgress = 0;

  function setScroll(progress) {
    scrollProgress = progress;
  }

  function tick() {
    const t = (performance.now() - startedAt) / 1000;
    icosa.rotation.x = t * 0.18 + scrollProgress * 1.4;
    icosa.rotation.y = t * 0.28 + scrollProgress * 2.1;
    torus.rotation.z = t * 0.22;
    torus2.rotation.z = -t * 0.16;
    points.rotation.y = t * 0.02 + scrollProgress * 0.6;

    group.position.y = THREE.MathUtils.lerp(0, -1.8, scrollProgress);
    group.rotation.x = THREE.MathUtils.lerp(0, 0.55, scrollProgress);

    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, group.position.y, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  tick();

  return { setScroll };
}
