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
    new THREE.PlaneGeometry(620, 620),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.set(0, -0.15, 40);
  outerGround.receiveShadow = true;
  siteGroup.add(outerGround);

  // Main Campus Paved Plot (Academic Zone: Z -66..+66)
  const campusPaverTex = createPaverTexture('#cbd5e1', '#94a3b8', 22, 20);
  const campusBase = new THREE.Mesh(
    new THREE.BoxGeometry(132, 0.3, 132),
    new THREE.MeshStandardMaterial({ map: campusPaverTex, roughness: 0.85, metalness: 0.05 })
  );
  campusBase.position.set(0, -0.15, 0);
  campusBase.receiveShadow = true;
  siteGroup.add(campusBase);

  // Extended South Campus Plot (Grounds, Approach Road & Front Gate: Z +66..+152)
  const southPaverTex = createPaverTexture('#cbd5e1', '#94a3b8', 22, 14);
  const southBase = new THREE.Mesh(
    new THREE.BoxGeometry(132, 0.3, 86),
    new THREE.MeshStandardMaterial({ map: southPaverTex, roughness: 0.85, metalness: 0.05 })
  );
  southBase.position.set(0, -0.15, 109);
  southBase.receiveShadow = true;
  siteGroup.add(southBase);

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

  // 7. Entrance Continuation: Approach Road, West/East Grounds, Front Gate & Outer Main Road
  buildEntranceContinuation(siteGroup, nightLights, siteLabels);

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

  // North, West, East & Outer South walls (enclosing both Academic Campus & Grounds)
  const walls = [
    { x: 0, z: -65.5, w: 132, d: 0.8 },
    { x: -65.5, z: 40, w: 0.8, d: 211 },
    { x: 65.5, z: 40, w: 0.8, d: 211 },
    // Outer South perimeter wall at Z = +145.5 split around Front Gate (X = -8, opening 20)
    { x: -41.75, z: 145.5, w: 47.5, d: 0.8 },
    { x: 33.75, z: 145.5, w: 63.5, d: 0.8 },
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
    [-74, -55], [-74, -20], [-74, 15], [-74, 50], [-74, 90], [-74, 128],
    [74, -50], [74, -10], [74, 30], [74, 65], [74, 102], [74, 136],
    [-45, -74], [-10, -74], [25, -74], [55, -74],
  ];
  spots.forEach(([x, z], i) => {
    const t = createTree(1.25 + (i % 3) * 0.2, i % 2 === 0);
    t.position.set(x, -0.15, z);
    parent.add(t);
  });
}

/* ============================================================================
   ENTRANCE CONTINUATION: Approach Road, West/East Grounds, Front Gate & Outer Road
   ============================================================================ */
