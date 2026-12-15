import * as THREE from 'three';

const SHIRT_COLORS = [
  0x2563eb, 0x0ea5e9, 0xe11d48, 0x16a34a, 0xd97706,
  0x7c3aed, 0xf8fafc, 0x0d9488, 0x475569, 0xec4899,
];
const PANTS_COLORS = [0x1e293b, 0x334155, 0x1e3a8a, 0x292524, 0x3f3f46];
const SKIN_TONES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac];
const HAIR_COLORS = [0x0f172a, 0x1c1917, 0x451a03];
const BAG_COLORS = [0x0f172a, 0x991b1b, 0x1d4ed8, 0x065f46, 0xb45309];

// Shared geometries for high performance with 150+ students
const GEO = {
  head: new THREE.SphereGeometry(0.16, 10, 10),
  hair: new THREE.SphereGeometry(0.168, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
  torso: new THREE.BoxGeometry(0.32, 0.44, 0.18),
  backpack: new THREE.BoxGeometry(0.24, 0.3, 0.12),
  arm: new THREE.BoxGeometry(0.1, 0.36, 0.1),
  leg: new THREE.BoxGeometry(0.12, 0.42, 0.12),
};

// Shift arm & leg pivots to top joint so rotation swings naturally
GEO.arm.translate(0, -0.16, 0);
GEO.leg.translate(0, -0.2, 0);

function pick(arr, seed) {
  return arr[Math.abs(Math.floor(seed)) % arr.length];
}

/**
 * Creates a stylized 3D student figure (~1.35 world units tall)
 */
function createStudentMesh(seed, { hasBag = true, seated = false } = {}) {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: pick(SKIN_TONES, seed * 3), roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: pick(SHIRT_COLORS, seed * 7), roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pick(PANTS_COLORS, seed * 11), roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: pick(HAIR_COLORS, seed * 5), roughness: 0.85 });

  // Body pivot (used for stride bob or seated height)
  const body = new THREE.Group();
  body.position.y = seated ? 0.34 : 0.44;
  root.add(body);

  // Torso
  const torso = new THREE.Mesh(GEO.torso, shirtMat);
  torso.position.y = 0.24;
  torso.castShadow = true;
  body.add(torso);

  // Backpack
  if (hasBag && !seated) {
    const bagMat = new THREE.MeshStandardMaterial({ color: pick(BAG_COLORS, seed * 13), roughness: 0.7 });
    const bag = new THREE.Mesh(GEO.backpack, bagMat);
    bag.position.set(0, 0.25, -0.14);
    bag.castShadow = true;
    body.add(bag);
  }

  // Head & Hair
  const head = new THREE.Mesh(GEO.head, skinMat);
  head.position.y = 0.61;
  head.castShadow = true;
  body.add(head);

  const hair = new THREE.Mesh(GEO.hair, hairMat);
  hair.position.y = 0.63;
  body.add(hair);

  // Arms
  const leftArm = new THREE.Mesh(GEO.arm, shirtMat);
  leftArm.position.set(-0.22, 0.42, 0);
  body.add(leftArm);

  const rightArm = new THREE.Mesh(GEO.arm, shirtMat);
  rightArm.position.set(0.22, 0.42, 0);
  body.add(rightArm);

  // Legs
  const leftLeg = new THREE.Mesh(GEO.leg, pantsMat);
  leftLeg.position.set(-0.085, 0.04, 0);
  leftLeg.castShadow = true;
  body.add(leftLeg);

  const rightLeg = new THREE.Mesh(GEO.leg, pantsMat);
  rightLeg.position.set(0.085, 0.04, 0);
  rightLeg.castShadow = true;
  body.add(rightLeg);

  if (seated) {
    leftLeg.rotation.x = -Math.PI / 2.2;
    rightLeg.rotation.x = -Math.PI / 2.2;
    leftArm.rotation.x = -0.65;
    rightArm.rotation.x = -0.65;
  }

  return { root, body, leftArm, rightArm, leftLeg, rightLeg };
}

/**
 * Builds all outdoor campus walkers, garden visitors, indoor corridor walkers,
 * and students seated/working inside rooms.
 */
