import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CATEGORY_COLORS, getAllRooms } from './data/campusData.js';
import { buildCampusSite } from './scene/siteLandscape.js';
import { buildCampusBuildings } from './scene/buildings.js';
import { buildCampusStudents } from './scene/students.js';
import { buildCampusProfessors } from './scene/professors.js';

const container = document.getElementById('canvas-container');

// 1. Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
container.appendChild(renderer.domElement);

// 2. Scene & Camera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbeafe);
scene.fog = new THREE.FogExp2(0xdbeafe, 0.0022);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 850);
camera.position.set(112, 86, 198);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.minDistance = 12;
controls.maxDistance = 380;
controls.target.set(-4, 4, 42);

// 3. Lighting Setup
const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x334155, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
sunLight.position.set(70, 95, 65);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 360;
const d = 145;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.target.position.set(0, 0, 42);
scene.add(sunLight.target);
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
rimLight.position.set(-75, 45, -75);
scene.add(rimLight);

// 4. Build Campus Site, Architecture, Students & Professors
const site = buildCampusSite(scene);
const arch = buildCampusBuildings(scene);
const students = buildCampusStudents(scene, arch);
const professors = buildCampusProfessors(scene, arch);
const allRoomsList = getAllRooms();

// 5. State Management
const state = {
  explodeFactor: 0,
  targetExplode: 0,
  xray: false,
  hideRoofs: false,
  showLabels: true,
  autoOrbit: false,
  showStudents: true,
  showProfessors: true,
  env: 'day',
  newFloorFilter: 'all',
  mainFloorFilter: 'all',
  hoveredRoom: null,
  selectedRoom: null,
  camAnim: null,
};

// Camera Presets
const CAMERA_PRESETS = {
  overview: { pos: new THREE.Vector3(112, 86, 198), target: new THREE.Vector3(-4, 4, 42) },
  newBlock: { pos: new THREE.Vector3(24, 24, 68), target: new THREE.Vector3(-6, 7, 25) },
  mainBlock: { pos: new THREE.Vector3(24, 24, -6), target: new THREE.Vector3(-8, 6, -47) },
  flagPlaza: { pos: new THREE.Vector3(18, 16, 18), target: new THREE.Vector3(-8, 7, -8.5) },
  grounds: { pos: new THREE.Vector3(64, 52, 168), target: new THREE.Vector3(-4, 2, 108) },
  entrance: { pos: new THREE.Vector3(-8, 18, 188), target: new THREE.Vector3(-8, 5, 115) },
  topDown: { pos: new THREE.Vector3(-4, 240, 48), target: new THREE.Vector3(-4, 0, 46) },
};

function flyTo(pos, target, duration = 900) {
  state.camAnim = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos: pos.clone(),
    endTarget: target.clone(),
    startTime: performance.now(),
    duration,
  };
}

// 6. Floating 3D HTML Labels Setup
const labelElements = [];

function createLabelElements() {
  const createEl = (item, cls) => {
    const el = document.createElement('div');
    el.className = `label-3d ${cls}`;
    el.textContent = item.text;
    document.body.appendChild(el);
    labelElements.push({ item, el, cls });
  };

  arch.buildingLabels.forEach((b) => createEl(b, 'building-tag'));
  site.siteLabels.forEach((s) => createEl(s, 'site-tag'));
  arch.roomLabels.forEach((r) => createEl(r, 'room-tag'));
}
createLabelElements();

