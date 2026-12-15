import * as THREE from 'three';
import { CATEGORY_COLORS, MAIN_BLOCK_DATA, NEW_BLOCK_DATA } from '../data/campusData.js';

const FT = 0.34; // 1 foot = 0.34 world units

export function buildCampusBuildings(scene) {
  const buildingsGroup = new THREE.Group();
  buildingsGroup.name = 'CampusBuildings';

  const interactiveRooms = [];
  const facadeGlassMeshes = [];
  const roofGroups = [];
  const buildingLabels = [];
  const roomLabels = [];
  const interiorLights = [];

  const blocks = {
    new: {
      group: new THREE.Group(),
      data: NEW_BLOCK_DATA,
      center: new THREE.Vector3(-8, 0, 25),
      floorHeight: 3.8,
      floors: [],
    },
    main: {
      group: new THREE.Group(),
      data: MAIN_BLOCK_DATA,
      center: new THREE.Vector3(-8, 0, -47),
      floorHeight: 4.1,
      floors: [],
    },
  };

  buildNewBlock(blocks.new, {
    interactiveRooms,
    facadeGlassMeshes,
    roofGroups,
    buildingLabels,
    roomLabels,
    interiorLights,
  });

  buildMainBlock(blocks.main, {
    interactiveRooms,
    facadeGlassMeshes,
    roofGroups,
    buildingLabels,
    roomLabels,
    interiorLights,
  });

  buildingsGroup.add(blocks.new.group);
  buildingsGroup.add(blocks.main.group);
  scene.add(buildingsGroup);

  return {
    blocks,
    interactiveRooms,
    facadeGlassMeshes,
    roofGroups,
    buildingLabels,
    roomLabels,
    interiorLights,
  };
}

/* ============================================================================
   NEW BLOCK (4 Floors, Central STEPS Atrium, Left & Right Wings)
   ============================================================================ */