function buildEntranceContinuation(parent, nightLights, siteLabels) {
  const group = new THREE.Group();
  group.name = 'EntranceContinuation';

  const roadTex = createRoadTexture();
  roadTex.repeat.set(1, 3.5);
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85, metalness: 0.05 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });

  // 1. Central Approach Road (Z = +65.5 to Z = +150, centered at X = -8)
  const approachLen = 84.5;
  const approachZ = 107.75;
  const approachRoad = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.09, approachLen), roadMat);
  approachRoad.position.set(-8, 0.045, approachZ);
  approachRoad.receiveShadow = true;
  group.add(approachRoad);

  // Curbs & Sidewalks flanking the Approach Road
  [-5.65, 5.65].forEach((dx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, approachLen), curbMat);
    curb.position.set(-8 + dx, 0.08, approachZ);
    group.add(curb);
  });
  [-7.2, 7.2].forEach((dx) => {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, approachLen), sidewalkMat);
    walk.position.set(-8 + dx, 0.06, approachZ);
    walk.receiveShadow = true;
    group.add(walk);
  });

  // East Road Connector (links Approach Road X = -8 to Campus Road X = +41 along Z = +68.5)
  const connLen = 48.5;
  const connTex = createRoadTexture();
  connTex.repeat.set(1, 2);
  const connRoad = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, 0.085, connLen),
    new THREE.MeshStandardMaterial({ map: connTex, roughness: 0.85 })
  );
  connRoad.rotation.y = Math.PI / 2;
  connRoad.position.set(16.75, 0.042, 68.5);
  connRoad.receiveShadow = true;
  group.add(connRoad);

  // Streetlamps along Approach Road
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.2,
  });

  for (let z = 78; z <= 138; z += 20) {
    [-16.1, 0.1].forEach((lx, sideIdx) => {
      const lamp = new THREE.Group();
      lamp.position.set(lx, 0, z);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.0, 10), poleMat);
      pole.position.y = 2.5;
      pole.castShadow = true;
      lamp.add(pole);

      const dir = sideIdx === 0 ? 1 : -1;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.14), poleMat);
      arm.position.set(dir * 0.6, 4.95, 0);
      lamp.add(arm);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.28), bulbMat.clone());
      head.position.set(dir * 1.1, 4.88, 0);
      lamp.add(head);

      const pt = new THREE.PointLight(0xfef08a, 0, 18, 1.8);
      pt.position.set(dir * 1.1, 4.6, 0);
      lamp.add(pt);
      nightLights.push({ light: pt, bulb: head.material, maxIntensity: 5.5 });

      group.add(lamp);
    });
  }

  siteLabels.push({ text: 'APPROACH ROAD', position: new THREE.Vector3(-8, 2.2, 108), type: 'site' });

  // 2. West Ground (Left Sports & Athletics Field: X = -40, Z = 107)
  group.add(buildSportsGround({ x: -40, z: 107, w: 46, d: 68, variant: 'football' }));
  siteLabels.push({ text: 'WEST GROUND', position: new THREE.Vector3(-40, 3.0, 107), type: 'site' });

  // 3. East Ground (Right Multi-Sport & Parade Ground: X = 32, Z = 109)
  group.add(buildSportsGround({ x: 32, z: 109, w: 60, d: 62, variant: 'multisport' }));
  siteLabels.push({ text: 'EAST GROUND', position: new THREE.Vector3(32, 3.0, 109), type: 'site' });

  // 4. Grand Outer Front Gate ("Font Gate") at X = -8, Z = 145.5
  group.add(buildFrontGate(nightLights));
  siteLabels.push({ text: 'FRONT GATE', position: new THREE.Vector3(-8, 7.6, 145.5), type: 'site' });

  // 5. Outer Main Road (Horizontal E-W Highway at Z = +157)
  const mainRoadLen = 260;
  const hwTex = createRoadTexture();
  hwTex.repeat.set(1, 9);
  const highway = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.09, mainRoadLen),
    new THREE.MeshStandardMaterial({ map: hwTex, roughness: 0.85, metalness: 0.05 })
  );
  highway.rotation.y = Math.PI / 2;
  highway.position.set(0, 0.045, 157);
  highway.receiveShadow = true;
  group.add(highway);

  // Highway curbs
  [-7.25, 7.25].forEach((dz) => {
    const hCurb = new THREE.Mesh(new THREE.BoxGeometry(mainRoadLen, 0.16, 0.5), curbMat);
    hCurb.position.set(0, 0.08, 157 + dz);
    group.add(hCurb);
  });

  // Zebra crosswalk at Front Gate entrance
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  for (let x = -13; x <= -3; x += 1.6) {
    const zebra = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.11, 3.4), stripeMat);
    zebra.position.set(x, 0.055, 152.2);
    group.add(zebra);
  }

  siteLabels.push({ text: 'MAIN ROAD', position: new THREE.Vector3(28, 2.2, 157), type: 'site' });

  parent.add(group);
}

