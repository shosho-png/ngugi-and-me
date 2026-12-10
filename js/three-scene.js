import * as THREE from 'three';

const PALETTE = {
  paper: 0xF8EFE0,
  paperWhite: 0xF8F6F7,
  white: 0xFAFAFC,
  ink: 0x241E12,
  ochre: 0xA07531,
  red: 0x96210e,
  vermilion: 0xb43a1d
};

const bgCanvas = document.getElementById('three-bg');
const focusCanvas = document.getElementById('three-focus');
if (!bgCanvas || !focusCanvas) throw new Error('Three.js canvas elements were not found.');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function makeRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

const renderer = makeRenderer(bgCanvas);
const focusRenderer = makeRenderer(focusCanvas);
const scene = new THREE.Scene();
const focusScene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
camera.position.set(0, 0, 10);
const focusCamera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
focusCamera.position.set(0, 0, 7.5);

scene.add(new THREE.AmbientLight(PALETTE.white, 1.35));
const keyLight = new THREE.DirectionalLight(PALETTE.white, 2.2);
keyLight.position.set(5, 6, 8);
scene.add(keyLight);
const warmLight = new THREE.PointLight(PALETTE.ochre, 18, 22);
warmLight.position.set(-4, -2, 4);
scene.add(warmLight);

focusScene.add(new THREE.AmbientLight(PALETTE.white, 1.8));
const focusLight = new THREE.DirectionalLight(PALETTE.white, 2.5);
focusLight.position.set(3, 4, 7);
focusScene.add(focusLight);

// Generate a subtle, repeatable clay grain texture locally (no external image needed).
function clayTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const grain = 108 + Math.random() * 110;
    image.data[i] = grain;
    image.data[i + 1] = grain;
    image.data[i + 2] = grain;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}
const grainMap = clayTexture();

function clayMaterial(color = PALETTE.ochre) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.94,
    metalness: 0.015,
    map: grainMap,
    bumpMap: grainMap,
    bumpScale: 0.075
  });
}

function smooth(a, b, value) {
  const x = THREE.MathUtils.clamp((value - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
}

function createNodeField(parent, count, radius, colour, size = 0.025, seedOffset = 0) {
  const positions = [];
  const nodes = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = golden * (i + seedOffset);
    const point = new THREE.Vector3(Math.cos(theta) * ring, y, Math.sin(theta) * ring).multiplyScalar(radius);
    positions.push(point.x, point.y, point.z);
    nodes.push(point);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: colour, size, sizeAttenuation: true, transparent: true, opacity: 0.9 });
  const points = new THREE.Points(geometry, material);
  parent.add(points);
  return { points, nodes };
}

function createLattice(parent, nodes, colour, opacity = 0.34, maxLinks = 2) {
  const vertices = [];
  for (let i = 0; i < nodes.length; i++) {
    const neighbours = nodes
      .map((node, index) => ({ index, distance: nodes[i].distanceTo(node) }))
      .filter(item => item.index !== i)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, maxLinks);
    for (const neighbour of neighbours) {
      if (neighbour.index > i) {
        vertices.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[neighbour.index].x, nodes[neighbour.index].y, nodes[neighbour.index].z);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const material = new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity });
  const lines = new THREE.LineSegments(geometry, material);
  parent.add(lines);
  return lines;
}

// Opening sphere and its spiderweb-like surrounding structure.
const openingGroup = new THREE.Group();
scene.add(openingGroup);
const openingSphere = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), clayMaterial(PALETTE.ochre));
openingGroup.add(openingSphere);
const openingNodes = createNodeField(openingGroup, 66, 1.72, PALETTE.red, 0.035, 3);
const openingLattice = createLattice(openingGroup, openingNodes.nodes, PALETTE.ochre, 0.58, 3);
const orbitRingA = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.008, 8, 180), new THREE.MeshBasicMaterial({ color: PALETTE.red, transparent: true, opacity: 0.72 }));
const orbitRingB = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.006, 8, 180), new THREE.MeshBasicMaterial({ color: PALETTE.ochre, transparent: true, opacity: 0.42 }));
orbitRingA.rotation.set(0.8, 0.3, 0.3);
orbitRingB.rotation.set(1.2, 0.4, -0.4);
openingGroup.add(orbitRingA, orbitRingB);

