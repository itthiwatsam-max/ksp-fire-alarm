import type { DeviceRecord, LiveReportData, SimAlert } from '../types';
import { OLD_FACTORY_META, OLD_FACTORY_PANELS } from '../data/oldFactoryData';
import type { PlantFilter } from '../data/plantConfig';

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
  { key: 'speaker', nameEn: 'Speaker / Alarm Bell', nameTh: 'ลำโพง / กระดิ่งแจ้งเหตุ', shortLabel: 'Speaker / Bell', isFieldDevice: true },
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

export function buildPlant2UnifiedDevices(includePanelLevel = false): UnifiedDeviceItem[] {
  const result: UnifiedDeviceItem[] = [];
  for (const panel of OLD_FACTORY_PANELS) {
    const nodeCode = panel.id === 'milling2' ? 'SFP-5UD-1' : 'SFP-5UD-2';
    const bld = `KSP โรงงาน2 — ${panel.nameTh}`;
    const screen = `KSP โรงงาน2\\${panel.nameTh}`;

    for (const row of panel.summary) {
      let cat: DeviceCategoryKey = 'panel';
      let isField = true;
      let pointTypeLabel = row.description;

      if (row.category === 'Smoke Detector') {
        cat = 'smoke';
      } else if (row.category === 'Manual Station') {
        cat = 'manual';
      } else if (row.category === 'Battery') {
        cat = 'psu';
      } else if (row.category === 'FCP') {
        cat = 'panel';
        isField = false;
      } else if (row.category === 'Alarm Bell / Strobe') {
        // Factory 2 has 5 Alarm Bells + 2 Horn w/Strobe; Milling 2 has 11 Alarm Bells
        const strobeCount = panel.id === 'factory2' ? 2 : 0;
        const bellCount = row.total - strobeCount;
        for (let i = 1; i <= bellCount; i++) {
          result.push({
            id: `p2-${panel.id}-bell-${i}`,
            category: 'speaker',
            name: `Alarm Bell 6" #${i} (${panel.nameTh})`,
            nodeAddress: nodeCode,
            pointAddress: `ZA-${i}`,
            pointType: 'Alarm Bell 6"',
            building: bld,
            screen,
            healthStatus: 'Normal',
            statusDetail: 'Pass / ทำงานปกติ',
            lastUpdated: OLD_FACTORY_META.inspectionDateIso,
            historicalEvents: 1,
            source: 'live',
          });
        }
        for (let i = 1; i <= strobeCount; i++) {
          result.push({
            id: `p2-${panel.id}-strobe-${i}`,
            category: 'strobe',
            name: `Horn w/Strobe #${i} (${panel.nameTh})`,
            nodeAddress: nodeCode,
            pointAddress: `ZA4-${i}`,
            pointType: 'Horn w/Strobe',
            building: bld,
            screen,
            healthStatus: 'Normal',
            statusDetail: 'Pass / ทำงานปกติ',
            lastUpdated: OLD_FACTORY_META.inspectionDateIso,
            historicalEvents: 1,
            source: 'live',
          });
        }
        continue;
      }

      if (!includePanelLevel && !isField) continue;

      for (let i = 1; i <= row.total; i++) {
        result.push({
          id: `p2-${panel.id}-${cat}-${i}`,
          category: cat,
          name: `${row.description} #${i} (${panel.nameTh})`,
          nodeAddress: nodeCode,
          pointAddress: `${cat.toUpperCase()}-${i}`,
          pointType: pointTypeLabel,
          building: bld,
          screen,
          healthStatus: 'Normal',
          statusDetail: row.remark || 'Pass / ทำงานปกติ',
          lastUpdated: OLD_FACTORY_META.inspectionDateIso,
          historicalEvents: 1,
          source: 'live',
        });
      }
    }
  }
  return result;
}

export function buildUnifiedDeviceHealth(
  devices: DeviceRecord[],
  liveReport: LiveReportData,
  simAlerts: SimAlert[],
  includePanelLevel = false,
  plantFilter: PlantFilter = 'ALL'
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

  // 0. Include KSP โรงงาน2 (Notifier SFP-5UD) devices when viewing ALL or PLANT2
  if (plantFilter === 'ALL' || plantFilter === 'PLANT2') {
    unified.push(...buildPlant2UnifiedDevices(includePanelLevel));
  }

  // 1. Add all classified hardware devices from History.mdb (when not strictly PLANT2)
  if (plantFilter !== 'PLANT2') {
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
