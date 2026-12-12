import type { DeviceRecord, LiveReportData, SimAlert } from '../types';

export type DeviceCategoryKey =
  | 'smoke'
  | 'beam'
  | 'speaker'
  | 'strobe'
  | 'manual'
  | 'gas'
  | 'psu'
  | 'flow'
  | 'supervisory'
  | 'panel';

export interface DeviceCategoryMeta {
  key: DeviceCategoryKey;
  nameEn: string;
  nameTh: string;
  shortLabel: string;
  isFieldDevice: boolean;
}

export const DEVICE_CATEGORIES: DeviceCategoryMeta[] = [
  { key: 'smoke', nameEn: 'Smoke Detector', nameTh: 'อุปกรณ์ตรวจจับควัน (S-Detector)', shortLabel: 'Smoke', isFieldDevice: true },
  { key: 'beam', nameEn: 'Beam Detector', nameTh: 'บีมตรวจจับควันระยะไกล', shortLabel: 'Beam', isFieldDevice: true },
  { key: 'speaker', nameEn: 'Speaker', nameTh: 'ลำโพงแจ้งเหตุฉุกเฉิน', shortLabel: 'Speaker', isFieldDevice: true },
  { key: 'strobe', nameEn: 'Strobe Light', nameTh: 'ไฟแฟลชแจ้งเหตุเพลิงไหม้', shortLabel: 'Strobe', isFieldDevice: true },
  { key: 'manual', nameEn: 'Manual Pull Station', nameTh: 'ปุ่มกดแจ้งเหตุฉุกเฉิน (F-Detector)', shortLabel: 'Manual Pull', isFieldDevice: true },
  { key: 'gas', nameEn: 'Gas Detector', nameTh: 'อุปกรณ์ตรวจจับแก๊สรั่ว (LPG)', shortLabel: 'Gas', isFieldDevice: true },
  { key: 'psu', nameEn: 'Power Supply / Battery', nameTh: 'แหล่งจ่ายไฟสำรอง (PSU / Battery)', shortLabel: 'PSU / Battery', isFieldDevice: true },
  { key: 'flow', nameEn: 'Flow / Conveyor Monitor', nameTh: 'สวิตช์ตรวจจับน้ำ / สายพาน', shortLabel: 'Flow / Conveyor', isFieldDevice: true },
  { key: 'supervisory', nameEn: 'Supervisory / Control', nameTh: 'วาล์ว / โมดูลควบคุมระบบ', shortLabel: 'Supervisory', isFieldDevice: true },
  { key: 'panel', nameEn: 'Panel / Annunciator / Loop', nameTh: 'ตู้ควบคุมหลัก / ลูป / จอแสดงผล', shortLabel: 'Panel / Loop', isFieldDevice: false },
];

export interface UnifiedDeviceItem {
  id: string;
  category: DeviceCategoryKey;
  name: string;
  nodeAddress: string;
  pointAddress: string;
  pointType: string;
  building: string;
  screen: string;
  healthStatus: 'Normal' | 'Trouble' | 'Disabled' | 'Fire' | 'Supervisory';
  statusDetail: string;
  lastUpdated: string;
  historicalEvents: number;
  source: 'history+live' | 'history' | 'live';
}

export interface CategoryHealthSummary {
  meta: DeviceCategoryMeta;
  total: number;
  normal: number;
  trouble: number;
  disabled: number;
  fire: number;
  faulty: number; // trouble + disabled + fire
  normalPct: number;
  faultyPct: number;
}