// The second, darker sphere approaches from the left for the collision.
const darkBall = new THREE.Mesh(new THREE.SphereGeometry(0.78, 48, 48), clayMaterial(PALETTE.ink));
scene.add(darkBall);

// A cloud of individually animated shards. Their positions are derived from scroll progress.
const shardCount = 190;
const shardGeometry = new THREE.IcosahedronGeometry(0.055, 0);
const shardMaterial = new THREE.MeshStandardMaterial({ color: PALETTE.vermilion, roughness: 0.85, metalness: 0.02 });
const shards = new THREE.InstancedMesh(shardGeometry, shardMaterial, shardCount);
shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(shards);
const shardDirections = [];
const shardRotations = [];
for (let i = 0; i < shardCount; i++) {
  const direction = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
  shardDirections.push(direction);
  shardRotations.push(new THREE.Vector3(Math.random() * 5, Math.random() * 5, Math.random() * 5));
}
const dummy = new THREE.Object3D();

// A wider web used for the flight-through and collective-project sections.
const webGroup = new THREE.Group();
scene.add(webGroup);
const webPoints = [];
for (let i = 0; i < 105; i++) {
  const angle = i * 2.399963;
  const radius = 2.8 + (i % 9) * 0.34;
  const z = ((i % 13) - 6) * 0.42;
  webPoints.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z));
}
const webPositions = [];
for (let i = 0; i < webPoints.length; i++) {
  for (let j = i + 1; j < webPoints.length; j++) {
    const distance = webPoints[i].distanceTo(webPoints[j]);
    if (distance < 2.0 && ((i * 7 + j * 3) % 4 === 0)) {
      webPositions.push(webPoints[i].x, webPoints[i].y, webPoints[i].z, webPoints[j].x, webPoints[j].y, webPoints[j].z);
    }
  }
}
const webGeometry = new THREE.BufferGeometry();
webGeometry.setAttribute('position', new THREE.Float32BufferAttribute(webPositions, 3));
const webLines = new THREE.LineSegments(webGeometry, new THREE.LineBasicMaterial({ color: PALETTE.ochre, transparent: true, opacity: 0.55 }));
webGroup.add(webLines);
const webDotsGeometry = new THREE.BufferGeometry();
webDotsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(webPoints.flatMap(point => [point.x, point.y, point.z]), 3));
const webDots = new THREE.Points(webDotsGeometry, new THREE.PointsMaterial({ color: PALETTE.paperWhite, size: 0.045, transparent: true, opacity: 0.8 }));
webGroup.add(webDots);

// Personal node and a larger, denser Ngũgĩ node with strong tethers.
const personalNode = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 40), clayMaterial(PALETTE.vermilion));
const ngugiNode = new THREE.Mesh(new THREE.SphereGeometry(0.88, 56, 56), clayMaterial(PALETTE.ochre));
const ngugiGroup = new THREE.Group();
ngugiGroup.add(ngugiNode);
webGroup.add(personalNode, ngugiGroup);
const tetherPositions = [];
for (let i = 0; i < 34; i++) {
  const angle = (i / 34) * Math.PI * 2;
  const y = Math.sin(angle) * 0.88;
  const z = Math.cos(angle) * 0.88;
  tetherPositions.push(0, 0, 0, 2.6 + Math.cos(angle) * 0.6, y * 1.6, z * 1.6);
}
const tetherGeo = new THREE.BufferGeometry();
tetherGeo.setAttribute('position', new THREE.Float32BufferAttribute(tetherPositions, 3));
const ngugiTethers = new THREE.LineSegments(tetherGeo, new THREE.LineBasicMaterial({ color: PALETTE.ochre, transparent: true, opacity: 0.95 }));
ngugiGroup.add(ngugiTethers);