function buildNewBlock(blockCfg, ctx) {
  const { group, data, center, floorHeight } = blockCfg;
  group.position.copy(center);

  // Structural materials
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.35 });
  const woodAccentMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const innerWallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });

  const stepsWidth = 5.4;
  const maxLeftWingW = 77 * FT;  // ~26.2 units
  const maxRightWingW = 99 * FT; // ~33.7 units
  const buildingLeftX = -(stepsWidth / 2 + maxLeftWingW);
  const buildingRightX = stepsWidth / 2 + maxRightWingW;
  const totalWidth = buildingRightX - buildingLeftX;
  const centerOffsetX = (buildingLeftX + buildingRightX) / 2;
  const baseDepth = 30 * FT + 2.4; // room depth + front corridor

  // Plinth / Ground Podium
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth + 3.2, 0.45, baseDepth + 3.2),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 })
  );
  plinth.position.set(centerOffsetX, 0.225, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  // Front Entrance Steps & Modern Portico (+Z side facing Entrance)
  buildNewBlockPortico(group, floorHeight, slabMat, darkTrimMat, woodAccentMat);

  // Build each of the 4 floors
  data.floors.forEach((floorData) => {
    const floorGroup = new THREE.Group();
    const baseY = 0.45 + floorData.index * floorHeight;
    floorGroup.position.y = baseY;

    const floorInfo = {
      index: floorData.index,
      baseY,
      group: floorGroup,
      rooms: [],
    };

    // Floor Slab (Left + Center + Right)
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(totalWidth + 1.4, 0.28, baseDepth + 1.4),
      slabMat
    );
    slab.position.set(centerOffsetX, 0.14, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    floorGroup.add(slab);

    // Front Corridor Balustrade / Spandrel Beam (+Z edge)
    const frontRail = new THREE.Mesh(
      new THREE.BoxGeometry(totalWidth + 1.0, 0.95, 0.16),
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.35,
        roughness: 0.15,
        metalness: 0.1,
      })
    );
    frontRail.position.set(centerOffsetX, 0.75, baseDepth / 2 + 0.55);
    floorGroup.add(frontRail);
    ctx.facadeGlassMeshes.push(frontRail);

    // Dark architectural slab edge trim
    const edgeTrim = new THREE.Mesh(
      new THREE.BoxGeometry(totalWidth + 1.5, 0.16, baseDepth + 1.5),
      darkTrimMat
    );
    edgeTrim.position.set(centerOffsetX, 0.28, 0);
    floorGroup.add(edgeTrim);

    // Central STEPS Core
    buildStairCore(floorGroup, 0, 0, stepsWidth, baseDepth * 0.88, floorHeight, darkTrimMat, slabMat);

    // Left Wing Rooms (inner to outer -> moving left in -X)
    let cursorX = -stepsWidth / 2;
    floorData.leftWing.forEach((room) => {
      const rw = room.w * FT;
      const rd = room.d * FT;
      const rx = cursorX - rw / 2;
      const rz = -(baseDepth / 2 - rd / 2) + 0.35; // align back wall, corridor in front (+Z)

      const roomObj = createRoomModule({
        room,
        blockId: 'new',
        blockName: 'New Block',
        floorIndex: floorData.index,
        floorName: floorData.name,
        wing: 'Left Wing (West of Steps)',
        x: rx,
        z: rz,
        w: rw,
        d: rd,
        h: floorHeight - 0.32,
        worldOffset: new THREE.Vector3(center.x, baseY, center.z),
        innerWallMat,
        darkTrimMat,
      });

      floorGroup.add(roomObj.group);
      floorInfo.rooms.push(roomObj);
      ctx.interactiveRooms.push(roomObj);
      ctx.roomLabels.push(roomObj.label);
      ctx.facadeGlassMeshes.push(...roomObj.glassMeshes);

      cursorX -= rw;
    });

    // Right Wing Rooms (inner to outer -> moving right in +X)
    cursorX = stepsWidth / 2;
    floorData.rightWing.forEach((room) => {
      const rw = room.w * FT;
      const rd = room.d * FT;
      const rx = cursorX + rw / 2;
      // Double-depth halls (N14, N23, N32) project toward back (-Z) gracefully
      const rz = room.doubleDepth
        ? -(baseDepth / 2 - (30 * FT) / 2) - (rd - 30 * FT) / 2 + 0.35
        : -(baseDepth / 2 - rd / 2) + 0.35;

      const roomObj = createRoomModule({
        room,
        blockId: 'new',
        blockName: 'New Block',
        floorIndex: floorData.index,
        floorName: floorData.name,
        wing: 'Right Wing (East of Steps)',
        x: rx,
        z: rz,
        w: rw,
        d: rd,
        h: floorHeight - 0.32,
        worldOffset: new THREE.Vector3(center.x, baseY, center.z),
        innerWallMat,
        darkTrimMat,
      });

      floorGroup.add(roomObj.group);
      floorInfo.rooms.push(roomObj);
      ctx.interactiveRooms.push(roomObj);
      ctx.roomLabels.push(roomObj.label);
      ctx.facadeGlassMeshes.push(...roomObj.glassMeshes);

      cursorX += rw;
    });

    // End structural louver fins on West & East ends
    [buildingLeftX - 0.3, buildingRightX + 0.3].forEach((fx) => {
      for (let fz = -baseDepth * 0.38; fz <= baseDepth * 0.38; fz += 1.4) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, floorHeight - 0.25, 0.5), woodAccentMat);
        fin.position.set(fx, floorHeight / 2, fz);
        fin.castShadow = true;
        floorGroup.add(fin);
      }
    });

    // Subtle interior point light for Night mode
    const floorLight = new THREE.PointLight(0xfef3c7, 0, 32, 1.6);
    floorLight.position.set(centerOffsetX, floorHeight * 0.72, 0);
    floorGroup.add(floorLight);
    ctx.interiorLights.push({ light: floorLight, maxIntensity: 6 });

    group.add(floorGroup);
    blockCfg.floors.push(floorInfo);
  });

  // Modern Rooftop Terrace, Parapet, Pergola & Solar Panels
  const roofGroup = new THREE.Group();
  const roofY = 0.45 + data.floors.length * floorHeight;
  roofGroup.position.y = roofY;

  const roofSlab = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth + 2.0, 0.35, baseDepth + 2.0),
    slabMat
  );
  roofSlab.position.set(centerOffsetX, 0.175, 0);
  roofSlab.castShadow = true;
  roofSlab.receiveShadow = true;
  roofGroup.add(roofSlab);

  // Parapet wall
  const parapetH = 0.85;
  const parapetMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  [
    { x: centerOffsetX, z: (baseDepth + 1.8) / 2, w: totalWidth + 2.0, d: 0.24 },
    { x: centerOffsetX, z: -(baseDepth + 1.8) / 2, w: totalWidth + 2.0, d: 0.24 },
    { x: buildingLeftX - 0.85, z: 0, w: 0.24, d: baseDepth + 2.0 },
    { x: buildingRightX + 0.85, z: 0, w: 0.24, d: baseDepth + 2.0 },
  ].forEach((p) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(p.w, parapetH, p.d), parapetMat);
    wall.position.set(p.x, parapetH / 2 + 0.3, p.z);
    wall.castShadow = true;
    roofGroup.add(wall);
  });

  // Central Atrium Skylight Crown
  const atriumCrown = new THREE.Mesh(
    new THREE.BoxGeometry(stepsWidth + 2.4, 1.4, baseDepth * 0.75),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.1 })
  );
  atriumCrown.position.set(0, 1.0, 0);
  roofGroup.add(atriumCrown);

  // Rooftop Solar Panels
  addSolarArray(roofGroup, -18, 0.6, 0, 5, 2);
  addSolarArray(roofGroup, 19, 0.6, 0, 6, 2);

  group.add(roofGroup);
  ctx.roofGroups.push({ group: roofGroup, baseY: roofY, floorCount: data.floors.length });

  // Floating Building Label
  ctx.buildingLabels.push({
    text: 'NEW BLOCK (4 FLOORS · 35 ROOMS)',
    position: new THREE.Vector3(center.x + centerOffsetX, roofY + 4.2, center.z),
    type: 'building',
  });
}

