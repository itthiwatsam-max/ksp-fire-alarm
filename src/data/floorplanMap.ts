export interface FloorScreenConfig {
  screen: string;
  building: string;
  floorLabel: string;
  image: string; // filename inside /floorplans/
  equipmentCodes: string[];
}

export interface SiteHotspot {
  building: string;
  label: string;
  defaultScreen: string;
  x: number; // % on SITE PLAN.png
  y: number; // % on SITE PLAN.png
  mapType: 'site' | 'full';
}

export const FLOOR_SCREENS: FloorScreenConfig[] = [
  // Admin Building
  {
    screen: 'KSP\\ADMIN BUILDING\\1 ST FLOOR',
    building: 'ADMIN BUILDING',
    floorLabel: '1st Floor',
    image: 'ADMINISTRATOR OFFICE - 1ST FLOOR.png',
    equipmentCodes: ['ADMIN-1F'],
  },
  {
    screen: 'KSP\\ADMIN BUILDING\\2 ND FLOOR',
    building: 'ADMIN BUILDING',
    floorLabel: '2nd Floor',
    image: 'ADMINISTRATOR OFFICE - 2ND FLOOR.png',
    equipmentCodes: ['ADMIN-2F'],
  },
  // Canteen & Staff
  {
    screen: 'KSP\\CANTEEN BUILDING',
    building: 'CANTEEN BUILDING',
    floorLabel: 'Main Floor',
    image: 'CANTEEN-1.png',
    equipmentCodes: ['CANTEEN'],
  },
  {
    screen: 'KSP\\STAFF CANTEEN',
    building: 'STAFF CANTEEN',
    floorLabel: 'Main Floor',
    image: 'CANTEEN-1.png',
    equipmentCodes: ['810-FA-01'],
  },
  // Warehouse
  {
    screen: 'KSP\\WAREHOUSE BUILDING\\WAREHOUSE AREA',
    building: 'WAREHOUSE BUILDING',
    floorLabel: 'Warehouse Area',
    image: 'WAREHOUSE - LOADING AREA.png',
    equipmentCodes: ['402-FA-01', '402-FA-02', '402-FA-03', '402-FA-04'],
  },
  {
    screen: 'KSP\\WAREHOUSE BUILDING\\OFFICE AREA',
    building: 'WAREHOUSE BUILDING',
    floorLabel: 'Office Area',
    image: 'WAREHOUSE - OFFICE AREA.png',
    equipmentCodes: ['402-FA-01'],
  },
  // Spare Part & Locker
  {
    screen: 'KSP\\SPARE PART',
    building: 'SPARE PART',
    floorLabel: 'Spare Part & Chemical Store',
    image: 'IMG_2809.JPG',
    equipmentCodes: ['807-FA-01'],
  },
  {
    screen: 'KSP\\LOCKER',
    building: 'LOCKER',
    floorLabel: 'Locker Building',
    image: 'IMG_2811.JPG',
    equipmentCodes: ['811-FA-01'],
  },
  // Engineer Building
  {
    screen: 'KSP\\ENGINEER BUIDING \\1 ST FLOOR',
    building: 'ENGINEER BUILDING',
    floorLabel: '1st Floor (Lab)',
    image: 'ENGINEERING LABORATORY - 1ST FLOOR.png',
    equipmentCodes: ['805-FA-01'],
  },
  {
    screen: 'KSP\\ENGINEER BUIDING \\2 ND FLOOR',
    building: 'ENGINEER BUILDING',
    floorLabel: '2nd Floor (QC/QA)',
    image: 'ENGINEERING LABORATORY - 2ND FLOOR.PNG',
    equipmentCodes: ['805-FA-01'],
  },
  // Raw Sugar Silos
  {
    screen: 'KSP\\RAW SUGAR SILO 1',
    building: 'RAW SUGAR SILO 1',
    floorLabel: 'Silo 1 Area',
    image: 'SITE PLAN.png',
    equipmentCodes: ['304/FA/01'],
  },
  {
    screen: 'KSP\\RAW SUGAR SILO 2',
    building: 'RAW SUGAR SILO 2',
    floorLabel: 'Silo 2 Area',
    image: 'SITE PLAN.png',
    equipmentCodes: ['305/FA/02'],
  },
  // TG House
  {
    screen: 'KSP\\TG HOUSE\\TG HOUSE 1',
    building: 'TG HOUSE',
    floorLabel: 'TG Hall 1',
    image: 'TG HALL 1.jpg',
    equipmentCodes: ['601-FA-02'],
  },
  {
    screen: 'KSP\\TG HOUSE\\TG HOUSE 2',
    building: 'TG HOUSE',
    floorLabel: 'TG Hall 2',
    image: 'TG HALL 2.jpg',
    equipmentCodes: ['601-FA-02'],
  },
  // Power Plant
  {
    screen: 'KSP\\POWER PLANT\\POWER PLANT 1',
    building: 'POWER PLANT',
    floorLabel: 'Floor 1',
    image: 'POWER PLANT 1.jpg',
    equipmentCodes: ['601-FA-01'],
  },
  {
    screen: 'KSP\\POWER PLANT\\POWER PLANT 2',
    building: 'POWER PLANT',
    floorLabel: 'Floor 2',
    image: 'POWER PLANT 2.jpg',
    equipmentCodes: ['601-FA-01'],
  },
  {
    screen: 'KSP\\POWER PLANT\\POWER PLANT 3',
    building: 'POWER PLANT',
    floorLabel: 'Floor 3',
    image: 'POWER PLANT 3.jpg',
    equipmentCodes: ['601-FA-01'],
  },
  // Water Treatment, Workshop, Milling House
  {
    screen: 'KSP\\WATER TR',
    building: 'WATER TR',
    floorLabel: 'Water Treatment Plant',
    image: 'Water Treatment.jpg',
    equipmentCodes: ['701-FA-01'],
  },
  {
    screen: 'KSP\\WORKSHOP',
    building: 'WORKSHOP',
    floorLabel: 'Main Workshop',
    image: 'Workshop.jpg',
    equipmentCodes: ['803-FA-01'],
  },
  {
    screen: 'KSP\\MILLING HOUSE',
    building: 'MILLING HOUSE',
    floorLabel: 'Milling House',
    image: 'MILLING HOUSE.jpg',
    equipmentCodes: ['100-FA-01'],
  },
  // Boiler House
  {
    screen: 'KSP\\BOILER HOUSE\\BOILER 1 FL',
    building: 'BOILER HOUSE',
    floorLabel: 'Boiler 1st Floor',
    image: 'BOILER 2-3 FL.jpg',
    equipmentCodes: ['500-FA-01'],
  },
  {
    screen: 'KSP\\BOILER HOUSE\\BOILER 2-3 FL',
    building: 'BOILER HOUSE',
    floorLabel: 'Boiler 2nd–3rd Floor',
    image: 'BOILER 2-3 FL.jpg',
    equipmentCodes: ['500-FA-01'],
  },
  {
    screen: 'KSP\\BOILER HOUSE\\BOILER 4-6 FL',
    building: 'BOILER HOUSE',
    floorLabel: 'Boiler 4th–6th Floor',
    image: 'BOILER 4-6 FL.jpg',
    equipmentCodes: ['500-FA-01'],
  },
  // Bagasse Yard
  {
    screen: 'KSP\\BAGASSE YARD',
    building: 'BAGASSE YARD',
    floorLabel: 'Bagasse Yard & Conveyors',
    image: 'Bagasse yard.jpg',
    equipmentCodes: ['505-FA-01'],
  },
  // Boiling House
  {
    screen: 'KSP\\BOILING HOUSE\\BOILING 1 FL',
    building: 'BOILING HOUSE',
    floorLabel: 'Boiling 1st Floor',
    image: 'BOILING 2 FL.jpg',
    equipmentCodes: ['300-FA-01'],
  },
  {
    screen: 'KSP\\BOILING HOUSE\\BOILING 2 FL',
    building: 'BOILING HOUSE',
    floorLabel: 'Boiling 2nd Floor',
    image: 'BOILING 2 FL.jpg',
    equipmentCodes: ['300-FA-01'],
  },
  {
    screen: 'KSP\\BOILING HOUSE\\BOILING 3 FL',
    building: 'BOILING HOUSE',
    floorLabel: 'Boiling 3rd Floor',
    image: 'BOILING 2 FL.jpg',
    equipmentCodes: ['300-FA-02'],
  },
  {
    screen: 'KSP\\BOILING HOUSE\\BOILING 4 FL',
    building: 'BOILING HOUSE',
    floorLabel: 'Boiling 4th Floor',
    image: 'BOILING 2 FL.jpg',
    equipmentCodes: ['300-FA-02'],
  },
  {
    screen: 'KSP\\BOILING HOUSE\\BOILING R FL',
    building: 'BOILING HOUSE',
    floorLabel: 'Boiling Roof Floor',
    image: 'BOILING R FL.jpg',
    equipmentCodes: ['300-FA-02'],
  },
  // Evaporation House
  {
    screen: 'KSP\\EVAPORATION HOUSE\\EVA 1 FL',
    building: 'EVAPORATION HOUSE',
    floorLabel: 'Evaporator 1st Floor',
    image: 'EVAPORATOR 1.jpg',
    equipmentCodes: ['200-FA-01'],
  },
  {
    screen: 'KSP\\EVAPORATION HOUSE\\EVA 2 FL',
    building: 'EVAPORATION HOUSE',
    floorLabel: 'Evaporator 2nd Floor',
    image: 'EVAPORATOR 2.jpg',
    equipmentCodes: ['200-FA-02'],
  },
  {
    screen: 'KSP\\EVAPORATION HOUSE\\EVA 3 FL',
    building: 'EVAPORATION HOUSE',
    floorLabel: 'Evaporator 3rd Floor',
    image: 'EVAPORATOR 3.jpg',
    equipmentCodes: ['200-FA-02'],
  },
  {
    screen: 'KSP\\EVAPORATION HOUSE\\EVA 4 FL',
    building: 'EVAPORATION HOUSE',
    floorLabel: 'Evaporator 4th Floor',
    image: 'EVAPORATOR 4.jpg',
    equipmentCodes: ['200-FA-03'],
  },
  {
    screen: 'KSP\\EVAPORATION HOUSE\\EVA 5 FL',
    building: 'EVAPORATION HOUSE',
    floorLabel: 'Evaporator 5th Floor',
    image: 'EVAP 5 FL.jpg',
    equipmentCodes: ['200-FA-03'],
  },
  // Refinery
  {
    screen: 'KSP\\REFINERY\\REFI - 1 FL',
    building: 'REFINERY',
    floorLabel: 'Refinery 1st Floor',
    image: 'REFI - 1 FL.jpg',
    equipmentCodes: ['401-FA-01/A', '401-FA-01/B'],
  },
  {
    screen: 'KSP\\REFINERY\\REFI - 2 FL',
    building: 'REFINERY',
    floorLabel: 'Refinery 2nd Floor',
    image: 'REFINERY 2.jpg',
    equipmentCodes: ['401-FA-01/A', '401-FA-01/B'],
  },
  {
    screen: 'KSP\\REFINERY\\REFI - 3 FL',
    building: 'REFINERY',
    floorLabel: 'Refinery 3rd Floor',
    image: 'REFINERY 3.jpg',
    equipmentCodes: ['401-FA-02/A', '401-FA-02/B'],
  },
  {
    screen: 'KSP\\REFINERY\\REFI - 4 FL',
    building: 'REFINERY',
    floorLabel: 'Refinery 4th Floor',
    image: 'REFINERY 4.jpg',
    equipmentCodes: ['401-FA-02/A', '401-FA-02/B'],
  },
  {
    screen: 'KSP\\REFINERY\\REFI - 5 FL',
    building: 'REFINERY',
    floorLabel: 'Refinery 5th Floor',
    image: 'REFINERY 5.jpg',
    equipmentCodes: ['401-FA-03'],
  },
  {
    screen: 'KSP\\REFINERY\\REFI - 6 FL',
    building: 'REFINERY',
    floorLabel: 'Refinery 6th Floor',
    image: 'REFINERY 6.jpg',
    equipmentCodes: ['401-FA-03'],
  },
  {
    screen: 'KSP\\REFINERY\\REFI - 7 FL',
    building: 'REFINERY',
    floorLabel: 'Refinery 7th Floor',
    image: 'REFINERY 7.jpg',
    equipmentCodes: ['401-FA-04/B'],
  },
  {
    screen: 'KSP\\REFINERY\\REFI - R FL',
    building: 'REFINERY',
    floorLabel: 'Refinery Roof / 8th Floor',
    image: 'REFINERY 8.jpg',
    equipmentCodes: ['401-FA-04/A'],
  },
  // Utilities & Safety
  {
    screen: 'KSP\\FIRE PUMP ROOM',
    building: 'FIRE PUMP ROOM',
    floorLabel: 'Fire Pump Room',
    image: 'fs.jpg',
    equipmentCodes: ['900-FA-01'],
  },
  {
    screen: 'KSP\\FIRE PROTECTION SYSTEM',
    building: 'FIRE PROTECTION SYSTEM',
    floorLabel: 'Fire Protection Overview',
    image: 'fs.jpg',
    equipmentCodes: ['402-FA-01', '402-FA-02'],
  },
  {
    screen: 'KSP\\LPG STATION',
    building: 'LPG STATION',
    floorLabel: 'LPG Gas Station',
    image: 'LPG.jpg',
    equipmentCodes: ['453-FA-01'],
  },
  {
    screen: 'KSP\\PROCESS COOLING TOWER',
    building: 'PROCESS COOLING TOWER',
    floorLabel: 'Cooling Tower',
    image: 'Process cooling tower.jpg',
    equipmentCodes: ['302-FA-01'],
  },
];

