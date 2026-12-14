import * as THREE from 'three';
import {
  createGrassTexture,
  createIndianFlagTexture,
  createPaverTexture,
  createRoadTexture,
} from './textures.js';

export function buildCampusSite(scene) {
  const siteGroup = new THREE.Group();
  siteGroup.name = 'CampusSite';

  const nightLights = [];
  const siteLabels = [];

  // 1. Ground Terrain & Outer Surrounds
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.15;
  outerGround.receiveShadow = true;
  siteGroup.add(outerGround);

  // Main Campus Paved Plot
  const campusPaverTex = createPaverTexture('#cbd5e1', '#94a3b8', 22, 20);
  const campusBase = new THREE.Mesh(
    new THREE.BoxGeometry(132, 0.3, 132),
    new THREE.MeshStandardMaterial({ map: campusPaverTex, roughness: 0.85, metalness: 0.05 })
  );
  campusBase.position.set(0, -0.15, 0);
  campusBase.receiveShadow = true;
  siteGroup.add(campusBase);

  // 2. Perimeter Boundary Wall (modern concrete + vertical charcoal slats)
  buildPerimeterWall(siteGroup);

  // 3. Connecting Road on the Right (East side: X = +41)
  const roadGroup = buildCampusRoad(nightLights);
  siteGroup.add(roadGroup);
  siteLabels.push({ text: 'CAMPUS ROAD', position: new THREE.Vector3(41, 2.2, -10), type: 'site' });

  // 4. Entrance Gate & Central Boulevard (X = -8, Z = +33 to +66)
  const entranceGroup = buildEntrancePromenade(nightLights);
  siteGroup.add(entranceGroup);
  siteLabels.push({ text: 'MAIN ENTRANCE', position: new THREE.Vector3(-8, 6.2, 64), type: 'site' });

  // 5. Four Landscaped Gardens (exact sketch positions)
  // Upper Courtyard Garden (just in front of Main Block)
  siteGroup.add(buildGarden({ x: -8, z: -29, w: 46, d: 10, treeCount: 6, benches: 3, seed: 11 }, nightLights));
  siteLabels.push({ text: 'North Garden', position: new THREE.Vector3(-8, 2.4, -29), type: 'site' });

  // Lower Courtyard Garden (just behind New Block)
  siteGroup.add(buildGarden({ x: -8, z: 12, w: 44, d: 8.5, treeCount: 5, benches: 2, seed: 23 }, nightLights));
  siteLabels.push({ text: 'Courtyard Garden', position: new THREE.Vector3(-8, 2.4, 12), type: 'site' });

  // Bottom-Left Garden
  siteGroup.add(buildGarden({ x: -37, z: 49, w: 34, d: 19, treeCount: 7, benches: 3, seed: 37 }, nightLights));
  siteLabels.push({ text: 'West Lawn Garden', position: new THREE.Vector3(-37, 2.4, 49), type: 'site' });

  // Bottom-Right Garden
  siteGroup.add(buildGarden({ x: 20, z: 49, w: 26, d: 19, treeCount: 6, benches: 2, seed: 53 }, nightLights));
  siteLabels.push({ text: 'East Lawn Garden', position: new THREE.Vector3(20, 2.4, 49), type: 'site' });

  // 6. Central Circular Flag Plaza & Animated Indian Flag
  const { plazaGroup, flagMesh, flagUniforms } = buildFlagPlaza(nightLights);
  siteGroup.add(plazaGroup);
  siteLabels.push({ text: 'FLAG PLAZA', position: new THREE.Vector3(-8, 17.5, -8.5), type: 'site' });

  // Decorative perimeter trees outside wall
  addOuterTrees(siteGroup);

  scene.add(siteGroup);

  return {
    siteGroup,
    flagMesh,
    flagUniforms,
    nightLights,
    siteLabels,
  };
}