function updateLabels() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const camPos = camera.position;

  for (const entry of labelElements) {
    const { item, el, cls } = entry;
    if (!state.showLabels) {
      el.style.display = 'none';
      continue;
    }

    // Room labels show only when zoomed in reasonably or when that floor is isolated/exploded
    if (cls === 'room-tag') {
      const blockFilter = item.blockId === 'new' ? state.newFloorFilter : state.mainFloorFilter;
      const floorVisible = blockFilter === 'all' || Number(blockFilter) >= item.floorIndex;
      if (!floorVisible) {
        el.style.display = 'none';
        continue;
      }

      // Compute current world position accounting for exploded floors
      const block = arch.blocks[item.blockId];
      const floorInfo = block.floors[item.floorIndex];
      const worldPos = new THREE.Vector3(
        block.center.x + item.localPosition.x,
        floorInfo.group.position.y + item.localPosition.y + 0.6,
        block.center.z + item.localPosition.z
      );

      const dist = camPos.distanceTo(worldPos);
      const isIsolated = blockFilter !== 'all' && Number(blockFilter) === item.floorIndex;
      if (dist > (isIsolated ? 130 : 62)) {
        el.style.display = 'none';
        continue;
      }

      projectAndPlace(worldPos, el, width, height);
      continue;
    }

    // Building & site labels
    const pos = item.position.clone();
    if (cls === 'building-tag') {
      const isMain = item.text.includes('MAIN');
      const block = isMain ? arch.blocks.main : arch.blocks.new;
      pos.y += state.explodeFactor * block.floors.length * 3.8;
    }
    projectAndPlace(pos, el, width, height);
  }
}

function projectAndPlace(worldVec, el, width, height) {
  const projected = worldVec.clone().project(camera);
  if (projected.z > 1 || projected.z < -1) {
    el.style.display = 'none';
    return;
  }
  const x = (projected.x * 0.5 + 0.5) * width;
  const y = (-projected.y * 0.5 + 0.5) * height;
  if (x < -80 || x > width + 80 || y < -50 || y > height + 50) {
    el.style.display = 'none';
    return;
  }
  el.style.display = 'block';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
}

// 7. Environment / Lighting Presets
const ENV_PRESETS = {
  day: {
    bg: 0xdbeafe,
    fog: 0xdbeafe,
    fogDensity: 0.002,
    hemiSky: 0xf0f9ff,
    hemiGround: 0x334155,
    hemiIntensity: 0.95,
    sunColor: 0xfffbeb,
    sunIntensity: 2.2,
    sunPos: [70, 95, 65],
    nightFactor: 0,
  },
  sunset: {
    bg: 0xfdba74,
    fog: 0xfed7aa,
    fogDensity: 0.0026,
    hemiSky: 0xfde68a,
    hemiGround: 0x451a03,
    hemiIntensity: 0.78,
    sunColor: 0xf97316,
    sunIntensity: 2.4,
    sunPos: [-95, 34, 55],
    nightFactor: 0.45,
  },
  night: {
    bg: 0x090f1f,
    fog: 0x0b132b,
    fogDensity: 0.0032,
    hemiSky: 0x1e3a8a,
    hemiGround: 0x020617,
    hemiIntensity: 0.42,
    sunColor: 0x93c5fd,
    sunIntensity: 0.55,
    sunPos: [-50, 80, -40],
    nightFactor: 1.0,
  },
};

function applyEnvironment(mode) {
  state.env = mode;
  const p = ENV_PRESETS[mode];
  scene.background.setHex(p.bg);
  scene.fog.color.setHex(p.fog);
  scene.fog.density = p.fogDensity;

  hemiLight.color.setHex(p.hemiSky);
  hemiLight.groundColor.setHex(p.hemiGround);
  hemiLight.intensity = p.hemiIntensity;

  sunLight.color.setHex(p.sunColor);
  sunLight.intensity = p.sunIntensity;
  sunLight.position.set(...p.sunPos);

  site.nightLights.forEach(({ light, bulb, maxIntensity }) => {
    light.intensity = maxIntensity * p.nightFactor;
    if (bulb) bulb.emissiveIntensity = 0.15 + p.nightFactor * 1.4;
  });

  arch.interiorLights.forEach(({ light, maxIntensity }) => {
    light.intensity = maxIntensity * p.nightFactor;
  });
}

// 8. Floor Isolation, X-Ray & Roof Visibility
function applyBuildingVisibility() {
  ['new', 'main'].forEach((blockId) => {
    const block = arch.blocks[blockId];
    const filter = blockId === 'new' ? state.newFloorFilter : state.mainFloorFilter;

    block.floors.forEach((f) => {
      if (filter === 'all') {
        f.group.visible = true;
      } else {
        const targetIdx = Number(filter);
        f.group.visible = f.index <= targetIdx;
      }
    });
  });

  // Roof visibility: hidden if user toggled Hide Roofs OR if a lower floor is isolated
  const newRoof = arch.roofGroups[0];
  const mainRoof = arch.roofGroups[1];
  newRoof.group.visible = !state.hideRoofs && state.newFloorFilter === 'all';
  mainRoof.group.visible = !state.hideRoofs && state.mainFloorFilter === 'all';
}