function buildSportsGround({ x, z, w, d, variant }) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  // Perimeter stone border
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.28, d),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 })
  );
  curb.position.y = 0.14;
  curb.receiveShadow = true;
  g.add(curb);

  // Lush Turf Ground
  const grassTex = createGrassTexture(Math.round(w / 7), Math.round(d / 7));
  const turf = new THREE.Mesh(
    new THREE.BoxGeometry(w - 1.2, 0.32, d - 1.2),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 })
  );
  turf.position.y = 0.17;
  turf.receiveShadow = true;
  g.add(turf);

  const lineMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

  if (variant === 'football') {
    // Field boundary lines
    const fw = w - 8;
    const fd = d - 10;
    const lines = [
      { x: 0, z: -fd / 2, w: fw, d: 0.32 },
      { x: 0, z: fd / 2, w: fw, d: 0.32 },
      { x: 0, z: 0, w: fw, d: 0.28 }, // Halfway line
      { x: -fw / 2, z: 0, w: 0.32, d: fd },
      { x: fw / 2, z: 0, w: 0.32, d: fd },
    ];
    lines.forEach((l) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l.w, 0.04, l.d), lineMat);
      m.position.set(l.x, 0.35, l.z);
      g.add(m);
    });

    // Center circle
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.6, 4.95, 32), lineMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.35;
    g.add(ring);

    // Goalposts at North & South ends
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.3 });
    [-fd / 2, fd / 2].forEach((gz) => {
      [-2.8, 2.8].forEach((gx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 8), postMat);
        post.position.set(gx, 1.4, gz);
        g.add(post);
      });
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.7, 8), postMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 2.5, gz);
      g.add(bar);
    });
  } else {
    // Multi-sport court + open ground lawn
    const court = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.06, 15),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.75 })
    );
    court.position.set(0, 0.34, -12);
    court.receiveShadow = true;
    g.add(court);

    // Court white border & center line
    [
      { x: 0, z: -19.2, w: 23.2, d: 0.24 },
      { x: 0, z: -4.8, w: 23.2, d: 0.24 },
      { x: -11.6, z: -12, w: 0.24, d: 14.6 },
      { x: 11.6, z: -12, w: 0.24, d: 14.6 },
      { x: 0, z: -12, w: 0.24, d: 14.6 },
    ].forEach((l) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l.w, 0.03, l.d), lineMat);
      m.position.set(l.x, 0.38, l.z);
      g.add(m);
    });

    // Basketball hoops
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
    [-12.2, 12.2].forEach((px) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.6, 8), poleMat);
      pole.position.set(px, 2.1, -12);
      g.add(pole);

      const board = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 1.6), lineMat);
      board.position.set(px + (px < 0 ? 0.45 : -0.45), 3.45, -12);
      g.add(board);
    });

    // Open parade/assembly circle in southern half
    const track = new THREE.Mesh(
      new THREE.RingGeometry(11, 13.5, 40),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
    );
    track.rotation.x = -Math.PI / 2;
    track.position.set(0, 0.34, 12);
    g.add(track);
  }

  // Shade trees along outer edges of the ground
  const corners = [
    [-w / 2 + 2.2, -d / 2 + 2.2],
    [w / 2 - 2.2, -d / 2 + 2.2],
    [-w / 2 + 2.2, d / 2 - 2.2],
    [w / 2 - 2.2, d / 2 - 2.2],
    [-w / 2 + 2.2, 0],
    [w / 2 - 2.2, 0],
  ];
  corners.forEach(([tx, tz], i) => {
    const t = createTree(1.0 + (i % 2) * 0.2, i % 2 === 0);
    t.position.set(tx, 0.32, tz);
    g.add(t);
  });

  return g;
}

function buildFrontGate(nightLights) {
  const gate = new THREE.Group();
  gate.position.set(-8, 0, 145.5);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.3 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });

  // Grand Flanking Gate Pillars
  [-9.8, 9.8].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.2, 2.4), stoneMat);
    pillar.position.set(px, 3.1, 0);
    pillar.castShadow = true;
    gate.add(pillar);

    const band = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.55, 2.55), darkMat);
    band.position.set(px, 5.7, 0);
    gate.add(band);
  });

  // Wide Cantilevered Gatehouse Canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(24, 0.7, 4.6), darkMat);
  canopy.position.set(0, 6.45, 0);
  canopy.castShadow = true;
  gate.add(canopy);

  const soffit = new THREE.Mesh(new THREE.BoxGeometry(23, 0.14, 4.0), woodMat);
  soffit.position.set(0, 6.08, 0);
  gate.add(soffit);

  // Illuminated Front Sign Fascia
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.9, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.45 })
  );
  sign.position.set(0, 6.55, 2.35);
  gate.add(sign);

  // Open Sliding Gate Wings
  [-6.8, 6.8].forEach((gx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 0.18), metalMat);
    wing.position.set(gx, 1.2, 0);
    wing.castShadow = true;
    gate.add(wing);
  });

  // Security Guard Cabin beside right pillar
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.9, 3.2), stoneMat);
  cabin.position.set(12.8, 1.45, -1.6);
  cabin.castShadow = true;
  gate.add(cabin);

  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.25, 3.8), darkMat);
  cabinRoof.position.set(12.8, 3.0, -1.6);
  gate.add(cabinRoof);

  const cabinWindow = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.1, 0.1),
    new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.5 })
  );
  cabinWindow.position.set(12.8, 1.8, 0.02);
  gate.add(cabinWindow);

  // Night Gate Spotlights
  const gateLight = new THREE.PointLight(0xbae6fd, 0, 28, 1.4);
  gateLight.position.set(0, 5.8, 2.2);
  gate.add(gateLight);
  nightLights.push({ light: gateLight, bulb: null, maxIntensity: 10 });

  return gate;
}