function buildPerimeterWall(parent) {
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.2 });
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });

  // North, West, East walls
  const walls = [
    { x: 0, z: -65.5, w: 132, d: 0.8 },
    { x: -65.5, z: 0, w: 0.8, d: 132 },
    { x: 65.5, z: 0, w: 0.8, d: 132 },
    // South wall split around entrance (X = -8, width 16) and road (X = 41, width 11)
    { x: -41, z: 65.5, w: 50, d: 0.8 },
    { x: 17.5, z: 65.5, w: 35, d: 0.8 },
    { x: 56.5, z: 65.5, w: 18, d: 0.8 },
  ];

  walls.forEach((cfg) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, 1.5, cfg.d), wallMat);
    base.position.set(cfg.x, 0.75, cfg.z);
    base.castShadow = true;
    base.receiveShadow = true;
    parent.add(base);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.15, 0.18, cfg.d + 0.2), capMat);
    cap.position.set(cfg.x, 1.59, cfg.z);
    parent.add(cap);

    // Architectural top railing
    const rail = new THREE.Mesh(new THREE.BoxGeometry(cfg.w * 0.98, 0.55, cfg.d * 0.35), slatMat);
    rail.position.set(cfg.x, 1.95, cfg.z);
    parent.add(rail);
  });
}

function buildCampusRoad(nightLights) {
  const group = new THREE.Group();
  const roadTex = createRoadTexture();
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85, metalness: 0.05 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });

  // Main N-S road running along X = 41 from Z = -46 to Z = 65
  const roadLen = 112;
  const road = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, roadLen), roadMat);
  road.position.set(41, 0.04, 9.5);
  road.receiveShadow = true;
  group.add(road);

  // Curbs
  [-4.85, 4.85].forEach((dx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, roadLen), curbMat);
    curb.position.set(41 + dx, 0.08, 9.5);
    curb.receiveShadow = true;
    group.add(curb);
  });

  // Spur connectors into Main Block (Z = -46) and New Block (Z = 25)
  const spurMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const mainSpur = new THREE.Mesh(new THREE.BoxGeometry(11, 0.07, 7), spurMat);
  mainSpur.position.set(34, 0.035, -45);
  mainSpur.receiveShadow = true;
  group.add(mainSpur);

  const newSpur = new THREE.Mesh(new THREE.BoxGeometry(11, 0.07, 7), spurMat);
  newSpur.position.set(34, 0.035, 25);
  newSpur.receiveShadow = true;
  group.add(newSpur);

  // Modern Streetlamps along the road
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.2,
  });

  for (let z = -36; z <= 56; z += 18) {
    const lamp = new THREE.Group();
    lamp.position.set(46.3, 0, z);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 10), poleMat);
    pole.position.y = 2.6;
    pole.castShadow = true;
    lamp.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.14), poleMat);
    arm.position.set(-0.65, 5.15, 0);
    lamp.add(arm);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.3), bulbMat.clone());
    head.position.set(-1.15, 5.08, 0);
    lamp.add(head);

    const point = new THREE.PointLight(0xfef08a, 0, 18, 1.8);
    point.position.set(-1.15, 4.8, 0);
    lamp.add(point);
    nightLights.push({ light: point, bulb: head.material, maxIntensity: 6 });

    group.add(lamp);
  }

  return group;
}

function buildEntrancePromenade(nightLights) {
  const group = new THREE.Group();
  const walkTex = createPaverTexture('#e2e8f0', '#94a3b8', 4, 10);
  const walkMat = new THREE.MeshStandardMaterial({ map: walkTex, roughness: 0.7 });

  // Central promenade from Z = +66 to New Block portico Z = +31
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 35), walkMat);
  walkway.position.set(-8, 0.05, 48.5);
  walkway.receiveShadow = true;
  group.add(walkway);

  // Dark granite border strips
  const stripMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  [-6.2, 6.2].forEach((dx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 35), stripMat);
    strip.position.set(-8 + dx, 0.07, 48.5);
    group.add(strip);
  });

  // Modern Architectural Entrance Archway at Z = 65
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.3 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });

  [-7.2, 7.2].forEach((dx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5.2, 1.8), pillarMat);
    pillar.position.set(-8 + dx, 2.6, 65.2);
    pillar.castShadow = true;
    group.add(pillar);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.4, 1.9), accentMat);
    trim.position.set(-8 + dx, 4.9, 65.2);
    group.add(trim);
  });

  // Cantilevered Entrance Canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(18, 0.55, 3.6), accentMat);
  canopy.position.set(-8, 5.35, 65.2);
  canopy.castShadow = true;
  group.add(canopy);

  const soffit = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.12, 3.1), woodMat);
  soffit.position.set(-8, 5.05, 65.2);
  group.add(soffit);

  // Entrance sign bar
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.75, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.35 })
  );
  sign.position.set(-8, 5.5, 67.05);
  group.add(sign);

  // Gate spotlights
  const gateLight = new THREE.PointLight(0xbae6fd, 0, 22, 1.5);
  gateLight.position.set(-8, 4.8, 64.5);
  group.add(gateLight);
  nightLights.push({ light: gateLight, bulb: null, maxIntensity: 8 });

  return group;
}