// A set of floating spheres creates the sense of moving through a social universe.
const travellingSpheres = new THREE.Group();
scene.add(travellingSpheres);
const travelItems = [];
for (let i = 0; i < 17; i++) {
  const radius = 0.18 + (i % 4) * 0.085;
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 24), clayMaterial(i % 3 === 0 ? PALETTE.red : (i % 3 === 1 ? PALETTE.ochre : PALETTE.ink)));
  const angle = i * 2.399963;
  sphere.position.set(Math.cos(angle) * (2.3 + (i % 3)), Math.sin(angle) * (1.4 + (i % 4) * 0.4), -3 - i * 0.75);
  travellingSpheres.add(sphere);
  travelItems.push(sphere);
}

// Foreground fragment and its partly opaque shell. This remains sharp while the rear layer blurs.
const focusGroup = new THREE.Group();
focusScene.add(focusGroup);
const focusFragment = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 3), clayMaterial(PALETTE.vermilion));
focusFragment.scale.set(0.8, 0.8, 0.8);
focusGroup.add(focusFragment);
const shell = new THREE.Mesh(
  new THREE.SphereGeometry(1.8, 64, 64),
  new THREE.MeshPhysicalMaterial({ color: PALETTE.white, roughness: 0.38, metalness: 0, transparent: true, opacity: 0, transmission: 0.08, thickness: 0.4, side: THREE.DoubleSide, depthWrite: false })
);
focusGroup.add(shell);
const internalNodes = createNodeField(focusGroup, 45, 2.55, PALETTE.paperWhite, 0.018, 14);
const internalLines = createLattice(focusGroup, internalNodes.nodes, PALETTE.paperWhite, 0.28, 2);

// Small 2D-style circular motes orbit the fragment in 3D.
const fragmentOrbit = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.009, 8, 140), new THREE.MeshBasicMaterial({ color: PALETTE.ochre, transparent: true, opacity: 0.75 }));
fragmentOrbit.rotation.set(0.6, 0.4, 0.1);
focusGroup.add(fragmentOrbit);

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  focusCamera.aspect = width / height;
  focusCamera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  focusRenderer.setSize(width, height, false);
}
window.addEventListener('resize', resize);
resize();

let scrollChapter = 0;
window.addEventListener('presentation:progress', event => {
  scrollChapter = THREE.MathUtils.clamp(event.detail?.chapter || 0, 0, 10);
});