function buildNewBlockPortico(group, floorHeight, slabMat, darkTrimMat, woodAccentMat) {
  const porticoZ = (30 * FT + 2.4) / 2 + 2.0;

  // Entry stairs
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.15, 2.4 - i * 0.65),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 })
    );
    step.position.set(0, 0.075 + i * 0.15, porticoZ + 1.2 - i * 0.32);
    step.receiveShadow = true;
    group.add(step);
  }

  // Double-height portico columns
  [-4.0, 4.0].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, floorHeight * 1.9, 0.55), darkTrimMat);
    col.position.set(px, floorHeight * 0.95 + 0.45, porticoZ + 0.6);
    col.castShadow = true;
    group.add(col);
  });

  // Portico cantilevered canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.45, 4.4), darkTrimMat);
  canopy.position.set(0, floorHeight * 1.9 + 0.45, porticoZ - 0.6);
  canopy.castShadow = true;
  group.add(canopy);

  const soffit = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.1, 3.8), woodAccentMat);
  soffit.position.set(0, floorHeight * 1.9 + 0.2, porticoZ - 0.6);
  group.add(soffit);
}

/* ============================================================================
   MAIN BLOCK (3 Floors, Twin Flanking STAIRS Towers, Front Veranda)
   ============================================================================ */
function buildMainBlock(blockCfg, ctx) {
  const { group, data, center, floorHeight } = blockCfg;
  group.position.copy(center);

  const slabMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const warmStoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.65 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.45, roughness: 0.35 });
  const woodAccentMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.6 });
  const innerWallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });

  const roomsSpan = 68; // normalized horizontal span across all 3 floors (~200 ft)
  const stairW = 4.8;
  const totalWidth = roomsSpan + stairW * 2;
  const baseDepth = 26 * FT + 2.8; // room depth (26ft) + front colonnade veranda

  // Plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth + 3.4, 0.48, baseDepth + 3.4),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 })
  );
  plinth.position.set(0, 0.24, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  // Grand Front Steps (+Z facing North Garden & Flag Plaza)
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.16, 2.5 - i * 0.65),
      warmStoneMat
    );
    step.position.set(0, 0.08 + i * 0.16, baseDepth / 2 + 1.6 - i * 0.32);
    step.receiveShadow = true;
    group.add(step);
  }

  data.floors.forEach((floorData) => {
    const floorGroup = new THREE.Group();
    const baseY = 0.48 + floorData.index * floorHeight;
    floorGroup.position.y = baseY;

    const floorInfo = {
      index: floorData.index,
      baseY,
      group: floorGroup,
      rooms: [],
    };

    // Floor Slab
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(totalWidth + 1.2, 0.3, baseDepth + 1.4),
      slabMat
    );
    slab.position.set(0, 0.15, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    floorGroup.add(slab);

    // Dark Architectural Band
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(totalWidth + 1.3, 0.16, baseDepth + 1.5),
      darkTrimMat
    );
    band.position.set(0, 0.3, 0);
    floorGroup.add(band);

    // Front Colonnade Pillars (+Z veranda)
    for (let px = -roomsSpan / 2; px <= roomsSpan / 2; px += roomsSpan / 6) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, floorHeight - 0.15, 0.42), warmStoneMat);
      col.position.set(px, floorHeight / 2, baseDepth / 2 + 0.35);
      col.castShadow = true;
      floorGroup.add(col);
    }

    // Front Glass Balustrade
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(roomsSpan, 0.95, 0.14),
      new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35, roughness: 0.15 })
    );
    rail.position.set(0, 0.78, baseDepth / 2 + 0.45);
    floorGroup.add(rail);
    ctx.facadeGlassMeshes.push(rail);

    // Twin Flanking STAIRS Towers (Left & Right)
    buildStairCore(floorGroup, -(roomsSpan / 2 + stairW / 2), 0, stairW, baseDepth * 0.9, floorHeight, darkTrimMat, slabMat);
    buildStairCore(floorGroup, roomsSpan / 2 + stairW / 2, 0, stairW, baseDepth * 0.9, floorHeight, darkTrimMat, slabMat);

    // Normalize room widths on this floor to span `roomsSpan` cleanly
    const sumRawW = floorData.rooms.reduce((acc, r) => acc + r.w, 0);
    const scaleX = roomsSpan / sumRawW;

    let cursorX = -roomsSpan / 2;
    floorData.rooms.forEach((room, idx) => {
      const rw = room.w * scaleX;
      const rd = room.d * FT;
      const rx = cursorX + rw / 2;
      const rz = -(baseDepth / 2 - rd / 2) + 0.35;

      const roomObj = createRoomModule({
        room,
        blockId: 'main',
        blockName: 'Main Block',
        floorIndex: floorData.index,
        floorName: floorData.name,
        wing: `Bay ${idx + 1} of ${floorData.rooms.length} (Between Twin Stairs)`,
        x: rx,
        z: rz,
        w: rw,
        d: rd,
        h: floorHeight - 0.34,
        worldOffset: new THREE.Vector3(center.x, baseY, center.z),
        innerWallMat,
        darkTrimMat,
      });

      floorGroup.add(roomObj.group);
      floorInfo.rooms.push(roomObj);
      ctx.interactiveRooms.push(roomObj);
      ctx.roomLabels.push(roomObj.label);
      ctx.facadeGlassMeshes.push(...roomObj.glassMeshes);

      cursorX += rw;
    });

    // Night interior light
    const floorLight = new THREE.PointLight(0xfef3c7, 0, 36, 1.5);
    floorLight.position.set(0, floorHeight * 0.72, 0);
    floorGroup.add(floorLight);
    ctx.interiorLights.push({ light: floorLight, maxIntensity: 7 });

    group.add(floorGroup);
    blockCfg.floors.push(floorInfo);
  });

  // Grand Overhanging Modern Roof with Skylight & Solar Array
  const roofGroup = new THREE.Group();
  const roofY = 0.48 + data.floors.length * floorHeight;
  roofGroup.position.y = roofY;

  const roofOverhang = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth + 3.2, 0.42, baseDepth + 3.2),
    darkTrimMat
  );
  roofOverhang.position.set(0, 0.21, 0);
  roofOverhang.castShadow = true;
  roofOverhang.receiveShadow = true;
  roofGroup.add(roofOverhang);

  const roofSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth + 2.8, 0.1, baseDepth + 2.8),
    woodAccentMat
  );
  roofSoffit.position.set(0, -0.02, 0);
  roofGroup.add(roofSoffit);

  // Central Architectural Skylight
  const skylight = new THREE.Mesh(
    new THREE.BoxGeometry(24, 1.1, 4.5),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.1 })
  );
  skylight.position.set(0, 0.9, 0);
  roofGroup.add(skylight);

  addSolarArray(roofGroup, -24, 0.55, 0, 5, 2);
  addSolarArray(roofGroup, 24, 0.55, 0, 5, 2);

  group.add(roofGroup);
  ctx.roofGroups.push({ group: roofGroup, baseY: roofY, floorCount: data.floors.length });

  // Floating Building Label
  ctx.buildingLabels.push({
    text: 'MAIN BLOCK (3 FLOORS · 24 ROOMS)',
    position: new THREE.Vector3(center.x, roofY + 4.2, center.z),
    type: 'building',
  });
}