function applyXRay() {
  arch.facadeGlassMeshes.forEach((mesh) => {
    mesh.material.opacity = state.xray ? 0.1 : 0.35;
  });
  arch.roofGroups.forEach(({ group }) => {
    group.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.transparent = state.xray;
        child.material.opacity = state.xray ? 0.25 : 1.0;
      }
    });
  });
}

function refreshRoomHighlights() {
  for (const r of arch.interactiveRooms) {
    if (state.selectedRoom && state.selectedRoom.meta.code === r.meta.code) {
      r.setHighlight('selected');
    } else if (state.hoveredRoom && state.hoveredRoom.meta.code === r.meta.code) {
      r.setHighlight('hover');
    } else if (state.selectedRoom) {
      // Slightly dim non-selected rooms on other floors if desired, or keep normal
      r.setHighlight('none');
    } else {
      r.setHighlight('none');
    }
  }
}

// 9. Raycasting (Hover & Click Room Selection)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tooltip = document.getElementById('room-tooltip');
const tooltipCode = document.getElementById('tooltip-code');
const tooltipName = document.getElementById('tooltip-name');
const tooltipMeta = document.getElementById('tooltip-meta');

let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const targets = arch.interactiveRooms
    .filter((r) => r.group.parent.visible)
    .map((r) => r.volumeMesh);

  const hits = raycaster.intersectObjects(targets, false);

  if (hits.length > 0) {
    const hitData = hits[0].object.userData.roomData;
    const matched = arch.interactiveRooms.find((r) => r.meta.code === hitData.code);
    state.hoveredRoom = matched || null;
    renderer.domElement.style.cursor = 'pointer';

    if (matched) {
      tooltipCode.textContent = matched.meta.code;
      tooltipCode.style.background = CATEGORY_COLORS[matched.meta.category]?.css || '#38bdf8';
      tooltipName.textContent = matched.meta.name;
      tooltipMeta.textContent = `${matched.meta.blockName} · ${matched.meta.floorName} · ${matched.meta.dimsText} ft`;
      tooltip.style.left = `${e.clientX}px`;
      tooltip.style.top = `${e.clientY}px`;
      tooltip.classList.remove('hidden');
    }
  } else {
    state.hoveredRoom = null;
    renderer.domElement.style.cursor = 'grab';
    tooltip.classList.add('hidden');
  }

  refreshRoomHighlights();
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 5) return; // Ignore orbit drag

  if (state.hoveredRoom) {
    selectRoom(state.hoveredRoom);
  }
});

// 10. Inspector Panel & Search Wiring
const inspectorPanel = document.getElementById('inspector-panel');
const inspCode = document.getElementById('insp-code');
const inspCat = document.getElementById('insp-cat');
const inspName = document.getElementById('insp-name');
const inspBlock = document.getElementById('insp-block');
const inspFloor = document.getElementById('insp-floor');
const inspDims = document.getElementById('insp-dims');
const inspArea = document.getElementById('insp-area');
const inspWing = document.getElementById('insp-wing');
const inspFloorRoomsTitle = document.getElementById('insp-floor-rooms-title');
const inspFloorRooms = document.getElementById('insp-floor-rooms');