function buildGarden({ x, z, w, d, treeCount, benches, seed }, nightLights) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Stone planter curb
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
  const curb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, d), curbMat);
  curb.position.y = 0.14;
  curb.receiveShadow = true;
  curb.castShadow = true;
  group.add(curb);

  // Grass bed
  const grassTex = createGrassTexture(Math.max(2, Math.round(w / 6)), Math.max(2, Math.round(d / 6)));
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.7, 0.32, d - 0.7),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 })
  );
  lawn.position.y = 0.18;
  lawn.receiveShadow = true;
  group.add(lawn);

  // Cross footpath pavers inside garden
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 });
  const path = new THREE.Mesh(new THREE.BoxGeometry(w - 0.8, 0.35, 1.5), pathMat);
  path.position.y = 0.18;
  path.receiveShadow = true;
  group.add(path);

  // Deterministic pseudo-random helper
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Modern sculpted trees
  for (let i = 0; i < treeCount; i++) {
    const tx = (rand() - 0.5) * (w - 4.2);
    const tz = (rand() > 0.5 ? 1 : -1) * (1.8 + rand() * (d / 2 - 2.6));
    const scale = 0.8 + rand() * 0.55;
    const tree = createTree(scale, i % 2 === 0);
    tree.position.set(tx, 0.34, tz);
    group.add(tree);
  }

  // Ornamental shrubs & flowering beds
  const shrubColors = [0x15803d, 0x16a34a, 0x22c55e, 0xf43f5e, 0xfbbf24];
  for (let i = 0; i < Math.round(w / 2.2); i++) {
    const sx = (rand() - 0.5) * (w - 2.5);
    const sz = (rand() - 0.5) * (d - 2.5);
    if (Math.abs(sz) < 1.1) continue;
    const r = 0.32 + rand() * 0.35;
    const shrub = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      new THREE.MeshStandardMaterial({
        color: shrubColors[Math.floor(rand() * shrubColors.length)],
        roughness: 0.85,
      })
    );
    shrub.position.set(sx, 0.32 + r * 0.65, sz);
    shrub.castShadow = true;
    group.add(shrub);
  }

  // Modern park benches
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
  for (let i = 0; i < benches; i++) {
    const bx = ((i + 1) / (benches + 1) - 0.5) * (w - 6);
    const bench = new THREE.Group();
    bench.position.set(bx, 0.35, 1.25);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.65), woodMat);
    seat.position.y = 0.45;
    seat.castShadow = true;
    bench.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.08), woodMat);
    back.position.set(0, 0.72, 0.28);
    back.rotation.x = -0.15;
    bench.add(back);

    [-0.85, 0.85].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.55), frameMat);
      leg.position.set(lx, 0.22, 0);
      bench.add(leg);
    });

    group.add(bench);
  }

  // Garden bollard lights
  const bollardBulb = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.15,
  });
  [-w * 0.32, w * 0.32].forEach((lx) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5 })
    );
    post.position.set(lx, 0.75, -1.1);
    group.add(post);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 8), bollardBulb);
    cap.position.set(lx, 1.12, -1.1);
    group.add(cap);

    const light = new THREE.PointLight(0xfde68a, 0, 10, 2);
    light.position.set(lx, 1.2, -1.1);
    group.add(light);
    nightLights.push({ light, bulb: bollardBulb, maxIntensity: 2.4 });
  });

  return group;
}