function normAlias(s: string): string {
  return (s || '')
    .replace(/^NFN\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function stripZone(s: string): string {
  return normAlias(s).replace(/\s+ZONE\s+Z\d+$/i, '').trim();
}

export function classifyDeviceCategory(
  alias: string,
  pointType: string
): DeviceCategoryKey | null {
  const a = (alias || '').toUpperCase();
  const pt = (pointType || '').toUpperCase();

  // Exclude pure software/virtual items from hardware inventory
  if (pt === 'ZONE' || pt === 'WORKSTATION' || pt === 'NODE' || pt === 'DEVICE TYPE UNAVAILABLE') {
    if (!a.includes('FA-') && !a.includes('FA/')) return null;
  }

  if (a.includes('BEAM')) return 'beam';
  if (a.includes('GAS')) return 'gas';
  if (
    a.includes('S-DETECTOR') ||
    /\/?[1-8G]ZD/.test(a) ||
    pt.includes('SMOKE')
  ) {
    return 'smoke';
  }
  if (a.includes('MANUAL') || /\/?[1-8G]ZM/.test(a) || a.includes('ZM/')) {
    return 'manual';
  }
  if (a.includes('SPEAKER') || pt === 'SPEAKER') return 'speaker';
  if (a.includes('STROBE')) return 'strobe';
  if (
    a.includes('PSU') ||
    a.includes('PSUP') ||
    a.includes('PWR') ||
    pt === 'BATTERY' ||
    pt === 'POWER MONITOR'
  ) {
    return 'psu';
  }
  if (a.includes('FS/') || a.includes('FLOW') || a.includes('CONVEYOR')) {
    return 'flow';
  }
  if (
    a.includes('SUPERVISORY') ||
    a.includes('SHUT OFF') ||
    pt === 'TRACK SUPERVISORY' ||
    pt === 'RELAY'
  ) {
    if (a.includes('BUZZER')) return 'panel';
    return 'supervisory';
  }
  if (
    a.includes('BUZZER') ||
    a.includes('ANNUN') ||
    pt === 'CONTROL PANEL' ||
    pt === 'LOOP' ||
    pt === 'GATEWAY' ||
    pt === 'FORM C RESET' ||
    pt === 'PAM POINT'
  ) {
    return 'panel';
  }
  if (pt === 'MONITOR MODULE' || pt === 'CONTROL' || pt === 'TROUBLE MON') {
    return 'supervisory';
  }
  return null;
}

export function buildUnifiedDeviceHealth(
  devices: DeviceRecord[],
  liveReport: LiveReportData,
  simAlerts: SimAlert[],
  includePanelLevel = false
): {
  items: UnifiedDeviceItem[];
  categories: CategoryHealthSummary[];
  totals: {
    total: number;
    normal: number;
    trouble: number;
    disabled: number;
    fire: number;
    faulty: number;
    normalPct: number;
    faultyPct: number;
  };
} {
  // Build queues of active live report items so each live event is matched at most once (zero double-counting!)
  const liveExactQueues = new Map<string, Array<(typeof liveReport.items)[number]>>();
  const liveBaseQueues = new Map<string, Array<(typeof liveReport.items)[number]>>();
  const matchedLiveIds = new Set<number>();

  for (const li of liveReport.items) {
    const ex = normAlias(li.point);
    const bs = stripZone(li.point);
    if (!liveExactQueues.has(ex)) liveExactQueues.set(ex, []);
    liveExactQueues.get(ex)!.push(li);
    if (!liveBaseQueues.has(bs)) liveBaseQueues.set(bs, []);
    liveBaseQueues.get(bs)!.push(li);
  }

  const claimLiveMatch = (alias: string) => {
    const ex = normAlias(alias);
    const exactList = ex ? liveExactQueues.get(ex) : undefined;
    if (exactList) {
      const found = exactList.find((item) => !matchedLiveIds.has(item.id));
      if (found) {
        matchedLiveIds.add(found.id);
        return found;
      }
    }
    const bs = stripZone(alias);
    const baseList = bs ? liveBaseQueues.get(bs) : undefined;
    if (baseList) {
      const found = baseList.find((item) => !matchedLiveIds.has(item.id));
      if (found) {
        matchedLiveIds.add(found.id);
        return found;
      }
    }
    return undefined;
  };

  const unified: UnifiedDeviceItem[] = [];

  // 1. Add all classified hardware devices from History.mdb
  for (const d of devices) {
    const cat = classifyDeviceCategory(d.pointAlias || d.pointAddress, d.pointType);
    if (!cat) continue;
    const meta = DEVICE_CATEGORIES.find((c) => c.key === cat)!;
    if (!includePanelLevel && !meta.isFieldDevice) continue;

    const liveMatch = d.pointAlias ? claimLiveMatch(d.pointAlias) : undefined;

    let healthStatus: UnifiedDeviceItem['healthStatus'] = 'Normal';
    let statusDetail = 'Normal / พร้อมใช้งาน';
    let lastUpdated = d.lastTime ? d.lastTime.replace('T', ' ') : '—';
    let source: UnifiedDeviceItem['source'] = 'history';

    if (liveMatch) {
      healthStatus = liveMatch.statusClass;
      statusDetail = liveMatch.status;
      lastUpdated = liveMatch.rawDateTime;
      source = 'history+live';
    }

    const screen = liveMatch?.screen || d.screen || 'KSP\\SYSTEM PANEL';
    const building = (screen.split('\\')[1] || 'SYSTEM PANEL')
      .trim()
      .replace('ENGINEER BUIDING', 'ENGINEER BUILDING');

    unified.push({
      id: d.id,
      category: cat,
      name: d.pointAlias || d.pointDescription || d.pointAddress,
      nodeAddress: d.nodeAddress,
      pointAddress: d.pointAddress,
      pointType: d.pointType,
      building,
      screen,
      healthStatus,
      statusDetail,
      lastUpdated,
      historicalEvents: d.totalEvents,
      source,
    });
  }

  // 2. Append any active Live Report items that weren't matched in History.mdb
  for (const li of liveReport.items) {
    if (matchedLiveIds.has(li.id)) continue;
    const cat = classifyDeviceCategory(li.point, li.deviceCategory) || 'supervisory';
    const meta = DEVICE_CATEGORIES.find((c) => c.key === cat)!;
    if (!includePanelLevel && !meta.isFieldDevice) continue;

    unified.push({
      id: `live-${li.id}`,
      category: cat,
      name: li.cleanPoint,
      nodeAddress: li.nodeAddress,
      pointAddress: li.pointAddress,
      pointType: li.deviceCategory,
      building: li.building,
      screen: li.screen,
      healthStatus: li.statusClass,
      statusDetail: li.status,
      lastUpdated: li.rawDateTime,
      historicalEvents: li.historicalCount,
      source: 'live',
    });
  }

  // 3. Overlay any active simulated alerts
  for (const sim of simAlerts) {
    const cat = classifyDeviceCategory(sim.point, '') || 'smoke';
    unified.unshift({
      id: `sim-${sim.id}`,
      category: cat,
      name: sim.point,
      nodeAddress: sim.nodeAddress,
      pointAddress: 'SIM',
      pointType: 'Simulated Alert',
      building: sim.building,
      screen: sim.screen,
      healthStatus: sim.statusClass,
      statusDetail: `[SIM] ${sim.statusClass}`,
      lastUpdated: sim.time,
      historicalEvents: 0,
      source: 'live',
    });
  }

  // Sort: Fire -> Trouble -> Disabled -> Normal
  const rank: Record<UnifiedDeviceItem['healthStatus'], number> = {
    Fire: 0,
    Supervisory: 1,
    Trouble: 2,
    Disabled: 3,
    Normal: 4,
  };
  unified.sort((a, b) => rank[a.healthStatus] - rank[b.healthStatus] || a.name.localeCompare(b.name));

  // Build category summaries
  const visibleCats = DEVICE_CATEGORIES.filter((c) => includePanelLevel || c.isFieldDevice);
  const categories: CategoryHealthSummary[] = visibleCats.map((meta) => {
    const list = unified.filter((u) => u.category === meta.key);
    const total = list.length;
    const fire = list.filter((u) => u.healthStatus === 'Fire').length;
    const trouble = list.filter((u) => u.healthStatus === 'Trouble' || u.healthStatus === 'Supervisory').length;
    const disabled = list.filter((u) => u.healthStatus === 'Disabled').length;
    const faulty = fire + trouble + disabled;
    const normal = total - faulty;
    const normalPct = total > 0 ? Number(((normal / total) * 100).toFixed(1)) : 100;
    const faultyPct = total > 0 ? Number(((faulty / total) * 100).toFixed(1)) : 0;

    return {
      meta,
      total,
      normal,
      trouble,
      disabled,
      fire,
      faulty,
      normalPct,
      faultyPct,
    };
  });

  const total = unified.length;
  const fire = unified.filter((u) => u.healthStatus === 'Fire').length;
  const trouble = unified.filter((u) => u.healthStatus === 'Trouble' || u.healthStatus === 'Supervisory').length;
  const disabled = unified.filter((u) => u.healthStatus === 'Disabled').length;
  const faulty = fire + trouble + disabled;
  const normal = total - faulty;

  return {
    items: unified,
    categories,
    totals: {
      total,
      normal,
      trouble,
      disabled,
      fire,
      faulty,
      normalPct: total > 0 ? Number(((normal / total) * 100).toFixed(1)) : 100,
      faultyPct: total > 0 ? Number(((faulty / total) * 100).toFixed(1)) : 0,
    },
  };
}
