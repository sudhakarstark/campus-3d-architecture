export const CATEGORY_COLORS = {
  classroom: { hex: 0x3b82f6, css: '#3b82f6', label: 'Classroom' },
  lab: { hex: 0x06b6d4, css: '#06b6d4', label: 'Lab / Computer' },
  hall: { hex: 0xf59e0b, css: '#f59e0b', label: 'Hall / Auditorium / Library' },
  department: { hex: 0xa855f7, css: '#a855f7', label: 'Department' },
  admin: { hex: 0x10b981, css: '#10b981', label: 'Admin / Office' },
  utility: { hex: 0xec4899, css: '#ec4899', label: 'Restroom / Utility' },
};

/**
 * NEW BLOCK (Front Building, 4 Floors: Ground, First, Second, Third)
 * Central STEPS divide Left Wing and Right Wing on all 4 floors.
 * Left wing rooms listed from inner (next to STEPS) to outer (left edge),
 * Right wing rooms listed from inner (next to STEPS) to outer (right edge).
 */
export const NEW_BLOCK_DATA = {
  id: 'new',
  name: 'New Block',
  subtitle: '4 Floors · 35 Rooms · Central Staircase Atrium',
  floors: [
    {
      index: 0,
      name: 'Ground Floor',
      shortName: 'G',
      roomCount: 8,
      leftWing: [
        { code: 'N6', name: 'SECRATORY ROOM', w: 15, d: 18, dimsText: '15 x 10', area: 150, category: 'admin' },
        { code: 'N7', name: 'III – B.Sc., AI & ML', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N8', name: 'CAREER DEVELOPMENT CENTRE', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'admin' },
        { code: 'N9', name: 'NAAC ROOM', w: 11, d: 30, dimsText: '11 x 30', area: 330, category: 'admin' },
      ],
      rightWing: [
        { code: 'N5', name: 'PRINCIPAL ROOM', w: 16, d: 18, dimsText: '16 x 18', area: 288, category: 'admin' },
        { code: 'N3', name: 'OFFICE ROOM', w: 26, d: 16, dimsText: '30 x 10', area: 300, category: 'admin' },
        { code: 'N2', name: 'I – B.Sc., AI & ML / I – BCA', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N1', name: 'EXAMINATION SECTION', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'admin' },
      ],
    },
    {
      index: 1,
      name: 'First Floor',
      shortName: '1st',
      roomCount: 9,
      leftWing: [
        { code: 'N15', name: 'ICT HALL – I / II – M.Com (CA)', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'hall' },
        { code: 'N16', name: 'III – BCA', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N17', name: 'II – BCA, B.Sc., AI & ML', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N18', name: 'DEPARTMENT (AI & ML, BCA)', w: 11, d: 30, dimsText: '11 x 30', area: 330, category: 'department' },
      ],
      rightWing: [
        { code: 'N14', name: 'SEMINAR HALL', w: 22, d: 44, dimsText: '22 x 60', area: 1320, category: 'hall', doubleDepth: true },
        { code: 'N13', name: 'I – B.Com (CA)', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N12', name: 'II – B.Com (CA)', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N11', name: 'III – B.Com (CA)', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N10', name: 'DEPARTMENT B.Com(CA)', w: 11, d: 30, dimsText: '30 x 11', area: 330, category: 'department' },
      ],
    },
    {
      index: 2,
      name: 'Second Floor',
      shortName: '2nd',
      roomCount: 9,
      leftWing: [
        { code: 'N24', name: 'ICT HALL – II / III – B.A TAMIL', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'hall' },
        { code: 'N25', name: 'II – B.A TAMIL', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N26', name: 'I – B.A TAMIL', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N27', name: 'GIRLS RESTROOM', w: 11, d: 30, dimsText: '11 x 30', area: 330, category: 'utility' },
      ],
      rightWing: [
        { code: 'N23', name: 'AI & ML, BCA LAB', w: 22, d: 44, dimsText: '22 x 60', area: 1320, category: 'lab', doubleDepth: true },
        { code: 'N22', name: 'I – B.A HISTORY', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N21', name: 'II – B.A HISTORY', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N20', name: 'III – B.A HISTORY', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N19', name: 'DEPARTMENT HISTORY MATHS', w: 11, d: 30, dimsText: '11 x 30', area: 330, category: 'department' },
      ],
    },
    {
      index: 3,
      name: 'Third Floor',
      shortName: '3rd',
      roomCount: 9,
      leftWing: [
        { code: 'N33', name: 'III – B.Com (PA)', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N34', name: 'II – B.Com (PA)', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N35', name: 'I – B.Com (PA)', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N36', name: 'GIRLS RESTROOM', w: 11, d: 30, dimsText: '11 x 30', area: 330, category: 'utility' },
      ],
      rightWing: [
        { code: 'N32', name: 'LAB B.Com COMPUTER', w: 22, d: 44, dimsText: '22 x 60', area: 1320, category: 'lab', doubleDepth: true },
        { code: 'N31', name: 'I – B.Com', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N30', name: 'II – B.Com', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N29', name: 'III – B.Com', w: 22, d: 30, dimsText: '22 x 30', area: 660, category: 'classroom' },
        { code: 'N28', name: 'DEPARTMENT (B.Com)', w: 11, d: 30, dimsText: '11 x 30', area: 330, category: 'department' },
      ],
    },
  ],
};

/**
 * MAIN BLOCK (Back Building, 3 Floors: Ground, First, Second)
 * Twin STAIRS cores at left and right ends. Rooms ordered Left to Right.
 */
export const MAIN_BLOCK_DATA = {
  id: 'main',
  name: 'Main Block',
  subtitle: '3 Floors · 24 Rooms · Twin Staircase Towers',
  floors: [
    {
      index: 0,
      name: 'Ground Floor',
      shortName: 'G',
      roomCount: 5,
      rooms: [
        { code: 'M5', name: 'AUDITORIUM', w: 60, d: 26, dimsText: '60 x 26', area: 1560, category: 'hall' },
        { code: 'M4', name: 'LIBRARY', w: 42, d: 26, dimsText: '42 x 26', area: 1092, category: 'hall' },
        { code: 'M3', name: 'DEPARTMENT (CS / IT)', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'department' },
        { code: 'M2', name: 'BIO-CHEMISTRY LAB', w: 30, d: 26, dimsText: '30 x 26', area: 780, category: 'lab' },
        { code: 'M1', name: 'COMPUTER LAB (CS / IT)', w: 30, d: 26, dimsText: '30 x 26', area: 780, category: 'lab' },
      ],
    },
    {
      index: 1,
      name: 'First Floor',
      shortName: '1st',
      roomCount: 7,
      rooms: [
        { code: 'M14', name: 'I B.Sc MICRO BIOLOGY', w: 30, d: 26, dimsText: '30 x 26', area: 780, category: 'classroom' },
        { code: 'M13', name: 'III B.Sc MICRO BIOLOGY', w: 20, d: 26, dimsText: '20 x 26', area: 520, category: 'classroom' },
        { code: 'M12', name: 'I B.A ENGLISH LIT', w: 20, d: 26, dimsText: '20 x 26', area: 520, category: 'classroom' },
        { code: 'M11', name: 'III B.A ENGLISH LIT', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M10', name: 'III B.Sc MICRO BIOLOGY', w: 30, d: 26, dimsText: '30 x 26', area: 780, category: 'classroom' },
        { code: 'M9', name: 'MB MICRO BIOLOGY', w: 40.5, d: 26, dimsText: '40.5 x 26', area: 1053, category: 'classroom' },
        { code: 'M8', name: 'DEPARTMENT (TAMIL / ENGLISH / MATHS)', w: 30, d: 26, dimsText: '30 x 26', area: 780, category: 'department' },
      ],
    },
    {
      index: 2,
      name: 'Second Floor',
      shortName: '2nd',
      roomCount: 12,
      rooms: [
        { code: 'M28', name: 'LANGUAGE LAB', w: 9.5, d: 26, dimsText: '26 x 9.5', area: 247, category: 'lab' },
        { code: 'M27', name: 'III M.A ENGLISH LIT', w: 9.5, d: 26, dimsText: '26 x 9.5', area: 247, category: 'classroom' },
        { code: 'M26', name: 'II M.A ENGLISH LIT', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M25', name: 'I B.Sc BIOLOGY LIT', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M24', name: 'III B.Sc CS / IT', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M23', name: 'II B.Sc CS / IT', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M22', name: 'I B.Sc IT', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M21', name: 'I BBA', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M20', name: 'II BBA', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M19', name: 'III BBA', w: 20, d: 26, dimsText: '26 x 20', area: 520, category: 'classroom' },
        { code: 'M18', name: 'EDP CELL', w: 19.5, d: 26, dimsText: '26 x 19.5', area: 507, category: 'admin' },
        { code: 'M17', name: 'DEPARTMENT MICRO BIOLOGY', w: 19.5, d: 26, dimsText: '26 x 19.5', area: 507, category: 'department' },
      ],
    },
  ],
};

/**
 * Flatten all rooms for instant search and inspector navigation
 */
export function getAllRooms() {
  const list = [];

  for (const floor of NEW_BLOCK_DATA.floors) {
    floor.leftWing.forEach((room) => {
      list.push({
        ...room,
        blockId: 'new',
        blockName: 'New Block',
        floorIndex: floor.index,
        floorName: floor.name,
        wing: 'Left Wing (West of Central Steps)',
      });
    });
    floor.rightWing.forEach((room) => {
      list.push({
        ...room,
        blockId: 'new',
        blockName: 'New Block',
        floorIndex: floor.index,
        floorName: floor.name,
        wing: 'Right Wing (East of Central Steps)',
      });
    });
  }

  for (const floor of MAIN_BLOCK_DATA.floors) {
    floor.rooms.forEach((room, idx) => {
      list.push({
        ...room,
        blockId: 'main',
        blockName: 'Main Block',
        floorIndex: floor.index,
        floorName: floor.name,
        wing: `Bay ${idx + 1} of ${floor.rooms.length} (Between Twin Stairs)`,
      });
    });
  }

  return list;
}