let lastFrame = 0;
function render(time) {
  requestAnimationFrame(render);
  const t = time * 0.00025;
  const chapter = scrollChapter;

  const introZoom = smooth(0.05, 0.95, chapter);
  const approach = smooth(1.25, 2.0, chapter);
  const explosion = smooth(2.0, 2.85, chapter);
  const focusIn = smooth(2.55, 3.15, chapter);
  const shellIn = smooth(3.0, 3.65, chapter);
  const shellOut = smooth(3.85, 4.35, chapter);
  const flyIn = smooth(6.0, 6.95, chapter);
  const wideIn = smooth(6.62, 7.18, chapter);
  const later = smooth(6.0, 9.7, chapter);

  // Opening sphere: small seed inside a lattice, then grows to fill the viewer's field.
  openingGroup.visible = chapter < 3.0;
  openingGroup.position.set(0, 0, 0);
  const openingScale = 0.24 + introZoom * 0.98;
  openingGroup.scale.setScalar(openingScale * (1 - explosion * 0.95));
  openingGroup.rotation.set(0.12 + chapter * 0.15, t + chapter * 0.28, chapter * 0.1);
  openingSphere.rotation.y = t * 0.8;
  openingLattice.material.opacity = 0.55 * (1 - explosion);
  orbitRingA.rotation.z += reducedMotion ? 0 : 0.0008;
  orbitRingB.rotation.x += reducedMotion ? 0 : 0.00045;

  // Companion sphere collides with the central clay sphere.
  darkBall.visible = chapter > 1.15 && chapter < 2.5;
  darkBall.position.set(-7 + approach * 6.75, 0, 0.1);
  darkBall.scale.setScalar(0.95 * (1 - explosion));
  darkBall.rotation.set(t * 2, t * 2.4, 0);

  // Exploded fragments expand outward from a common collision point.
  shards.visible = chapter > 1.95 && chapter < 4.5;
  const shardProgress = Math.max(0, explosion);
  for (let i = 0; i < shardCount; i++) {
    const direction = shardDirections[i];
    const distance = 0.35 + shardProgress * (2.1 + (i % 11) * 0.28);
    dummy.position.set(direction.x * distance, direction.y * distance, direction.z * distance);
    dummy.rotation.set(shardProgress * shardRotations[i].x, shardProgress * shardRotations[i].y, shardProgress * shardRotations[i].z);
    const scale = Math.max(0.015, (0.16 + (i % 5) * 0.022) * (1 - Math.max(0, shardProgress - 0.72) * 2.8));
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);
  }
  shards.instanceMatrix.needsUpdate = true;
  shards.material.opacity = 1 - smooth(3.7, 4.6, chapter);
  shards.material.transparent = true;

  // Focus fragment and translucent shell: the shell appears, then becomes clearer.
  focusGroup.visible = chapter > 2.35 && chapter < 5.2;
  const focusOpacity = focusIn * (1 - smooth(4.6, 5.1, chapter));
  focusFragment.visible = true;
  focusFragment.scale.setScalar(0.65 + focusIn * 0.4);
  focusFragment.rotation.set(t * 0.35 + chapter * 0.15, t * 0.6 + chapter * 0.24, chapter * 0.08);
  focusFragment.material.opacity = focusOpacity;
  focusFragment.material.transparent = true;
  const shellOpacity = shellIn * (1 - shellOut) * 0.43;
  shell.material.opacity = shellOpacity;
  shell.scale.setScalar(0.92 + shellIn * 0.17);
  internalNodes.points.material.opacity = 0.07 + shellIn * 0.32;
  internalLines.material.opacity = 0.06 + shellIn * 0.3;
  fragmentOrbit.rotation.y = t * 0.6 + chapter * 0.2;
  document.body.classList.toggle('fragment-focus', chapter > 2.75 && chapter < 4.35);

  // Fly-through: camera moves through the field of spheres; all transforms are reversible.
  travellingSpheres.visible = chapter > 5.9 && chapter < 7.2;
  travellingSpheres.position.z = 9 * flyIn;
  travellingSpheres.rotation.z = t * 0.15 + chapter * 0.08;
  for (let i = 0; i < travelItems.length; i++) {
    const item = travelItems[i];
    item.position.x += reducedMotion ? 0 : Math.sin(t * 1.2 + i) * 0.0008;
    item.rotation.y = t * (i % 4 + 1) * 0.3;
  }

  // Wider social web: zooming out reveals the small personal node and larger Ngũgĩ node.
  webGroup.visible = chapter > 6.35;
  webGroup.position.set(0, 0, 0);
  webGroup.scale.setScalar(0.18 + wideIn * 0.9 + later * 0.06);
  webGroup.rotation.set(t * 0.08, t * 0.15 + chapter * 0.025, t * 0.04);
  personalNode.position.set(-1.85, -0.3, 0.15);
  ngugiGroup.position.set(1.75, 0.22, -0.2);
  personalNode.scale.setScalar(0.7 + wideIn * 0.25);
  ngugiNode.scale.setScalar(0.72 + wideIn * 0.35);
  ngugiGroup.rotation.y = -t * 0.16;
  ngugiTethers.material.opacity = 0.1 + wideIn * 0.82;
  webLines.material.opacity = 0.18 + wideIn * 0.42;
  webDots.material.opacity = 0.18 + wideIn * 0.65;

  // Camera framing changes from intimate to spatial, then holds for the final argument.
  const cameraZ = 9.2 - introZoom * 4.2 + explosion * 1.8 + focusIn * -1.1 + flyIn * -1.2 + wideIn * 5.4;
  camera.position.z = THREE.MathUtils.lerp(camera.position.z, cameraZ, 0.08);
  camera.position.x = Math.sin(t * 0.35) * 0.05 + flyIn * Math.sin(chapter * 0.9) * 0.45;
  camera.position.y = Math.cos(t * 0.25) * 0.035 + flyIn * Math.cos(chapter * 0.8) * 0.28;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
  focusRenderer.render(focusScene, focusCamera);
}
requestAnimationFrame(render);