/* ============================================================================
   SHARED ARCHITECTURAL MODULES (Rooms, Stairs, Interior Furniture, Solar)
   ============================================================================ */
function createRoomModule({
  room,
  blockId,
  blockName,
  floorIndex,
  floorName,
  wing,
  x,
  z,
  w,
  d,
  h,
  worldOffset,
  innerWallMat,
  darkTrimMat,
}) {
  const group = new THREE.Group();
  group.position.set(x, 0.3, z);

  const catColor = CATEGORY_COLORS[room.category]?.hex ?? 0x3b82f6;
  const glassMeshes = [];

  // Colored Category Floor Plate
  const floorMat = new THREE.MeshStandardMaterial({
    color: catColor,
    roughness: 0.55,
    metalness: 0.08,
  });
  const floorPlate = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 0.08, d - 0.14), floorMat);
  floorPlate.position.y = 0.04;
  floorPlate.receiveShadow = true;
  group.add(floorPlate);

  // Interactive Translucent Room Volume (target for hover/click raycast)
  const volumeMat = new THREE.MeshStandardMaterial({
    color: catColor,
    emissive: catColor,
    emissiveIntensity: 0.08,
    transparent: true,
    opacity: 0.22,
    roughness: 0.3,
    depthWrite: false,
  });
  const volumeMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, h - 0.12, d - 0.2), volumeMat);
  volumeMesh.position.y = h / 2;
  group.add(volumeMesh);

  // Partition Walls (Left, Right, Back)
  const wallT = 0.12;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, wallT), innerWallMat);
  backWall.position.set(0, h / 2, -d / 2 + wallT / 2);
  backWall.castShadow = true;
  group.add(backWall);

  [-w / 2 + wallT / 2, w / 2 - wallT / 2].forEach((wx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, h, d), innerWallMat);
    sideWall.position.set(wx, h / 2, 0);
    sideWall.castShadow = true;
    group.add(sideWall);
  });

  // Back Window Strip
  const backWindow = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.72, h * 0.48, 0.16),
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.45,
      roughness: 0.1,
    })
  );
  backWindow.position.set(0, h * 0.56, -d / 2 + 0.06);
  group.add(backWindow);
  glassMeshes.push(backWindow);

  // Front Curtain Glass Wall (+Z facing corridor)
  const frontGlass = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.24, h * 0.86, 0.08),
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
      metalness: 0.1,
    })
  );
  frontGlass.position.set(0, h * 0.45, d / 2 - 0.06);
  group.add(frontGlass);
  glassMeshes.push(frontGlass);

  // Vertical Aluminum Mullion
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.14), darkTrimMat);
  mullion.position.set(0, h / 2, d / 2 - 0.06);
  group.add(mullion);

  // Subtle Interior Architectural Furniture Props
  addInteriorProps(group, room.category, w, d);

  const meta = {
    ...room,
    blockId,
    blockName,
    floorIndex,
    floorName,
    wing,
    catColor,
  };

  volumeMesh.userData.roomData = meta;
  floorPlate.userData.roomData = meta;

  const label = {
    text: room.code,
    position: new THREE.Vector3(worldOffset.x + x, worldOffset.y + h * 0.55, worldOffset.z + z),
    localPosition: new THREE.Vector3(x, h * 0.55, z),
    blockId,
    floorIndex,
    type: 'room',
  };

  return {
    meta,
    group,
    volumeMesh,
    floorPlate,
    glassMeshes,
    label,
    localCenter: new THREE.Vector3(x, h * 0.5, z),
    worldCenter: new THREE.Vector3(worldOffset.x + x, worldOffset.y + h * 0.5, worldOffset.z + z),
    setHighlight(mode) {
      // mode: 'none' | 'hover' | 'selected' | 'dim'
      if (mode === 'selected') {
        volumeMat.opacity = 0.62;
        volumeMat.emissiveIntensity = 0.65;
        floorMat.emissive = new THREE.Color(catColor);
        floorMat.emissiveIntensity = 0.35;
      } else if (mode === 'hover') {
        volumeMat.opacity = 0.45;
        volumeMat.emissiveIntensity = 0.4;
        floorMat.emissive = new THREE.Color(catColor);
        floorMat.emissiveIntensity = 0.2;
      } else if (mode === 'dim') {
        volumeMat.opacity = 0.06;
        volumeMat.emissiveIntensity = 0.0;
        floorMat.emissive = new THREE.Color(0x000000);
        floorMat.emissiveIntensity = 0;
      } else {
        volumeMat.opacity = 0.22;
        volumeMat.emissiveIntensity = 0.08;
        floorMat.emissive = new THREE.Color(0x000000);
        floorMat.emissiveIntensity = 0;
      }
    },
  };
}