// Coordinates carefully matched to the actual labels on SITE PLAN.png (staggered slightly to prevent pill overlap)
export const SITE_PLAN_HOTSPOTS: SiteHotspot[] = [
  { building: 'RAW SUGAR SILO 2', label: 'Silo 2', defaultScreen: 'KSP\\RAW SUGAR SILO 2', x: 29.8, y: 27.0, mapType: 'site' },
  { building: 'RAW SUGAR SILO 1', label: 'Silo 1', defaultScreen: 'KSP\\RAW SUGAR SILO 1', x: 36.5, y: 45.0, mapType: 'site' },
  { building: 'REFINERY', label: 'Refinery', defaultScreen: 'KSP\\REFINERY\\REFI - 2 FL', x: 44.2, y: 31.0, mapType: 'site' },
  { building: 'WAREHOUSE BUILDING', label: 'Refinery Warehouse', defaultScreen: 'KSP\\WAREHOUSE BUILDING\\WAREHOUSE AREA', x: 61.5, y: 40.5, mapType: 'site' },
  { building: 'ADMIN BUILDING', label: 'Admin Building', defaultScreen: 'KSP\\ADMIN BUILDING\\1 ST FLOOR', x: 85.8, y: 52.5, mapType: 'site' },
  { building: 'WATER TR', label: 'Water TR', defaultScreen: 'KSP\\WATER TR', x: 13.5, y: 69.0, mapType: 'site' },
  { building: 'FIRE PUMP ROOM', label: 'Pump Room', defaultScreen: 'KSP\\FIRE PUMP ROOM', x: 11.2, y: 56.0, mapType: 'site' },
  { building: 'PROCESS COOLING TOWER', label: 'Cooling Tower', defaultScreen: 'KSP\\PROCESS COOLING TOWER', x: 20.5, y: 78.0, mapType: 'site' },
  { building: 'CANTEEN BUILDING', label: 'Canteen', defaultScreen: 'KSP\\CANTEEN BUILDING', x: 42.5, y: 62.5, mapType: 'site' },
  { building: 'LOCKER', label: 'Locker', defaultScreen: 'KSP\\LOCKER', x: 51.5, y: 66.0, mapType: 'site' },
  { building: 'ENGINEER BUILDING', label: 'Engineer Lab', defaultScreen: 'KSP\\ENGINEER BUIDING \\2 ND FLOOR', x: 43.5, y: 76.5, mapType: 'site' },
  { building: 'SPARE PART', label: 'Spare Parts', defaultScreen: 'KSP\\SPARE PART', x: 43.5, y: 88.5, mapType: 'site' },
  // Industrial Mill & Power Plant zone (shown on Full Plant Plan)
  { building: 'BOILING HOUSE', label: 'Boiling House', defaultScreen: 'KSP\\BOILING HOUSE\\BOILING 1 FL', x: 46.5, y: 58.0, mapType: 'full' },
  { building: 'EVAPORATION HOUSE', label: 'Evaporation House', defaultScreen: 'KSP\\EVAPORATION HOUSE\\EVA 1 FL', x: 40.5, y: 58.0, mapType: 'full' },
  { building: 'BOILER HOUSE', label: 'Boiler House', defaultScreen: 'KSP\\BOILER HOUSE\\BOILER 4-6 FL', x: 31.5, y: 66.5, mapType: 'full' },
  { building: 'TG HOUSE', label: 'TG House', defaultScreen: 'KSP\\TG HOUSE\\TG HOUSE 1', x: 36.5, y: 74.0, mapType: 'full' },
  { building: 'POWER PLANT', label: 'Power Plant', defaultScreen: 'KSP\\POWER PLANT\\POWER PLANT 1', x: 44.0, y: 74.0, mapType: 'full' },
  { building: 'MILLING HOUSE', label: 'Milling House', defaultScreen: 'KSP\\MILLING HOUSE', x: 41.5, y: 83.5, mapType: 'full' },
  { building: 'BAGASSE YARD', label: 'Bagasse Yard', defaultScreen: 'KSP\\BAGASSE YARD', x: 24.5, y: 82.0, mapType: 'full' },
  { building: 'WORKSHOP', label: 'Workshop', defaultScreen: 'KSP\\WORKSHOP', x: 55.5, y: 45.0, mapType: 'full' },
  { building: 'LPG STATION', label: 'LPG Station', defaultScreen: 'KSP\\LPG STATION', x: 68.5, y: 45.5, mapType: 'full' },
];

export function getFloorConfig(screen: string): FloorScreenConfig | undefined {
  return FLOOR_SCREENS.find((f) => f.screen === screen);
}

export function normalizeBuildingName(raw: string): string {
  const b = (raw || '').trim().toUpperCase();
  if (b === 'ENGINEER BUIDING') return 'ENGINEER BUILDING';
  return b || 'SYSTEM PANEL';
}