function buildFlagPlaza(nightLights) {
  const plazaGroup = new THREE.Group();
  plazaGroup.position.set(-8, 0, -8.5);

  const outerStone = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
  const darkGranite = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const warmStone = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });

  // Outer circular paved roundabout
  const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.8, 0.14, 48), outerStone);
  outerRing.position.y = 0.07;
  outerRing.receiveShadow = true;
  plazaGroup.add(outerRing);

  // Decorative dark radial ring
  const midRing = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.4, 0.18, 48), darkGranite);
  midRing.position.y = 0.09;
  midRing.receiveShadow = true;
  plazaGroup.add(midRing);

  // Inner circular flowerbed / lawn ring
  const grassRing = new THREE.Mesh(
    new THREE.CylinderGeometry(10.6, 10.6, 0.22, 48),
    new THREE.MeshStandardMaterial({ map: createGrassTexture(4, 4), roughness: 0.9 })
  );
  grassRing.position.y = 0.11;
  grassRing.receiveShadow = true;
  plazaGroup.add(grassRing);

  // Stepped circular granite dais at center
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.7, 0.45, 36), darkGranite);
  step1.position.y = 0.35;
  step1.castShadow = true;
  step1.receiveShadow = true;
  plazaGroup.add(step1);

  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.45, 36), warmStone);
  step2.position.y = 0.8;
  step2.castShadow = true;
  step2.receiveShadow = true;
  plazaGroup.add(step2);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 1.0, 24), darkGranite);
  plintPositionAndAdd(plinth, 1.5, plazaGroup);

  // Brushed Steel Flagpole
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.88, roughness: 0.2 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 14.5, 16), poleMat);
  pole.position.y = 9.0;
  pole.castShadow = true;
  plazaGroup.add(pole);

  // Gold finial at top of flagpole
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
  );
  finial.position.y = 16.35;
  plazaGroup.add(finial);

  // Animated Indian Flag Cloth
  const flagWidth = 4.6;
  const flagHeight = 3.0;
  const flagGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 28, 16);
  // Shift pivot to left edge (hoist)
  flagGeo.translate(flagWidth / 2, 0, 0);

  const flagTex = createIndianFlagTexture();
  const flagUniforms = {
    uTime: { value: 0 },
  };

  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    side: THREE.DoubleSide,
    roughness: 0.65,
    metalness: 0.05,
  });

  // Inject vertex wave animation cleanly using onBeforeCompile
  flagMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = flagUniforms.uTime;
    shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float distRatio = clamp(position.x / ${flagWidth.toFixed(1)}, 0.0, 1.0);
       float wave = sin(position.x * 2.2 - uTime * 4.2) * 0.24 * distRatio;
       float flutter = cos(position.y * 2.8 - uTime * 3.1) * 0.08 * distRatio;
       transformed.z += wave + flutter;
       transformed.y -= 0.12 * distRatio * distRatio;
      `
    );
  };

  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.14, 14.5, 0);
  flagMesh.castShadow = true;
  plazaGroup.add(flagMesh);

  // Flag uplight for Night mode
  const flagSpot = new THREE.PointLight(0xffffff, 0, 26, 1.3);
  flagSpot.position.set(2.5, 4.5, 3.0);
  plazaGroup.add(flagSpot);
  nightLights.push({ light: flagSpot, bulb: null, maxIntensity: 12 });

  return { plazaGroup, flagMesh, flagUniforms };
}

function plintPositionAndAdd(mesh, y, parent) {
  mesh.position.y = y;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function createTree(scale = 1, roundCanopy = true) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const leafColors = [0x15803d, 0x16a34a, 0x166534];
  const leafMat = new THREE.MeshStandardMaterial({
    color: leafColors[roundCanopy ? 0 : 1],
    roughness: 0.85,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.2, 8), trunkMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  tree.add(trunk);

  if (roundCanopy) {
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), leafMat);
    c1.position.y = 2.85;
    c1.castShadow = true;
    tree.add(c1);

    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), leafMat);
    c2.position.set(0.55, 2.5, 0.35);
    c2.castShadow = true;
    tree.add(c2);
  } else {
    // Layered architectural conifer/ashoka tree
    [2.1, 3.0, 3.8].forEach((y, idx) => {
      const r = 1.25 - idx * 0.28;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 1.45, 9), leafMat);
      cone.position.y = y;
      cone.castShadow = true;
      tree.add(cone);
    });
  }

  tree.scale.setScalar(scale);
  return tree;
}

function addOuterTrees(parent) {
  const spots = [
    [-74, -55], [-74, -20], [-74, 15], [-74, 50],
    [74, -50], [74, -10], [74, 30], [74, 58],
    [-45, -74], [-10, -74], [25, -74], [55, -74],
  ];
  spots.forEach(([x, z], i) => {
    const t = createTree(1.25 + (i % 3) * 0.2, i % 2 === 0);
    t.position.set(x, -0.15, z);
    parent.add(t);
  });
}