function addInteriorProps(group, category, w, d) {
  const deskMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  const podiumMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
  const boardFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.14,
    roughness: 0.3,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
  });

  if (category === 'classroom' || category === 'hall') {
    // Whiteboard / Smartboard on front wall (-Z)
    const boardW = Math.min(w * 0.56, 3.6);
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.14, 1.05, 0.08), boardFrameMat);
    boardFrame.position.set(0, 1.65, -d / 2 + 0.16);
    group.add(boardFrame);

    const board = new THREE.Mesh(new THREE.BoxGeometry(boardW, 0.92, 0.09), boardMat);
    board.position.set(0, 1.65, -d / 2 + 0.17);
    group.add(board);

    // Teacher lectern at front
    const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.82, 0.42), podiumMat);
    lectern.position.set(-Math.min(1.0, w * 0.24), 0.48, -d / 2 + 0.85);
    group.add(lectern);

    const cols = Math.max(1, Math.floor((w - 1.2) / 1.8));
    const rows = Math.max(1, Math.floor((d - 1.6) / 1.6));
    for (let r = 0; r < Math.min(rows, 4); r++) {
      for (let c = 0; c < Math.min(cols, 5); c++) {
        const px = ((c + 0.5) / Math.min(cols, 5) - 0.5) * (w - 1.4);
        const pz = ((r + 0.5) / Math.min(rows, 4) - 0.5) * (d - 1.8) + 0.3;
        const desk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.45), deskMat);
        desk.position.set(px, 0.3, pz);
        group.add(desk);
      }
    }
  } else if (category === 'lab') {
    const boardW = Math.min(w * 0.48, 3.0);
    const board = new THREE.Mesh(new THREE.BoxGeometry(boardW, 0.85, 0.08), boardMat);
    board.position.set(0, 1.6, -d / 2 + 0.17);
    group.add(board);

    const rows = Math.max(1, Math.floor((d - 1.5) / 1.8));
    for (let r = 0; r < Math.min(rows, 4); r++) {
      const pz = ((r + 0.5) / Math.min(rows, 4) - 0.5) * (d - 1.8);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.48, 0.55), deskMat);
      bench.position.set(0, 0.32, pz);
      group.add(bench);

      const monitors = Math.max(2, Math.floor((w * 0.7) / 1.1));
      for (let m = 0; m < Math.min(monitors, 5); m++) {
        const mx = ((m + 0.5) / Math.min(monitors, 5) - 0.5) * (w * 0.66);
        const mon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.08), screenMat);
        mon.position.set(mx, 0.7, pz);
        group.add(mon);
      }
    }
  } else if (category === 'admin' || category === 'department') {
    const table = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.2, w * 0.5), 0.5, Math.min(1.4, d * 0.4)), seatMat);
    table.position.set(0, 0.33, 0);
    group.add(table);
  }
}