export function buildCampusStudents(scene, arch) {
  const outdoorGroup = new THREE.Group();
  outdoorGroup.name = 'CampusStudentsOutdoor';
  scene.add(outdoorGroup);

  const walkers = [];
  const idlers = [];
  const indoorFloorGroups = [];

  let seed = 1;
  const nextSeed = () => (seed += 17);

  // ---------------------------------------------------------------------------
  // 1. OUTDOOR CAMPUS WALKING PATHS (matches Entrance, Gardens, Flag Plaza, Road)
  // ---------------------------------------------------------------------------
  const outdoorRoutes = [
    // Entrance Gate -> Promenade -> New Block Portico (and back)
    {
      points: [
        new THREE.Vector3(-10, 0.1, 66),
        new THREE.Vector3(-10, 0.1, 50),
        new THREE.Vector3(-9.5, 0.1, 34),
        new THREE.Vector3(-6.5, 0.1, 34),
        new THREE.Vector3(-6, 0.1, 50),
        new THREE.Vector3(-6, 0.1, 66),
      ],
      count: 10,
      speed: 2.3,
    },
    // Flag Plaza Circular Loop (around the central Indian flag)
    {
      points: createCircleWaypoints(-8, -8.5, 13.0, 14, 0.14),
      count: 10,
      speed: 2.0,
    },
    // Campus Road Sidewalk (connecting New Block east side up to Main Block)
    {
      points: [
        new THREE.Vector3(35.6, 0.1, 58),
        new THREE.Vector3(35.6, 0.1, 25),
        new THREE.Vector3(35.6, 0.1, -8),
        new THREE.Vector3(35.6, 0.1, -44),
        new THREE.Vector3(33.5, 0.1, -44),
        new THREE.Vector3(33.5, 0.1, -8),
        new THREE.Vector3(33.5, 0.1, 25),
        new THREE.Vector3(33.5, 0.1, 58),
      ],
      count: 9,
      speed: 2.5,
    },
    // Courtyard Walkway connecting New Block back -> Courtyard Garden -> Flag Plaza -> North Garden -> Main Block
    {
      points: [
        new THREE.Vector3(-22, 0.1, 16),
        new THREE.Vector3(-22, 0.1, -8.5),
        new THREE.Vector3(-22, 0.1, -36),
        new THREE.Vector3(6, 0.1, -36),
        new THREE.Vector3(6, 0.1, -8.5),
        new THREE.Vector3(6, 0.1, 16),
      ],
      count: 10,
      speed: 2.1,
    },
    // West Lawn Garden path
    {
      points: [
        new THREE.Vector3(-51, 0.34, 49),
        new THREE.Vector3(-23, 0.34, 49),
        new THREE.Vector3(-23, 0.34, 47.8),
        new THREE.Vector3(-51, 0.34, 47.8),
      ],
      count: 4,
      speed: 1.7,
    },
    // East Lawn Garden path
    {
      points: [
        new THREE.Vector3(9, 0.34, 49),
        new THREE.Vector3(31, 0.34, 49),
        new THREE.Vector3(31, 0.34, 47.8),
        new THREE.Vector3(9, 0.34, 47.8),
      ],
      count: 4,
      speed: 1.7,
    },
    // Approach Road sidewalks (Front Gate Z=150 up to Inner Entrance Z=66)
    {
      points: [
        new THREE.Vector3(-15.2, 0.14, 150),
        new THREE.Vector3(-15.2, 0.14, 66),
        new THREE.Vector3(-0.8, 0.14, 66),
        new THREE.Vector3(-0.8, 0.14, 150),
      ],
      count: 10,
      speed: 2.35,
    },
    // West Ground perimeter jogging & field track
    {
      points: [
        new THREE.Vector3(-58, 0.34, 78),
        new THREE.Vector3(-22, 0.34, 78),
        new THREE.Vector3(-22, 0.34, 136),
        new THREE.Vector3(-58, 0.34, 136),
      ],
      count: 6,
      speed: 2.6,
    },
    // East Ground track & multi-sport court loop
    {
      points: [
        new THREE.Vector3(8, 0.34, 84),
        new THREE.Vector3(56, 0.34, 84),
        new THREE.Vector3(56, 0.34, 134),
        new THREE.Vector3(8, 0.34, 134),
      ],
      count: 6,
      speed: 2.2,
    },
  ];

  outdoorRoutes.forEach((route) => {
    for (let i = 0; i < route.count; i++) {
      const s = nextSeed();
      const fig = createStudentMesh(s, { hasBag: i % 3 !== 0 });
      outdoorGroup.add(fig.root);

      walkers.push({
        fig,
        points: route.points,
        progress: (i / route.count) + (s % 10) * 0.01,
        speed: route.speed * (0.85 + ((s % 5) * 0.08)),
        phase: s * 0.7,
        reverse: i % 2 === 1,
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 2. OUTDOOR STANDING / GARDEN CHATTING GROUPS
  // ---------------------------------------------------------------------------
  const socialSpots = [
    { x: -13, y: 0.12, z: 34.5, rot: 0.4 },
    { x: -12.1, y: 0.12, z: 35.1, rot: -2.4 },
    { x: -3, y: 0.12, z: 34.8, rot: -0.5 },
    { x: -2.2, y: 0.12, z: 35.4, rot: 2.5 },
    { x: -12, y: 0.34, z: 12.2, rot: 0.7 },
    { x: -11.1, y: 0.34, z: 12.7, rot: -2.1 },
    { x: -5, y: 0.34, z: -29, rot: 1.1 },
    { x: -4.1, y: 0.34, z: -28.4, rot: -1.9 },
    { x: -36, y: 0.34, z: 51, rot: 0.2 },
    { x: 20, y: 0.34, z: 51, rot: -0.3 },
    { x: -8, y: 0.58, z: -3.6, rot: 3.1 },
    { x: -3, y: 0.58, z: -8.5, rot: -1.5 },
  ];

  socialSpots.forEach((spot, idx) => {
    const fig = createStudentMesh(nextSeed(), { hasBag: idx % 2 === 0 });
    fig.root.position.set(spot.x, spot.y, spot.z);
    fig.root.rotation.y = spot.rot;
    outdoorGroup.add(fig.root);
    idlers.push({ fig, phase: idx * 1.1, seated: false });
  });

  // ---------------------------------------------------------------------------
  // 3. INDOOR CORRIDOR WALKERS & STUDENTS INSIDE EVERY ROOM
  // ---------------------------------------------------------------------------
  // New Block floors
  arch.blocks.new.floors.forEach((floorInfo) => {
    const floorStudentsGroup = new THREE.Group();
    floorInfo.group.add(floorStudentsGroup);
    indoorFloorGroups.push(floorStudentsGroup);

    // Front corridor path along New Block (+Z corridor in front of rooms)
    const corridorZ = 5.4;
    const corridorPath = [
      new THREE.Vector3(-24, 0.28, corridorZ),
      new THREE.Vector3(31, 0.28, corridorZ),
      new THREE.Vector3(31, 0.28, corridorZ + 0.75),
      new THREE.Vector3(-24, 0.28, corridorZ + 0.75),
    ];

    const walkerCount = 4;
    for (let i = 0; i < walkerCount; i++) {
      const s = nextSeed();
      const fig = createStudentMesh(s, { hasBag: true });
      floorStudentsGroup.add(fig.root);
      walkers.push({
        fig,
        points: corridorPath,
        progress: i / walkerCount + floorInfo.index * 0.13,
        speed: 1.85,
        phase: s * 0.5,
        reverse: i % 2 === 1,
      });
    }

    // Place students inside each room on this floor
    floorInfo.rooms.forEach((roomObj) => {
      populateRoomWithStudents(roomObj, idlers, indoorFloorGroups, nextSeed);
    });
  });

  // Main Block floors
  arch.blocks.main.floors.forEach((floorInfo) => {
    const floorStudentsGroup = new THREE.Group();
    floorInfo.group.add(floorStudentsGroup);
    indoorFloorGroups.push(floorStudentsGroup);

    // Front veranda/corridor path along Main Block
    const corridorZ = 4.65;
    const corridorPath = [
      new THREE.Vector3(-33, 0.3, corridorZ),
      new THREE.Vector3(33, 0.3, corridorZ),
      new THREE.Vector3(33, 0.3, corridorZ + 0.75),
      new THREE.Vector3(-33, 0.3, corridorZ + 0.75),
    ];

    const walkerCount = 5;
    for (let i = 0; i < walkerCount; i++) {
      const s = nextSeed();
      const fig = createStudentMesh(s, { hasBag: true });
      floorStudentsGroup.add(fig.root);
      walkers.push({
        fig,
        points: corridorPath,
        progress: i / walkerCount + floorInfo.index * 0.17,
        speed: 1.9,
        phase: s * 0.5,
        reverse: i % 2 === 1,
      });
    }

    // Place students inside each room on this floor
    floorInfo.rooms.forEach((roomObj) => {
      populateRoomWithStudents(roomObj, idlers, indoorFloorGroups, nextSeed);
    });
  });

  return {
    setVisible(visible) {
      outdoorGroup.visible = visible;
      indoorFloorGroups.forEach((g) => {
        g.visible = visible;
      });
    },
    update(elapsed, dt) {
      // Animate walking students along waypoints
      for (const w of walkers) {
        if (!w.fig.root.parent?.visible) continue;

        const pts = w.points;
        const n = pts.length;
        const step = (w.speed * dt) / (n * 14);
        w.progress = (w.progress + (w.reverse ? -step : step) + 1) % 1;

        const scaled = w.progress * n;
        const idxA = Math.floor(scaled) % n;
        const idxB = (idxA + 1) % n;
        const frac = scaled - Math.floor(scaled);

        const pA = pts[idxA];
        const pB = pts[idxB];
        w.fig.root.position.lerpVectors(pA, pB, frac);

        const dx = w.reverse ? pA.x - pB.x : pB.x - pA.x;
        const dz = w.reverse ? pA.z - pB.z : pB.z - pA.z;
        if (dx * dx + dz * dz > 0.0001) {
          w.fig.root.rotation.y = Math.atan2(dx, dz);
        }

        // Stride animation
        const swing = Math.sin(elapsed * 7.2 + w.phase);
        w.fig.leftLeg.rotation.x = swing * 0.55;
        w.fig.rightLeg.rotation.x = -swing * 0.55;
        w.fig.leftArm.rotation.x = -swing * 0.42;
        w.fig.rightArm.rotation.x = swing * 0.42;
        w.fig.body.position.y = 0.44 + Math.abs(swing) * 0.035;
      }

      // Subtle idle movement for seated & standing students
      for (const idl of idlers) {
        if (!idl.fig.root.parent?.visible) continue;
        const sway = Math.sin(elapsed * 1.8 + idl.phase);
        if (idl.seated) {
          idl.fig.leftArm.rotation.x = -0.65 + sway * 0.06;
          idl.fig.rightArm.rotation.x = -0.65 - sway * 0.06;
        } else {
          idl.fig.body.rotation.y = sway * 0.08;
        }
      }
    },
  };
}

/**
 * Populates a room's interior with seated/working students matching its furniture layout
 */
function populateRoomWithStudents(roomObj, idlers, indoorFloorGroups, nextSeed) {
  const { category, w: rawW, d: rawD } = roomObj.meta;
  if (category === 'utility') return; // Skip restrooms

  // Estimate room's 3D box size from its floorPlate geometry
  const box = roomObj.floorPlate.geometry.parameters;
  const rw = box.width;
  const rd = box.depth;

  const group = new THREE.Group();
  roomObj.group.add(group);
  indoorFloorGroups.push(group);

  if (category === 'classroom' || category === 'hall') {
    const cols = Math.min(Math.max(1, Math.floor((rw - 1.2) / 1.8)), 5);
    const rows = Math.min(Math.max(1, Math.floor((rd - 1.6) / 1.6)), 4);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Leave a couple seats open so it feels natural
        if ((r + c) % 4 === 3) continue;
        const px = ((c + 0.5) / cols - 0.5) * (rw - 1.4);
        const pz = ((r + 0.5) / rows - 0.5) * (rd - 1.8) + 0.35;
        const s = nextSeed();
        const fig = createStudentMesh(s, { hasBag: false, seated: true });
        fig.root.position.set(px, 0.08, pz);
        fig.root.rotation.y = Math.PI; // Facing front board/stage (-Z)
        group.add(fig.root);
        idlers.push({ fig, phase: s * 0.3, seated: true });
      }
    }
  } else if (category === 'lab') {
    const rows = Math.min(Math.max(1, Math.floor((rd - 1.5) / 1.8)), 4);
    const monitors = Math.min(Math.max(2, Math.floor((rw * 0.7) / 1.1)), 5);

    for (let r = 0; r < rows; r++) {
      const pz = ((r + 0.5) / rows - 0.5) * (rd - 1.8) + 0.38;
      for (let m = 0; m < monitors; m++) {
        if ((r + m) % 3 === 2) continue;
        const mx = ((m + 0.5) / monitors - 0.5) * (rw * 0.66);
        const s = nextSeed();
        const fig = createStudentMesh(s, { hasBag: false, seated: true });
        fig.root.position.set(mx, 0.08, pz);
        fig.root.rotation.y = Math.PI; // Facing computer screen
        group.add(fig.root);
        idlers.push({ fig, phase: s * 0.4, seated: true });
      }
    }
  } else if (category === 'admin' || category === 'department') {
    // 1-2 faculty/students standing or seated near table
    const s1 = nextSeed();
    const fig1 = createStudentMesh(s1, { hasBag: false, seated: true });
    fig1.root.position.set(0, 0.08, -0.45);
    fig1.root.rotation.y = 0;
    group.add(fig1.root);
    idlers.push({ fig: fig1, phase: s1 * 0.2, seated: true });

    if (rawW >= 16 || rawD >= 18) {
      const s2 = nextSeed();
      const fig2 = createStudentMesh(s2, { hasBag: true, seated: false });
      fig2.root.position.set(Math.min(0.9, rw * 0.22), 0.08, 0.65);
      fig2.root.rotation.y = Math.PI - 0.3;
      group.add(fig2.root);
      idlers.push({ fig: fig2, phase: s2 * 0.5, seated: false });
    }
  }
}

function createCircleWaypoints(cx, cz, radius, segments, y) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(cx + Math.cos(angle) * radius, y, cz + Math.sin(angle) * radius));
  }
  return pts;
}

