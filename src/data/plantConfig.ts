export type PlantFilter = 'ALL' | 'KSP' | 'KPPP';
export type PlantId = 'KSP' | 'KPPP';

export const KPPP_BUILDINGS = new Set<string>([
  'POWER PLANT',
  'TG HOUSE',
  'BOILER HOUSE',
  'BAGASSE YARD',
  'WATER TR',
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
};

export function normalizeBuildingForPlant(raw: string | undefined | null): string {
  const b = (raw || '').trim().toUpperCase();
  if (b === 'ENGINEER BUIDING') return 'ENGINEER BUILDING';
  return b;
}

export function getPlantFromBuilding(building: string | undefined | null): PlantId {
  const norm = normalizeBuildingForPlant(building);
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
    for (const kb of KPPP_BUILDINGS) {
      if (upper.includes(kb)) return 'KPPP';
    }
  }
  // Panel-level fallback when screen is empty
  if (nodeAddress === 'N003' || nodeAddress === 'N004') {
    // N003 hosts all KPPP buildings (plus Milling & Workshop which have explicit screen names)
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