function selectRoom(roomObj, shouldFly = true) {
  state.selectedRoom = roomObj;
  const m = roomObj.meta;

  // Ensure the room's floor is visible if filtered out
  if (m.blockId === 'new' && state.newFloorFilter !== 'all' && Number(state.newFloorFilter) < m.floorIndex) {
    setFloorFilter('new', String(m.floorIndex));
  }
  if (m.blockId === 'main' && state.mainFloorFilter !== 'all' && Number(state.mainFloorFilter) < m.floorIndex) {
    setFloorFilter('main', String(m.floorIndex));
  }

  inspCode.textContent = m.code;
  inspCode.style.background = CATEGORY_COLORS[m.category]?.css || '#38bdf8';
  inspCat.textContent = CATEGORY_COLORS[m.category]?.label || m.category;
  inspName.textContent = m.name;
  inspBlock.textContent = m.blockName;
  inspFloor.textContent = m.floorName;
  inspDims.textContent = `${m.dimsText} ft`;
  inspArea.textContent = `${m.area.toLocaleString()} sq.ft`;
  inspWing.textContent = m.wing;

  // Populate sibling rooms on the same floor
  const floorRooms = arch.interactiveRooms.filter(
    (r) => r.meta.blockId === m.blockId && r.meta.floorIndex === m.floorIndex
  );
  inspFloorRoomsTitle.textContent = `${m.blockName} · ${m.floorName} (${floorRooms.length} Rooms)`;
  inspFloorRooms.innerHTML = '';

  floorRooms.forEach((fr) => {
    const btn = document.createElement('button');
    btn.className = `floor-room-btn ${fr.meta.code === m.code ? 'active' : ''}`;
    btn.innerHTML = `
      <span class="fr-left">
        <span class="fr-code">${fr.meta.code}</span>
        <span class="fr-name">${fr.meta.name}</span>
      </span>
      <span class="fr-dims">${fr.meta.dimsText}</span>
    `;
    btn.addEventListener('click', () => selectRoom(fr, true));
    inspFloorRooms.appendChild(btn);
  });

  inspectorPanel.classList.remove('hidden');
  refreshRoomHighlights();

  if (shouldFly) {
    const block = arch.blocks[m.blockId];
    const floorInfo = block.floors[m.floorIndex];
    const targetPos = new THREE.Vector3(
      block.center.x + roomObj.localCenter.x,
      floorInfo.group.position.y + roomObj.localCenter.y,
      block.center.z + roomObj.localCenter.z
    );
    const camOffset = new THREE.Vector3(14, 12, 22);
    flyTo(targetPos.clone().add(camOffset), targetPos, 800);
  }
}

document.getElementById('close-inspector').addEventListener('click', () => {
  inspectorPanel.classList.add('hidden');
  state.selectedRoom = null;
  refreshRoomHighlights();
});

// Search Bar
const searchInput = document.getElementById('room-search');
const searchResults = document.getElementById('search-results');
const clearSearchBtn = document.getElementById('clear-search');

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  clearSearchBtn.classList.toggle('hidden', q.length === 0);

  if (!q) {
    searchResults.classList.add('hidden');
    searchResults.innerHTML = '';
    return;
  }

  const matches = allRoomsList.filter(
    (r) =>
      r.code.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.blockName.toLowerCase().includes(q) ||
      r.floorName.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
  );

  searchResults.innerHTML = '';
  if (matches.length === 0) {
    searchResults.innerHTML = `<div class="search-item"><span class="search-item-meta">No matching rooms found</span></div>`;
  } else {
    matches.slice(0, 18).forEach((m) => {
      const btn = document.createElement('button');
      btn.className = 'search-item';
      btn.innerHTML = `
        <span class="search-item-code" style="color:${CATEGORY_COLORS[m.category]?.css || '#38bdf8'}">${m.code}</span>
        <div class="search-item-text">
          <div class="search-item-name">${m.name}</div>
          <div class="search-item-meta">${m.blockName} · ${m.floorName} · ${m.dimsText} ft</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        const roomObj = arch.interactiveRooms.find((r) => r.meta.code === m.code);
        if (roomObj) {
          setFloorFilter(m.blockId, String(m.floorIndex));
          selectRoom(roomObj, true);
        }
        searchResults.classList.add('hidden');
      });
      searchResults.appendChild(btn);
    });
  }
  searchResults.classList.remove('hidden');
});

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  clearSearchBtn.classList.add('hidden');
  searchResults.classList.add('hidden');
});

// 11. UI Button Bindings
document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const preset = CAMERA_PRESETS[btn.dataset.cam];
    if (preset) flyTo(preset.pos, preset.target);
  });
});

document.querySelectorAll('.env-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.env-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    applyEnvironment(btn.dataset.env);
  });
});

function setFloorFilter(blockId, floorVal) {
  if (blockId === 'new') state.newFloorFilter = floorVal;
  else state.mainFloorFilter = floorVal;

  const containerId = blockId === 'new' ? 'new-block-floors' : 'main-block-floors';
  document.querySelectorAll(`#${containerId} .floor-pill`).forEach((p) => {
    p.classList.toggle('active', p.dataset.floor === floorVal);
  });

  applyBuildingVisibility();
}

