import React, { useMemo, useState } from 'react';
import {
  Flame,
  Radio,
  Volume2,
  Lightbulb,
  Hand,
  Wind,
  BatteryCharging,
  Waves,
  Sliders,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Ban,
  Search,
  Download,
  MapPin,
  Filter,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Factory,
  Zap,
  Building2,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import type { DeviceRecord, LiveReportData, SimAlert } from '../types';
import {
  buildUnifiedDeviceHealth,
  type DeviceCategoryKey,
} from '../utils/deviceCatalog';
import {
  getPlantFromBuilding,
  matchesPlantFilter,
  type PlantFilter,
  type PlantId,
} from '../data/plantConfig';
import { StatusBadge } from './StatusBadge';

interface DeviceHealthPageProps {
  devices: DeviceRecord[];
  liveReport: LiveReportData;
  allDevices: DeviceRecord[];
  allLiveReport: LiveReportData;
  simAlerts: SimAlert[];
  plantFilter: PlantFilter;
  onChangePlantFilter: (plant: PlantFilter) => void;
  onJumpToFloor: (screen: string) => void;
}

const BUILDING_COLORS = [
  '#dc2626',
  '#ea580c',
  '#d97706',
  '#2563eb',
  '#7c3aed',
  '#0891b2',
  '#059669',
  '#4f46e5',
  '#db2777',
  '#65a30d',
  '#0284c7',
  '#64748b',
];

const PAGE_SIZE = 40;

const CATEGORY_ICON: Record<DeviceCategoryKey, React.ReactNode> = {
  smoke: <Flame className="w-4 h-4 text-rose-600" />,
  beam: <Radio className="w-4 h-4 text-indigo-600" />,
  speaker: <Volume2 className="w-4 h-4 text-sky-600" />,
  strobe: <Lightbulb className="w-4 h-4 text-amber-600" />,
  manual: <Hand className="w-4 h-4 text-red-600" />,
  gas: <Wind className="w-4 h-4 text-orange-600" />,
  psu: <BatteryCharging className="w-4 h-4 text-emerald-600" />,
  flow: <Waves className="w-4 h-4 text-cyan-600" />,
  supervisory: <Sliders className="w-4 h-4 text-purple-600" />,
  panel: <Cpu className="w-4 h-4 text-slate-600" />,
};

function exportDeviceCsv(
  rows: ReturnType<typeof buildUnifiedDeviceHealth>['items'],
  reportDate: string
) {
  const esc = (v: string | number) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headers = [
    'Category',
    'Device Name',
    'Node',
    'Point Address',
    'Building',
    'Floor/Screen',
    'Health Status',
    'Detail',
    'Last Updated',
    'Historical Events',
  ];
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.category.toUpperCase(),
        r.name,
        r.nodeAddress,
        r.pointAddress,
        r.building,
        r.screen,
        r.healthStatus,
        r.statusDetail,
        r.lastUpdated,
        r.historicalEvents,
      ]
        .map(esc)
        .join(',')
    ),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ksp-device-health-${reportDate}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export const DeviceHealthPage: React.FC<DeviceHealthPageProps> = ({
  devices,
  liveReport,
  allDevices,
  allLiveReport,
  simAlerts,
  plantFilter,
  onChangePlantFilter,
  onJumpToFloor,
}) => {
  const [includePanel, setIncludePanel] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<DeviceCategoryKey | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'FAULTY' | 'Normal' | 'Trouble' | 'Disabled'>('ALL');
  const [buildingFilter, setBuildingFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const catalog = useMemo(
    () => buildUnifiedDeviceHealth(devices, liveReport, simAlerts, includePanel, plantFilter),
    [devices, liveReport, simAlerts, includePanel, plantFilter]
  );

  // 3-Area Combined & Individual Summary (KSP + KPPP + KSP โรงงาน2)
  const threeAreaSummary = useMemo(() => {
    const calcFor = (p: PlantFilter) => {
      if (p === 'ALL') {
        return buildUnifiedDeviceHealth(allDevices, allLiveReport, [], includePanel, 'ALL').totals;
      }
      if (p === 'PLANT2') {
        return buildUnifiedDeviceHealth([], allLiveReport, [], includePanel, 'PLANT2').totals;
      }
      const pDevs = allDevices.filter((d) => matchesPlantFilter(p, d.screen, undefined, d.nodeAddress));
      const pItems = allLiveReport.items.filter((i) =>
        matchesPlantFilter(p, i.screen, i.building, i.nodeAddress)
      );
      return buildUnifiedDeviceHealth(
        pDevs,
        { ...allLiveReport, items: pItems, totalActiveAcked: pItems.length },
        [],
        includePanel,
        p
      ).totals;
    };

    return [
      { id: 'ALL' as const, label: 'รวมทั้ง 3 พื้นที่', sub: 'KSP + KPPP + โรงงาน2', border: 'border-slate-500', badgeBg: 'bg-slate-800 text-white', icon: <Layers className="w-4 h-4" />, stats: calcFor('ALL') },
      { id: 'KSP' as const, label: 'โรงงานน้ำตาล (KSP)', sub: 'ONYXWorks', border: 'border-blue-500', badgeBg: 'bg-blue-600 text-white', icon: <Factory className="w-4 h-4" />, stats: calcFor('KSP') },
      { id: 'KPPP' as const, label: 'โรงไฟฟ้า (KPPP)', sub: 'Power Plant & Boiler', border: 'border-emerald-500', badgeBg: 'bg-emerald-600 text-white', icon: <Zap className="w-4 h-4" />, stats: calcFor('KPPP') },
      { id: 'PLANT2' as const, label: 'KSP โรงงาน2', sub: 'Notifier SFP-5UD', border: 'border-indigo-500', badgeBg: 'bg-indigo-600 text-white', icon: <Building2 className="w-4 h-4" />, stats: calcFor('PLANT2') },
    ];
  }, [allDevices, allLiveReport, includePanel]);

  const worstCategory = useMemo(() => {
    return [...catalog.categories]
      .filter((c) => c.total > 0)
      .sort((a, b) => b.faultyPct - a.faultyPct)[0];
  }, [catalog.categories]);

  const buildings = useMemo(
    () => Array.from(new Set(catalog.items.map((i) => i.building))).sort(),
    [catalog.items]
  );

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.items.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (buildingFilter !== 'ALL' && item.building !== buildingFilter) return false;
      if (statusFilter === 'FAULTY' && item.healthStatus === 'Normal') return false;
      if (statusFilter === 'Normal' && item.healthStatus !== 'Normal') return false;
      if (statusFilter === 'Trouble' && item.healthStatus !== 'Trouble' && item.healthStatus !== 'Supervisory')
        return false;
      if (statusFilter === 'Disabled' && item.healthStatus !== 'Disabled') return false;
      if (q) {
        const hay = `${item.name} ${item.nodeAddress} ${item.pointAddress} ${item.building} ${item.screen} ${item.statusDetail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog.items, selectedCategory, buildingFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredDevices.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  // Chart data
  const countChartData = useMemo(
    () =>
      catalog.categories.map((c) => ({
        name: c.meta.shortLabel,
        ปกติ: c.normal,
        Trouble: c.trouble,
        Disabled: c.disabled,
      })),
    [catalog.categories]
  );

  const pctChartData = useMemo(
    () =>
      [...catalog.categories]
        .sort((a, b) => b.faultyPct - a.faultyPct)
        .map((c) => ({
          name: c.meta.shortLabel,
          faultyPct: c.faultyPct,
          normalPct: c.normalPct,
          faultyCount: c.faulty,
          total: c.total,
        })),
    [catalog.categories]
  );

  // Building / Area problem proportion data (respects ALL / KSP / KPPP automatically via catalog.items)
  const buildingFaultData = useMemo(() => {
    const map = new Map<
      string,
      {
        building: string;
        plant: PlantId;
        total: number;
        normal: number;
        trouble: number;
        disabled: number;
        fire: number;
        faulty: number;
      }
    >();

    for (const item of catalog.items) {
      const b = item.building || 'SYSTEM PANEL';
      if (!map.has(b)) {
        map.set(b, {
          building: b,
          plant: getPlantFromBuilding(b),
          total: 0,
          normal: 0,
          trouble: 0,
          disabled: 0,
          fire: 0,
          faulty: 0,
        });
      }
      const row = map.get(b)!;
      row.total++;
      if (item.healthStatus === 'Normal') {
        row.normal++;
      } else {
        row.faulty++;
        if (item.healthStatus === 'Fire') row.fire++;
        else if (item.healthStatus === 'Disabled') row.disabled++;
        else row.trouble++;
      }
    }

    const faultyList = Array.from(map.values())
      .filter((r) => r.faulty > 0)
      .sort((a, b) => b.faulty - a.faulty);

    const sumFaulty = faultyList.reduce((acc, r) => acc + r.faulty, 0) || 1;

    return faultyList.map((r, idx) => ({
      ...r,
      sharePct: Number(((r.faulty / sumFaulty) * 100).toFixed(1)),
      buildingFaultRatePct: r.total > 0 ? Number(((r.faulty / r.total) * 100).toFixed(1)) : 0,
      color: BUILDING_COLORS[idx % BUILDING_COLORS.length],
    }));
  }, [catalog.items]);

  const scopeBadgeLabel =
    plantFilter === 'ALL'
      ? 'รวมทั้ง 3 พื้นที่ (KSP + KPPP + KSP โรงงาน2)'
      : plantFilter === 'KSP'
      ? 'โรงงานน้ำตาล (KSP)'
      : plantFilter === 'KPPP'
      ? 'โรงไฟฟ้า (KPPP)'
      : 'KSP โรงงาน2';

  return (
    <div className="space-y-6">
      {/* 3-Area Overview Strip (รวมทั้ง 3 พื้นที่ + KSP + KPPP + KSP โรงงาน2) */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              สรุปรวมอุปกรณ์ทั้ง 3 พื้นที่ (KSP + KPPP + KSP โรงงาน2) — ปกติ % / ชำรุด %
            </h2>
            <p className="text-[11px] text-slate-500">
              คลิกการ์ดเพื่อสลับดูรายละเอียดเฉพาะพื้นที่ หรือดูยอดรวมทั้ง 3 พื้นที่
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {threeAreaSummary.map((area) => {
            const active = plantFilter === area.id;
            return (
              <button
                key={area.id}
                onClick={() => {
                  onChangePlantFilter(area.id);
                  setBuildingFilter('ALL');
                  setPage(1);
                }}
                className={`text-left bg-white rounded-xl p-3.5 border-2 transition shadow-sm hover:shadow-md ${
                  active ? `${area.border} ring-2 ring-blue-500/20` : 'border-slate-300 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${area.badgeBg}`}>
                      {area.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{area.label}</div>
                      <div className="text-[10px] text-slate-500 truncate">{area.sub}</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-base font-bold text-slate-900 shrink-0">
                    {area.stats.total}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex mb-2">
                  <div className="h-full bg-emerald-500" style={{ width: `${area.stats.normalPct}%` }} />
                  <div className="h-full bg-amber-500" style={{ width: `${area.stats.faultyPct}%` }} />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono-num">
                  <span className="text-emerald-700 font-bold">
                    ปกติ {area.stats.normal} ({area.stats.normalPct}%)
                  </span>
                  <span
                    className={`font-bold ${
                      area.stats.faulty > 0 ? 'text-amber-800' : 'text-slate-400'
                    }`}
                  >
                    ชำรุด {area.stats.faulty} ({area.stats.faultyPct}%)
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top Executive KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Devices */}
        <div className="bg-white border-2 border-slate-400 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-600">
              อุปกรณ์ทั้งหมด ({includePanel ? 'รวมตู้/ลูป' : 'ภาคสนาม'})
            </span>
            <Cpu className="w-4 h-4 text-slate-600 shrink-0" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {catalog.totals.total.toLocaleString()}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">จุด</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500">
            <span>{catalog.categories.length} ประเภทหลัก</span>
            <label className="inline-flex items-center gap-1 font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includePanel}
                onChange={(e) => {
                  setIncludePanel(e.target.checked);
                  setSelectedCategory('ALL');
                  setPage(1);
                }}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              รวมตู้/ลูป
            </label>
          </div>
        </div>

        {/* Normal / Operational */}
        <div className="bg-white border-2 border-emerald-500 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-emerald-800">สถานะปกติ (พร้อมใช้)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-mono-num text-emerald-700">
                {catalog.totals.normal.toLocaleString()}
              </span>
              <span className="text-[11px] text-emerald-700/80 font-medium">จุด</span>
            </div>
            <span className="text-base font-bold font-mono-num text-emerald-800 bg-emerald-100 border border-emerald-400 px-2 py-0.5 rounded-lg">
              {catalog.totals.normalPct}%
            </span>
          </div>
          <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${catalog.totals.normalPct}%` }}
            />
          </div>
        </div>

        {/* Faulty / Not Ready (Trouble + Disabled) */}
        <div className="bg-white border-2 border-amber-500 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-amber-900">ชำรุด / ปิดใช้งาน</span>
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-mono-num text-amber-800">
                {catalog.totals.faulty.toLocaleString()}
              </span>
              <span className="text-[11px] text-amber-800/80 font-medium">จุด</span>
            </div>
            <span className="text-base font-bold font-mono-num text-amber-950 bg-amber-100 border border-amber-400 px-2 py-0.5 rounded-lg">
              {catalog.totals.faultyPct}%
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-mono-num">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 font-bold whitespace-nowrap">
              <AlertTriangle className="w-3 h-3 shrink-0" /> Trouble {catalog.totals.trouble}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 border border-blue-300 text-blue-900 font-bold whitespace-nowrap">
              <Ban className="w-3 h-3 shrink-0" /> Disabled {catalog.totals.disabled}
            </span>
          </div>
        </div>

        {/* Highest Fault Rate Category */}
        <div className="bg-white border-2 border-red-500 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-red-800">ชำรุดสัดส่วนสูงสุด</span>
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
          </div>
          {worstCategory ? (
            <>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="text-base font-bold text-slate-900 leading-tight">
                  {worstCategory.meta.nameEn}
                </span>
                <span className="text-base font-bold font-mono-num text-red-800 bg-red-100 border border-red-400 px-2 py-0.5 rounded-lg shrink-0">
                  {worstCategory.faultyPct}%
                </span>
              </div>
              <div className="mt-2 text-[10px] text-slate-500 leading-snug">
                {worstCategory.meta.nameTh} • ชำรุด/ปิด{' '}
                <strong className="font-mono-num text-red-700">{worstCategory.faulty}</strong>/{worstCategory.total} จุด
              </div>
            </>
          ) : (
            <div className="mt-3 text-[11px] text-slate-500">อุปกรณ์ทั้งหมดปกติ 100%</div>
          )}
        </div>
      </section>

      {/* Device Category Breakdown Grid (Smoke, Beam, Speaker, Strobe, Manual Pull, Gas, PSU, etc.) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              สรุปสถานะแยกตามประเภทอุปกรณ์
            </h2>
            <p className="text-[11px] text-slate-500">
              คลิกการ์ดเพื่อกรองตารางด้านล่าง • ข้อมูล ณ {liveReport.reportDateLabel}
            </p>
          </div>
          {selectedCategory !== 'ALL' && (
            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setPage(1);
              }}
              className="text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1 rounded-lg"
            >
              แสดงทุกประเภท
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {catalog.categories.map((cat) => {
            const isSelected = selectedCategory === cat.meta.key;
            const troublePct = cat.total > 0 ? (cat.trouble / cat.total) * 100 : 0;
            const disabledPct = cat.total > 0 ? (cat.disabled / cat.total) * 100 : 0;
            const firePct = cat.total > 0 ? (cat.fire / cat.total) * 100 : 0;

            const cardBorder = isSelected
              ? 'border-2 border-blue-600 ring-2 ring-blue-500/25 bg-blue-50/20'
              : cat.faultyPct >= 20
              ? 'border-2 border-red-400/90 hover:border-red-500'
              : cat.faulty > 0
              ? 'border-2 border-amber-400/90 hover:border-amber-500'
              : 'border-2 border-emerald-400/90 hover:border-emerald-500';

            return (
              <button
                key={cat.meta.key}
                onClick={() => {
                  setSelectedCategory(isSelected ? 'ALL' : cat.meta.key);
                  setPage(1);
                }}
                className={`text-left bg-white rounded-xl p-3.5 transition shadow-sm hover:shadow-md ${cardBorder}`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-300 flex items-center justify-center shrink-0">
                      {CATEGORY_ICON[cat.meta.key]}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {cat.meta.nameEn}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{cat.meta.nameTh}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold font-mono-num text-slate-900 leading-none">
                      {cat.total}
                    </div>
                    <div className="text-[9px] text-slate-400 mt-0.5">ทั้งหมด</div>
                  </div>
                </div>

                {/* Health Stacked Progress Bar */}
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex mb-2.5">
                  {cat.normal > 0 && (
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${cat.normalPct}%` }}
                      title={`ปกติ: ${cat.normal} (${cat.normalPct}%)`}
                    />
                  )}
                  {cat.fire > 0 && (
                    <div
                      className="h-full bg-red-600"
                      style={{ width: `${Math.max(firePct, 2)}%` }}
                      title={`Fire: ${cat.fire}`}
                    />
                  )}
                  {cat.trouble > 0 && (
                    <div
                      className="h-full bg-amber-400"
                      style={{ width: `${Math.max(troublePct, 2)}%` }}
                      title={`Trouble: ${cat.trouble}`}
                    />
                  )}
                  {cat.disabled > 0 && (
                    <div
                      className="h-full bg-blue-600"
                      style={{ width: `${Math.max(disabledPct, 2)}%` }}
                      title={`Disabled: ${cat.disabled}`}
                    />
                  )}
                </div>

                {/* Metrics Row: Normal vs Faulty + Percentages */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300">
                    <div className="text-[9px] font-semibold text-emerald-800">ปกติ</div>
                    <div className="mt-0.5 flex items-baseline justify-between font-mono-num">
                      <span className="font-bold text-emerald-900 text-sm">{cat.normal}</span>
                      <span className="font-bold text-emerald-700 text-[11px]">{cat.normalPct}%</span>
                    </div>
                  </div>

                  <div
                    className={`px-2.5 py-1.5 rounded-lg border ${
                      cat.faulty > 0
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div
                      className={`text-[9px] font-semibold ${
                        cat.faulty > 0 ? 'text-amber-900' : 'text-slate-500'
                      }`}
                    >
                      ชำรุด / ปิด
                    </div>
                    <div className="mt-0.5 flex items-baseline justify-between font-mono-num">
                      <span
                        className={`font-bold text-sm ${
                          cat.faulty > 0 ? 'text-amber-900' : 'text-slate-600'
                        }`}
                      >
                        {cat.faulty}
                      </span>
                      <span
                        className={`font-bold text-[11px] ${
                          cat.faultyPct >= 20
                            ? 'text-red-700'
                            : cat.faulty > 0
                            ? 'text-amber-800'
                            : 'text-slate-500'
                        }`}
                      >
                        {cat.faultyPct}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sub-breakdown: Trouble vs Disabled */}
                {cat.faulty > 0 && (
                  <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono-num text-slate-500">
                    <span>
                      Trouble:{' '}
                      <strong className={cat.trouble > 0 ? 'text-amber-700' : 'text-slate-400'}>
                        {cat.trouble}
                      </strong>
                    </span>
                    <span>
                      Disabled:{' '}
                      <strong className={cat.disabled > 0 ? 'text-blue-700' : 'text-slate-400'}>
                        {cat.disabled}
                      </strong>
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Visual Comparison Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Stacked Counts by Device Type */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              เปรียบเทียบจำนวนอุปกรณ์แยกตามประเภท (ปกติ vs Trouble vs Disabled)
            </h3>
            <p className="text-xs text-slate-500">
              แสดงจำนวนจุดจริงของ Smoke, Beam, Speaker, Strobe, Manual Pull, Gas, PSU ฯลฯ
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countChartData} margin={{ top: 8, right: 12, left: 0, bottom: 32 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  interval={0}
                  angle={-22}
                  textAnchor="end"
                  tick={{ fontSize: 10, fill: '#475569' }}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    borderColor: '#cbd5e1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '14px' }} />
                <Bar dataKey="ปกติ" stackId="a" fill="#10b981" />
                <Bar dataKey="Trouble" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Disabled" stackId="a" fill="#2563eb" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fault Rate Percentage Ranking */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              อัตราส่วนชำรุด / ปิดใช้งาน (%) แยกตามประเภท
            </h3>
            <p className="text-xs text-slate-500">
              เรียงจากประเภทที่มีเปอร์เซ็นต์ไม่พร้อมใช้งานสูงสุดไปต่ำสุด
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pctChartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={95}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'ชำรุด/ปิดใช้งาน']}
                  contentStyle={{
                    backgroundColor: '#fff',
                    borderColor: '#cbd5e1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="faultyPct" name="ชำรุด (%)" radius={[0, 4, 4, 0]}>
                  {pctChartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.faultyPct >= 25
                          ? '#dc2626'
                          : entry.faultyPct >= 10
                          ? '#f59e0b'
                          : '#3b82f6'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Building / Area Problem Proportion Charts (ALL / KSP / KPPP) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Donut Chart: Share of Problem Devices by Building/Area */}
        <div className="lg:col-span-6 bg-white border-2 border-slate-300 rounded-xl p-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                สัดส่วนพื้นที่ / อาคารที่มีอุปกรณ์ปัญหา (%)
              </h3>
              <p className="text-[11px] text-slate-500">
                ขอบเขต: <strong>{scopeBadgeLabel}</strong> • รวมอุปกรณ์มีปัญหา{' '}
                <span className="font-mono-num font-bold text-slate-800">
                  {catalog.totals.faulty}
                </span>{' '}
                จุด ใน {buildingFaultData.length} อาคาร (คลิกชื่ออาคารเพื่อกรองตาราง)
              </p>
            </div>
            {buildingFilter !== 'ALL' && (
              <button
                onClick={() => {
                  setBuildingFilter('ALL');
                  setPage(1);
                }}
                className="text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-lg"
              >
                ดูทุกอาคาร
              </button>
            )}
          </div>

          {buildingFaultData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-emerald-700 font-semibold bg-emerald-50/50 rounded-lg border border-emerald-200">
              ไม่มีอุปกรณ์ชำรุดหรือปิดใช้งานในขอบเขตที่เลือก (ปกติ 100%)
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={buildingFaultData}
                      dataKey="faulty"
                      nameKey="building"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={2}
                      onClick={(entry) => {
                        if (entry?.building) {
                          setBuildingFilter((prev) =>
                            prev === entry.building ? 'ALL' : entry.building
                          );
                          setStatusFilter('FAULTY');
                          setPage(1);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {buildingFaultData.map((entry) => (
                        <Cell
                          key={entry.building}
                          fill={entry.color}
                          stroke={buildingFilter === entry.building ? '#0f172a' : '#ffffff'}
                          strokeWidth={buildingFilter === entry.building ? 3 : 1.5}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, _name: string, props: { payload?: { sharePct?: number; trouble?: number; disabled?: number } }) => [
                        `${value} จุด (${props.payload?.sharePct ?? 0}% | T:${props.payload?.trouble ?? 0} / D:${props.payload?.disabled ?? 0})`,
                        'อุปกรณ์มีปัญหา',
                      ]}
                      contentStyle={{
                        backgroundColor: '#fff',
                        borderColor: '#cbd5e1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Interactive Building Share Legend */}
              <div className="sm:col-span-6 max-h-64 overflow-y-auto pr-1 space-y-1.5">
                {buildingFaultData.map((b) => {
                  const isActive = buildingFilter === b.building;
                  return (
                    <button
                      key={b.building}
                      onClick={() => {
                        setBuildingFilter(isActive ? 'ALL' : b.building);
                        setStatusFilter(isActive ? 'ALL' : 'FAULTY');
                        setPage(1);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition ${
                        isActive
                          ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-300'
                          : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: b.color }}
                        />
                        <span className="text-[11px] font-semibold text-slate-800 truncate">
                          {b.building}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1 py-0.2 rounded shrink-0 ${
                            b.plant === 'KPPP'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {b.plant}
                        </span>
                      </span>
                      <span className="font-mono-num text-[11px] font-bold text-slate-800 shrink-0">
                        {b.faulty}{' '}
                        <span className="text-slate-500 font-semibold">({b.sharePct}%)</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Horizontal Stacked Bar: Trouble vs Disabled per Building/Area */}
        <div className="lg:col-span-6 bg-white border-2 border-slate-300 rounded-xl p-5 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              จำนวนอุปกรณ์มีปัญหาแยกตามพื้นที่ / อาคาร (Trouble vs Disabled)
            </h3>
            <p className="text-[11px] text-slate-500">
              เรียงลำดับอาคารที่พบปัญหามากที่สุดในขอบเขต <strong>{scopeBadgeLabel}</strong>
            </p>
          </div>

          {buildingFaultData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              ไม่มีข้อมูลอุปกรณ์มีปัญหา
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={buildingFaultData.slice(0, 10)}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 6, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis
                    type="category"
                    dataKey="building"
                    width={130}
                    tick={{ fontSize: 10, fill: '#334155' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      borderColor: '#cbd5e1',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="trouble" name="Trouble" stackId="a" fill="#f59e0b" />
                  <Bar dataKey="disabled" name="Disabled" stackId="a" fill="#2563eb" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Device Directory Table */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                รายการอุปกรณ์ทั้งหมด ({filteredDevices.length.toLocaleString()} จุด)
              </h3>
              <p className="text-xs text-slate-500">
                กรองดูรายตัวตามประเภทอุปกรณ์, สถานะ (ปกติ / ชำรุด / ปิดใช้งาน) หรืออาคาร
              </p>
            </div>
            <button
              onClick={() => exportDeviceCsv(filteredDevices, liveReport.reportDate)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV ({filteredDevices.length})
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="ค้นหาชื่ออุปกรณ์ เช่น 2ZD01, BEAM, SPEAKER, 401-FA..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <Filter className="w-3.5 h-3.5 text-slate-400" />

            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value as DeviceCategoryKey | 'ALL');
                setPage(1);
              }}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
            >
              <option value="ALL">ทุกประเภทอุปกรณ์</option>
              {catalog.categories.map((c) => (
                <option key={c.meta.key} value={c.meta.key}>
                  {c.meta.nameEn} ({c.total})
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
            >
              <option value="ALL">ทุกสถานะ</option>
              <option value="FAULTY">ชำรุด / ปิดใช้งานทั้งหมด ({catalog.totals.faulty})</option>
              <option value="Trouble">เฉพาะ Trouble ({catalog.totals.trouble})</option>
              <option value="Disabled">เฉพาะ Disabled ({catalog.totals.disabled})</option>
              <option value="Normal">เฉพาะปกติ ({catalog.totals.normal})</option>
            </select>

            <select
              value={buildingFilter}
              onChange={(e) => {
                setBuildingFilter(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
            >
              <option value="ALL">ทุกอาคาร ({buildings.length})</option>
              {buildings.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-left">
              <tr>
                <th className="py-2.5 pl-4 pr-2 font-semibold">ประเภท</th>
                <th className="py-2.5 px-2 font-semibold">ชื่อจุดอุปกรณ์ (Point Name)</th>
                <th className="py-2.5 px-2 font-semibold">Node / Address</th>
                <th className="py-2.5 px-2 font-semibold">อาคาร / ชั้น</th>
                <th className="py-2.5 px-2 font-semibold">สถานะปัจจุบัน</th>
                <th className="py-2.5 px-2 font-semibold">อัปเดตล่าสุด</th>
                <th className="py-2.5 pl-2 pr-4 text-right font-semibold">แปลน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDevices.slice(startIdx, startIdx + PAGE_SIZE).map((item) => {
                const catMeta = catalog.categories.find((c) => c.meta.key === item.category);
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pl-4 pr-2 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        {CATEGORY_ICON[item.category]}
                        {catMeta?.meta.shortLabel || item.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="font-semibold text-slate-900 max-w-[230px] truncate" title={item.name}>
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-400">{item.pointType}</div>
                    </td>
                    <td className="py-2.5 px-2 font-mono-num whitespace-nowrap">
                      <span className="font-bold text-slate-800">{item.nodeAddress}</span>
                      <span className="text-slate-400"> / </span>
                      <span className="text-slate-600">{item.pointAddress}</span>
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="font-medium text-slate-800">{item.building}</div>
                      <div className="text-[11px] text-slate-400 font-mono-num truncate max-w-[170px]">
                        {item.screen.replace(/^KSP\\/, '')}
                      </div>
                    </td>
                    <td className="py-2.5 px-2">
                      <StatusBadge
                        status={item.healthStatus === 'Normal' ? 'Normal' : item.statusDetail}
                        size="xs"
                      />
                    </td>
                    <td className="py-2.5 px-2 font-mono-num text-slate-600 whitespace-nowrap">
                      {item.lastUpdated}
                    </td>
                    <td className="py-2.5 pl-2 pr-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => onJumpToFloor(item.screen)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 px-2 py-1 rounded border border-blue-200 transition whitespace-nowrap"
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        ดูแปลน
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div>
            แสดง{' '}
            <span className="font-mono-num font-semibold">
              {filteredDevices.length === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + PAGE_SIZE, filteredDevices.length)}
            </span>{' '}
            จาก{' '}
            <span className="font-mono-num font-semibold">
              {filteredDevices.length.toLocaleString()}
            </span>{' '}
            อุปกรณ์
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono-num px-2 font-semibold">
              หน้า {safePage} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
