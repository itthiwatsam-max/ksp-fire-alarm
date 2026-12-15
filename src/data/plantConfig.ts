export type PlantFilter = 'ALL' | 'KSP' | 'KPPP' | 'PLANT2';
export type PlantId = 'KSP' | 'KPPP' | 'PLANT2';

export const KPPP_BUILDINGS = new Set<string>([
  'POWER PLANT',
  'TG HOUSE',
  'BOILER HOUSE',
  'BAGASSE YARD',
  'WATER TR',
]);

export const PLANT2_BUILDINGS = new Set<string>([
  'อาคารโรงหีบ 2',
  'อาคารหม้อต้ม FACTORY 2',
  'KSP โรงงาน2 — อาคารโรงหีบ 2',
  'KSP โรงงาน2 — อาคารหม้อต้ม FACTORY 2',
]);

export const PLANT_META: Record<
  PlantId,
  {
    id: PlantId;
    name: string;
    labelTh: string;
    subtitle: string;
    badgeClass: string;
    accentBorder: string;
  }
> = {
  KSP: {
    id: 'KSP',
    name: 'KSP',
    labelTh: 'โรงงานน้ำตาล (KSP)',
    subtitle: 'Refinery, Boiling, Evaporation, Milling, Warehouse, Silos, Admin & Utilities',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
    accentBorder: 'border-blue-500',
  },
  KPPP: {
    id: 'KPPP',
    name: 'KPPP',
    labelTh: 'โรงไฟฟ้า (KPPP)',
    subtitle: 'Power Plant, TG House, Boiler House, Bagasse Yard & Water Treatment',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    accentBorder: 'border-emerald-500',
  },
  PLANT2: {
    id: 'PLANT2',
    name: 'KSP โรงงาน2',
    labelTh: 'KSP โรงงาน2',
    subtitle: 'อาคารโรงหีบ 2 & อาคารหม้อต้ม Factory 2 (Notifier SFP-5UD)',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    accentBorder: 'border-indigo-500',
  },
};

export function normalizeBuildingForPlant(raw: string | undefined | null): string {
  const b = (raw || '').trim().toUpperCase();
  if (b === 'ENGINEER BUIDING') return 'ENGINEER BUILDING';
  return b;
}

export function getPlantFromBuilding(building: string | undefined | null): PlantId {
  const norm = normalizeBuildingForPlant(building);
  if (norm.includes('โรงงาน2') || norm.includes('โรงหีบ 2') || norm.includes('FACTORY 2') || PLANT2_BUILDINGS.has(norm)) {
    return 'PLANT2';
  }
  if (KPPP_BUILDINGS.has(norm)) return 'KPPP';
  return 'KSP';
}

export function getPlantFromScreen(screen: string | undefined | null, nodeAddress?: string): PlantId {
  if (screen && screen.includes('\\')) {
    const b = screen.split('\\')[1] || '';
    if (b) return getPlantFromBuilding(b);
  }
  if (screen) {
    const upper = screen.toUpperCase();
    if (upper.includes('โรงงาน2') || upper.includes('FACTORY 2') || upper.includes('โรงหีบ 2')) {
      return 'PLANT2';
    }
    for (const kb of KPPP_BUILDINGS) {
      if (upper.includes(kb)) return 'KPPP';
    }
  }
  if (nodeAddress === 'SFP-5UD-1' || nodeAddress === 'SFP-5UD-2') {
    return 'PLANT2';
  }
  if (nodeAddress === 'N003' || nodeAddress === 'N004') {
    return 'KPPP';
  }
  return 'KSP';
}

export function matchesPlantFilter(
  filter: PlantFilter,
  screen?: string | null,
  building?: string | null,
  nodeAddress?: string
): boolean {
  if (filter === 'ALL') return true;
  if (building && building !== 'SYSTEM PANEL') {
    return getPlantFromBuilding(building) === filter;
  }
  return getPlantFromScreen(screen, nodeAddress) === filter;
}