document.querySelectorAll('.floor-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    const { block, floor } = pill.dataset;
    setFloorFilter(block, floor);
    if (floor !== 'all') {
      const targetBlock = arch.blocks[block];
      const y = Number(floor) * targetBlock.floorHeight + 2;
      flyTo(
        new THREE.Vector3(targetBlock.center.x + 26, y + 20, targetBlock.center.z + 36),
        new THREE.Vector3(targetBlock.center.x, y, targetBlock.center.z),
        850
      );
    }
  });
});

document.getElementById('btn-xray').addEventListener('click', (e) => {
  state.xray = !state.xray;
  e.currentTarget.classList.toggle('active', state.xray);
  applyXRay();
});

document.getElementById('btn-roofs').addEventListener('click', (e) => {
  state.hideRoofs = !state.hideRoofs;
  e.currentTarget.classList.toggle('active', state.hideRoofs);
  applyBuildingVisibility();
});

document.getElementById('btn-labels').addEventListener('click', (e) => {
  state.showLabels = !state.showLabels;
  e.currentTarget.classList.toggle('active', state.showLabels);
});

document.getElementById('btn-rotate').addEventListener('click', (e) => {
  state.autoOrbit = !state.autoOrbit;
  controls.autoRotate = state.autoOrbit;
  controls.autoRotateSpeed = 0.7;
  e.currentTarget.classList.toggle('active', state.autoOrbit);
});

document.getElementById('btn-students').addEventListener('click', (e) => {
  state.showStudents = !state.showStudents;
  students.setVisible(state.showStudents);
  e.currentTarget.classList.toggle('active', state.showStudents);
});

document.getElementById('btn-professors').addEventListener('click', (e) => {
  state.showProfessors = !state.showProfessors;
  professors.setVisible(state.showProfessors);
  e.currentTarget.classList.toggle('active', state.showProfessors);
});

const explodeSlider = document.getElementById('explode-slider');
const explodeVal = document.getElementById('explode-val');
explodeSlider.addEventListener('input', () => {
  const pct = Number(explodeSlider.value);
  explodeVal.textContent = `${pct}%`;
  state.targetExplode = pct / 100;
});

document.getElementById('toggle-left-panel').addEventListener('click', (e) => {
  const panel = document.getElementById('left-panel');
  panel.classList.toggle('collapsed');
  e.currentTarget.textContent = panel.classList.contains('collapsed') ? '▶' : '◀';
});

// Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 12. Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Animate Indian Flag wave
  if (site.flagUniforms) {
    site.flagUniforms.uTime.value = elapsed;
  }

  // Animate Campus Students & Professors (indoor & outdoor)
  if (state.showStudents) {
    students.update(elapsed, dt);
  }
  if (state.showProfessors) {
    professors.update(elapsed, dt);
  }

  // Smooth Exploded Floors interpolation
  state.explodeFactor += (state.targetExplode - state.explodeFactor) * 0.12;
  ['new', 'main'].forEach((id) => {
    const block = arch.blocks[id];
    block.floors.forEach((f) => {
      f.group.position.y = f.baseY + f.index * state.explodeFactor * 5.2;
    });
  });
  arch.roofGroups.forEach((r) => {
    r.group.position.y = r.baseY + r.floorCount * state.explodeFactor * 5.2;
  });

  // Smooth Camera Fly-To
  if (state.camAnim) {
    const t = Math.min(1, (performance.now() - state.camAnim.startTime) / state.camAnim.duration);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(state.camAnim.startPos, state.camAnim.endPos, ease);
    controls.target.lerpVectors(state.camAnim.startTarget, state.camAnim.endTarget, ease);
    if (t >= 1) state.camAnim = null;
  }

  controls.update();
  updateLabels();
  renderer.render(scene, camera);
}

animate();

