import * as THREE from 'three';

const BLAZER_COLORS = [0x0f172a, 0x1e293b, 0x312e81, 0x7c2d12, 0x064e3b, 0x374151];
const SHIRT_COLORS = [0xf8fafc, 0xe0f2fe, 0xfef3c7, 0xfce7f3];
const TROUSER_COLORS = [0x0f172a, 0x1f2937, 0x292524];
const SKIN_TONES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
const HAIR_COLORS = [0x0f172a, 0x334155, 0x94a3b8, 0x1c1917];

const GEO = {
  head: new THREE.SphereGeometry(0.17, 10, 10),
  hair: new THREE.SphereGeometry(0.178, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
  torso: new THREE.BoxGeometry(0.36, 0.48, 0.2),
  shirtInsert: new THREE.BoxGeometry(0.12, 0.34, 0.21),
  lanyard: new THREE.BoxGeometry(0.06, 0.14, 0.02),
  arm: new THREE.BoxGeometry(0.11, 0.39, 0.11),
  leg: new THREE.BoxGeometry(0.13, 0.45, 0.13),
  briefcase: new THREE.BoxGeometry(0.08, 0.24, 0.32),
  folder: new THREE.BoxGeometry(0.22, 0.04, 0.28),
};

GEO.arm.translate(0, -0.17, 0);
GEO.leg.translate(0, -0.22, 0);

function pick(arr, seed) {
  return arr[Math.abs(Math.floor(seed)) % arr.length];
}

/**
 * Creates a distinct 3D Professor figure (formal blazer, tie/shirt, ID card, briefcase/folder)
 */
function createProfessorMesh(seed, { teaching = false, carryingBag = true } = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(1.08);

  const skinMat = new THREE.MeshStandardMaterial({ color: pick(SKIN_TONES, seed * 3), roughness: 0.72 });
  const blazerMat = new THREE.MeshStandardMaterial({ color: pick(BLAZER_COLORS, seed * 7), roughness: 0.58 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: pick(SHIRT_COLORS, seed * 5), roughness: 0.65 });
  const trouserMat = new THREE.MeshStandardMaterial({ color: pick(TROUSER_COLORS, seed * 11), roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: pick(HAIR_COLORS, seed * 13), roughness: 0.8 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.55 });

  const body = new THREE.Group();
  body.position.y = 0.47;
  root.add(body);

  // Formal Jacket Torso + Shirt Insert + ID Lanyard
  const torso = new THREE.Mesh(GEO.torso, blazerMat);
  torso.position.y = 0.26;
  torso.castShadow = true;
  body.add(torso);

  const shirt = new THREE.Mesh(GEO.shirtInsert, shirtMat);
  shirt.position.set(0, 0.3, 0.005);
  body.add(shirt);

  const badge = new THREE.Mesh(GEO.lanyard, accentMat);
  badge.position.set(0.08, 0.26, 0.11);
  body.add(badge);

  // Head & Hair
  const head = new THREE.Mesh(GEO.head, skinMat);
  head.position.y = 0.66;
  head.castShadow = true;
  body.add(head);

  const hair = new THREE.Mesh(GEO.hair, hairMat);
  hair.position.y = 0.68;
  body.add(hair);

  // Arms
  const leftArm = new THREE.Mesh(GEO.arm, blazerMat);
  leftArm.position.set(-0.24, 0.45, 0);
  body.add(leftArm);

  const rightArm = new THREE.Mesh(GEO.arm, blazerMat);
  rightArm.position.set(0.24, 0.45, 0);
  body.add(rightArm);

  if (teaching) {
    // Holding lecture notes in left hand
    const folder = new THREE.Mesh(GEO.folder, leatherMat);
    folder.position.set(0, -0.34, 0.12);
    leftArm.add(folder);
    leftArm.rotation.x = -0.75;
  } else if (carryingBag) {
    // Briefcase in right hand
    const briefcase = new THREE.Mesh(GEO.briefcase, leatherMat);
    briefcase.position.set(0.05, -0.38, 0);
    rightArm.add(briefcase);
  }

  // Legs
  const leftLeg = new THREE.Mesh(GEO.leg, trouserMat);
  leftLeg.position.set(-0.09, 0.04, 0);
  leftLeg.castShadow = true;
  body.add(leftLeg);

  const rightLeg = new THREE.Mesh(GEO.leg, trouserMat);
  rightLeg.position.set(0.09, 0.04, 0);
  rightLeg.castShadow = true;
  body.add(rightLeg);

  return { root, body, head, leftArm, rightArm, leftLeg, rightLeg };
}

/**
 * Builds professors teaching inside classrooms/labs/halls and walking around campus & corridors
 */
export function buildCampusProfessors(scene, arch) {
  const outdoorGroup = new THREE.Group();
  outdoorGroup.name = 'CampusProfessorsOutdoor';
  scene.add(outdoorGroup);

  const indoorGroups = [];
  const teachers = [];
  const walkers = [];

  let seed = 101;
  const nextSeed = () => (seed += 19);

  // ---------------------------------------------------------------------------
  // 1. PROFESSORS TEACHING INSIDE EVERY CLASSROOM, HALL & LAB
  // ---------------------------------------------------------------------------
  ['new', 'main'].forEach((blockId) => {
    arch.blocks[blockId].floors.forEach((floorInfo) => {
      floorInfo.rooms.forEach((roomObj) => {
        const { category } = roomObj.meta;
        if (category === 'utility') return;

        const box = roomObj.floorPlate.geometry.parameters;
        const rw = box.width;
        const rd = box.depth;

        const profGroup = new THREE.Group();
        roomObj.group.add(profGroup);
        indoorGroups.push(profGroup);

        if (category === 'classroom' || category === 'hall') {
          const s = nextSeed();
          const prof = createProfessorMesh(s, { teaching: true, carryingBag: false });
          // Stand at front of room (-Z) facing seated students (+Z)
          prof.root.position.set(Math.min(0.4, rw * 0.1), 0.08, -rd / 2 + 0.72);
          prof.root.rotation.y = 0; // Facing +Z (toward students)
          profGroup.add(prof.root);

          teachers.push({
            prof,
            phase: s * 0.4,
            mode: 'lecture',
            baseX: prof.root.position.x,
            paceSpan: Math.min(0.65, rw * 0.16),
          });
        } else if (category === 'lab') {
          const s = nextSeed();
          const prof = createProfessorMesh(s, { teaching: true, carryingBag: false });
          prof.root.position.set(-rw * 0.22, 0.08, -rd / 2 + 0.7);
          prof.root.rotation.y = 0.25;
          profGroup.add(prof.root);

          teachers.push({
            prof,
            phase: s * 0.4,
            mode: 'lab',
            baseX: prof.root.position.x,
            paceSpan: Math.min(0.8, rw * 0.2),
          });
        } else if (category === 'department' || category === 'admin') {
          const s = nextSeed();
          const prof = createProfessorMesh(s, { teaching: true, carryingBag: false });
          prof.root.position.set(-Math.min(0.7, rw * 0.18), 0.08, 0.45);
          prof.root.rotation.y = Math.PI * 0.85;
          profGroup.add(prof.root);

          teachers.push({
            prof,
            phase: s * 0.4,
            mode: 'office',
            baseX: prof.root.position.x,
            paceSpan: 0.15,
          });
        }
      });

      // Corridor walking professors on each floor (moving between classrooms & departments)
      const floorWalkGroup = new THREE.Group();
      floorInfo.group.add(floorWalkGroup);
      indoorGroups.push(floorWalkGroup);

      const isNew = blockId === 'new';
      const corridorZ = isNew ? 5.75 : 4.95;
      const minX = isNew ? -22 : -32;
      const maxX = isNew ? 29 : 32;
      const corridorPath = [
        new THREE.Vector3(minX, isNew ? 0.28 : 0.3, corridorZ),
        new THREE.Vector3(maxX, isNew ? 0.28 : 0.3, corridorZ),
      ];

      for (let i = 0; i < 2; i++) {
        const s = nextSeed();
        const prof = createProfessorMesh(s, { teaching: false, carryingBag: true });
        floorWalkGroup.add(prof.root);
        walkers.push({
          prof,
          points: corridorPath,
          progress: 0.25 + i * 0.5 + floorInfo.index * 0.11,
          speed: 1.55,
          phase: s * 0.6,
          reverse: i % 2 === 1,
        });
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 2. PROFESSORS WALKING OUTSIDE AROUND CAMPUS
  // ---------------------------------------------------------------------------
  const outdoorRoutes = [
    // Walking between Main Block and New Block through Courtyard & Flag Plaza
    {
      points: [
        new THREE.Vector3(-19, 0.1, -37),
        new THREE.Vector3(-19, 0.1, -8.5),
        new THREE.Vector3(-19, 0.1, 17),
        new THREE.Vector3(3, 0.1, 17),
        new THREE.Vector3(3, 0.1, -8.5),
        new THREE.Vector3(3, 0.1, -37),
      ],
      count: 4,
      speed: 1.75,
    },
    // Walking along Campus Road sidewalk between New Block & Main Block
    {
      points: [
        new THREE.Vector3(34.6, 0.1, -44),
        new THREE.Vector3(34.6, 0.1, 25),
        new THREE.Vector3(34.6, 0.1, 56),
        new THREE.Vector3(34.6, 0.1, 25),
      ],
      count: 3,
      speed: 1.85,
    },
    // Walking along Entrance Promenade toward New Block
    {
      points: [
        new THREE.Vector3(-7.2, 0.1, 64),
        new THREE.Vector3(-7.2, 0.1, 34),
        new THREE.Vector3(-8.8, 0.1, 34),
        new THREE.Vector3(-8.8, 0.1, 64),
      ],
      count: 3,
      speed: 1.7,
    },
    // Strolling around Flag Plaza
    {
      points: [
        new THREE.Vector3(-8, 0.14, -20.5),
        new THREE.Vector3(4, 0.14, -8.5),
        new THREE.Vector3(-8, 0.14, 3.5),
        new THREE.Vector3(-20, 0.14, -8.5),
      ],
      count: 2,
      speed: 1.5,
    },
    // Walking from Front Gate up the Approach Road sidewalks
    {
      points: [
        new THREE.Vector3(-14.6, 0.14, 148),
        new THREE.Vector3(-14.6, 0.14, 66),
        new THREE.Vector3(-1.4, 0.14, 66),
        new THREE.Vector3(-1.4, 0.14, 148),
      ],
      count: 4,
      speed: 1.7,
    },
  ];

  outdoorRoutes.forEach((route) => {
    for (let i = 0; i < route.count; i++) {
      const s = nextSeed();
      const prof = createProfessorMesh(s, { teaching: false, carryingBag: true });
      outdoorGroup.add(prof.root);
      walkers.push({
        prof,
        points: route.points,
        progress: i / route.count + (s % 7) * 0.02,
        speed: route.speed,
        phase: s * 0.5,
        reverse: i % 2 === 1,
      });
    }
  });

  return {
    setVisible(visible) {
      outdoorGroup.visible = visible;
      indoorGroups.forEach((g) => {
        g.visible = visible;
      });
    },
    update(elapsed, dt) {
      // Animate teaching professors (gesturing at board / pacing slowly at front)
      for (const t of teachers) {
        if (!t.prof.root.parent?.visible) continue;

        const gesture = Math.sin(elapsed * 2.8 + t.phase);
        const pace = Math.sin(elapsed * 0.7 + t.phase);

        if (t.mode === 'lecture' || t.mode === 'lab') {
          // Pointing / explaining gesture with right arm & slight turn toward board/class
          t.prof.rightArm.rotation.x = -1.15 + gesture * 0.45;
          t.prof.rightArm.rotation.z = 0.25 + Math.cos(elapsed * 2.1 + t.phase) * 0.18;
          t.prof.head.rotation.y = pace * 0.28;
          t.prof.root.position.x = t.baseX + pace * t.paceSpan;
          t.prof.root.rotation.y = pace * 0.22;
        } else {
          t.prof.rightArm.rotation.x = -0.45 + gesture * 0.12;
          t.prof.head.rotation.y = pace * 0.18;
        }
      }

      // Animate walking professors
      for (const w of walkers) {
        if (!w.prof.root.parent?.visible) continue;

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
        w.prof.root.position.lerpVectors(pA, pB, frac);

        const dx = w.reverse ? pA.x - pB.x : pB.x - pA.x;
        const dz = w.reverse ? pA.z - pB.z : pB.z - pA.z;
        if (dx * dx + dz * dz > 0.0001) {
          w.prof.root.rotation.y = Math.atan2(dx, dz);
        }

        const swing = Math.sin(elapsed * 6.0 + w.phase);
        w.prof.leftLeg.rotation.x = swing * 0.48;
        w.prof.rightLeg.rotation.x = -swing * 0.48;
        w.prof.leftArm.rotation.x = -swing * 0.35;
        w.prof.rightArm.rotation.x = swing * 0.22; // steadier arm holding briefcase
        w.prof.body.position.y = 0.47 + Math.abs(swing) * 0.03;
      }
    },
  };
}