function buildStairCore(parent, x, z, w, d, h, darkTrimMat, slabMat) {
  const core = new THREE.Group();
  core.position.set(x, 0.3, z);

  // Glass enclosure front & back
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.28,
    roughness: 0.1,
  });

  const front = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, h, 0.1), glassMat);
  front.position.set(0, h / 2, d / 2 - 0.1);
  core.add(front);

  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, h, 0.1), glassMat);
  back.position.set(0, h / 2, -d / 2 + 0.1);
  core.add(back);

  // Side structural cores
  [-w / 2 + 0.15, w / 2 - 0.15].forEach((sx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, d), darkTrimMat);
    pillar.position.set(sx, h / 2, 0);
    pillar.castShadow = true;
    core.add(pillar);
  });

  // Visible Stair Steps rising inside
  const stepCount = 8;
  for (let i = 0; i < stepCount; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.42, 0.16, d * 0.11),
      slabMat
    );
    step.position.set(-w * 0.18, (i + 0.5) * (h / stepCount), -d * 0.32 + i * (d * 0.08));
    core.add(step);
  }

  // Return landing & second flight
  const landing = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.16, d * 0.24), slabMat);
  landing.position.set(0, h * 0.52, d * 0.34);
  core.add(landing);

  parent.add(core);
}

function addSolarArray(parent, centerX, y, centerZ, cols, rows) {
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 });
  const cellMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    metalness: 0.75,
    roughness: 0.2,
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.8), cellMat);
      panel.position.set(
        centerX + (c - (cols - 1) / 2) * 3.0,
        y,
        centerZ + (r - (rows - 1) / 2) * 2.4
      );
      panel.rotation.x = 0.22;
      panel.castShadow = true;
      parent.add(panel);

      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.35, 0.15), frameMat);
      stand.position.set(panel.position.x, y - 0.18, panel.position.z);
      parent.add(stand);
    }
  }
}

