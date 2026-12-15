import React, { useMemo, useState } from 'react';
import {
  Flame,
  AlertTriangle,
  Ban,
  ShieldAlert,
  Cpu,
  Wrench,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Building2,
  TrendingUp,
  Factory,
  Zap,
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
import type { AnalyticsData, DeviceRecord, EventRecord, LiveReportData, SimAlert } from '../types';
import { StatusBadge } from './StatusBadge';
import { DateFilterBar, matchesDateFilter, type DateFilterValue } from './DateFilterBar';
import {
  PLANT_META,
  getPlantFromBuilding,
  matchesPlantFilter,
  type PlantFilter,
} from '../data/plantConfig';
import { buildUnifiedDeviceHealth } from '../utils/deviceCatalog';
import { OLD_FACTORY_META, getOldFactoryTotals } from '../data/oldFactoryData';

interface OverviewPageProps {
  analytics: AnalyticsData;
  liveReport: LiveReportData;
  allLiveReport: LiveReportData;
  allDevices: DeviceRecord[];
  filteredEvents: EventRecord[];
  simAlerts: SimAlert[];
  plantFilter: PlantFilter;
  onChangePlantFilter: (plant: PlantFilter) => void;
  onOpenOldFactory: () => void;
  onNavigateFloor: (screen: string) => void;
  onNavigateEvents: (tab: 'live' | 'history' | 'audit', statusFilter?: string) => void;
}

const fmt = (n: number) => n.toLocaleString('en-US');

const AREA_PIE_COLORS = [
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

export const OverviewPage: React.FC<OverviewPageProps> = ({
  analytics,
  liveReport,
  allLiveReport,
  allDevices,
  filteredEvents,
  simAlerts,
  plantFilter,
  onChangePlantFilter,
  onOpenOldFactory,
  onNavigateFloor,
  onNavigateEvents,
}) => {
  const [noisyScope, setNoisyScope] = useState<'all' | 'field'>('all');
  const oldFactoryTotals = useMemo(() => getOldFactoryTotals(), []);

  // Head-to-head KSP vs KPPP comparison metrics (always calculated from full dataset)
  const plantComparison = useMemo(() => {
    const computePlant = (plant: 'KSP' | 'KPPP') => {
      const pLiveItems = allLiveReport.items.filter((i) =>
        matchesPlantFilter(plant, i.screen, i.building, i.nodeAddress)
      );
      const pDevices = allDevices.filter((d) =>
        matchesPlantFilter(plant, d.screen, undefined, d.nodeAddress)
      );
      const pLiveReport: LiveReportData = {
        ...allLiveReport,
        items: pLiveItems,
        totalActiveAcked: pLiveItems.length,
      };
      const health = buildUnifiedDeviceHealth(pDevices, pLiveReport, [], false);
      const fire = pLiveItems.filter((i) => i.statusClass === 'Fire').length;
      const trouble = pLiveItems.filter((i) => i.statusClass === 'Trouble').length;
      const disabled = pLiveItems.filter((i) => i.statusClass === 'Disabled').length;
      const buildingsCount = new Set(
        pDevices
          .map((d) => (d.screen || '').split('\\')[1])
          .filter(Boolean)
      ).size;

      return {
        plant,
        meta: PLANT_META[plant],
        fire,
        trouble,
        disabled,
        activeTotal: pLiveItems.length,
        buildingsCount,
        totalDevices: health.totals.total,
        normalDevices: health.totals.normal,
        faultyDevices: health.totals.faulty,
        normalPct: health.totals.normalPct,
        faultyPct: health.totals.faultyPct,
      };
    };

    return {
      ksp: computePlant('KSP'),
      kppp: computePlant('KPPP'),
    };
  }, [allLiveReport, allDevices]);

  const liveFire =
    liveReport.workstationCounters.fire +
    simAlerts.filter((a) => a.statusClass === 'Fire').length;
  const liveSupervisory =
    liveReport.workstationCounters.supervisory +
    simAlerts.filter((a) => a.statusClass === 'Supervisory').length;
  const liveTrouble =
    liveReport.workstationCounters.trouble +
    simAlerts.filter((a) => a.statusClass === 'Trouble').length;
  const liveDisabled =
    liveReport.workstationCounters.disabled +
    simAlerts.filter((a) => a.statusClass === 'Disabled').length;

  // Group live 12/12/2026 active events by building
  const liveByBuilding = useMemo(() => {
    const map = new Map<
      string,
      { building: string; trouble: number; disabled: number; total: number; screen: string }
    >();
    for (const item of liveReport.items) {
      const key = item.building;
      if (!map.has(key)) {
        map.set(key, {
          building: key,
          trouble: 0,
          disabled: 0,
          total: 0,
          screen: item.screen,
        });
      }
      const entry = map.get(key)!;
      entry.total++;
      if (item.statusClass === 'Trouble') entry.trouble++;
      if (item.statusClass === 'Disabled') entry.disabled++;
    }
    const sorted = Array.from(map.values()).sort((a, b) => b.total - a.total);
    const totalAll = sorted.reduce((acc, r) => acc + r.total, 0) || 1;
    return sorted.map((r, idx) => ({
      ...r,
      plant: getPlantFromBuilding(r.building),
      sharePct: Number(((r.total / totalAll) * 100).toFixed(1)),
      color: AREA_PIE_COLORS[idx % AREA_PIE_COLORS.length],
    }));
  }, [liveReport]);

  // Group live active events by device category
  const liveByCategory = useMemo(() => {
    const map = new Map<string, { category: string; trouble: number; disabled: number; total: number }>();
    for (const item of liveReport.items) {
      const cat = item.deviceCategory;
      if (!map.has(cat)) map.set(cat, { category: cat, trouble: 0, disabled: 0, total: 0 });
      const e = map.get(cat)!;
      e.total++;
      if (item.statusClass === 'Trouble') e.trouble++;
      else e.disabled++;
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [liveReport]);

  const activeTroubles = useMemo(
    () => liveReport.items.filter((i) => i.statusClass === 'Trouble'),
    [liveReport]
  );

  // Date filter (Day / Month / Year) for Historical Analytics
  const [excludeSepStorm, setExcludeSepStorm] = useState(false);
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    granularity: 'month',
    year: 'ALL',
    month: 'ALL',
    day: 'ALL',
  });

  const baseDailyTrend = useMemo(() => {
    if (plantFilter === 'ALL') return analytics.dailyTrend;
    const map = new Map<
      string,
      { date: string; total: number; fire: number; supervisory: number; trouble: number; disabled: number }
    >();
    for (const ev of filteredEvents) {
      if (!ev.time) continue;
      const date = ev.time.slice(0, 10);
      if (!map.has(date)) {
        map.set(date, { date, total: 0, fire: 0, supervisory: 0, trouble: 0, disabled: 0 });
      }
      const row = map.get(date)!;
      row.total++;
      if (ev.status === 'Fire') row.fire++;
      else if (ev.status === 'Supervisory') row.supervisory++;
      else if (ev.status === 'Trouble') row.trouble++;
      else if (ev.status === 'Disabled') row.disabled++;
    }
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [plantFilter, analytics.dailyTrend, filteredEvents]);

  const availableYears = useMemo(() => {
    const yrs = new Set(baseDailyTrend.map((d) => d.date.slice(0, 4)));
    return Array.from(yrs).sort().reverse();
  }, [baseDailyTrend]);

  const availableDays = useMemo(() => {
    const days = new Set(
      baseDailyTrend
        .filter((d) => {
          const [y, m] = d.date.split('-');
          if (dateFilter.year !== 'ALL' && y !== dateFilter.year) return false;
          if (dateFilter.month !== 'ALL' && m !== dateFilter.month) return false;
          return true;
        })
        .map((d) => d.date.slice(8, 10))
    );
    return Array.from(days).sort();
  }, [baseDailyTrend, dateFilter.year, dateFilter.month]);

  const filteredDaily = useMemo(() => {
    return baseDailyTrend.filter((d) => {
      if (excludeSepStorm && d.date.startsWith('2022-09')) return false;
      return matchesDateFilter(d.date, dateFilter);
    });
  }, [baseDailyTrend, dateFilter, excludeSepStorm]);

  const filteredPeriodTotals = useMemo(() => {
    let total = 0;
    let fire = 0;
    let supervisory = 0;
    let trouble = 0;
    let disabled = 0;
    for (const d of filteredDaily) {
      total += d.total;
      fire += d.fire;
      supervisory += d.supervisory;
      trouble += d.trouble;
      disabled += d.disabled;
    }
    return { total, fire, supervisory, trouble, disabled };
  }, [filteredDaily]);

  const trendChartData = useMemo(() => {
    if (dateFilter.granularity === 'day') {
      return filteredDaily.map((d) => ({
        label: d.date.slice(5), // MM-DD
        fullLabel: d.date,
        total: d.total,
        fire: d.fire,
        supervisory: d.supervisory,
        trouble: d.trouble,
        disabled: d.disabled,
      }));
    }

    if (dateFilter.granularity === 'year') {
      const yMap = new Map<
        string,
        { label: string; total: number; fire: number; supervisory: number; trouble: number; disabled: number }
      >();
      for (const d of filteredDaily) {
        const y = d.date.slice(0, 4);
        if (!yMap.has(y)) {
          yMap.set(y, { label: `ปี ${y}`, total: 0, fire: 0, supervisory: 0, trouble: 0, disabled: 0 });
        }
        const entry = yMap.get(y)!;
        entry.total += d.total;
        entry.fire += d.fire;
        entry.supervisory += d.supervisory;
        entry.trouble += d.trouble;
        entry.disabled += d.disabled;
      }
      return Array.from(yMap.values());
    }

    // Monthly grouping from filteredDaily so year/month/day selections always stay consistent
    const mMap = new Map<
      string,
      { label: string; total: number; fire: number; supervisory: number; trouble: number; disabled: number }
    >();
    for (const d of filteredDaily) {
      const m = d.date.slice(0, 7);
      if (!mMap.has(m)) {
        mMap.set(m, { label: m.slice(2), total: 0, fire: 0, supervisory: 0, trouble: 0, disabled: 0 });
      }
      const entry = mMap.get(m)!;
      entry.total += d.total;
      entry.fire += d.fire;
      entry.supervisory += d.supervisory;
      entry.trouble += d.trouble;
      entry.disabled += d.disabled;
    }
    return Array.from(mMap.values());
  }, [filteredDaily, dateFilter.granularity]);

  const granularityLabel =
    dateFilter.granularity === 'day'
      ? 'รายวัน'
      : dateFilter.granularity === 'year'
      ? 'รายปี'
      : 'รายเดือน';

  const filteredNoisy = useMemo(() => {
    const plantMatched = analytics.topNoisyDevices.filter((d) =>
      matchesPlantFilter(plantFilter, d.screen, undefined, d.nodeAddress)
    );
    if (noisyScope === 'field') {
      return plantMatched.filter((d) => d.screen && d.screen.trim() !== '').slice(0, 12);
    }
    return plantMatched.slice(0, 12);
  }, [analytics.topNoisyDevices, noisyScope, plantFilter]);

  const panelNodes = useMemo(
    () =>
      analytics.nodeSummary.filter((n) => {
        if (!['N001', 'N002', 'N003', 'N004', 'N005', 'N006', '192.168.15.70 NFN'].includes(n.nodeAddress)) {
          return false;
        }
        if (plantFilter === 'KPPP') return ['N003', 'N004'].includes(n.nodeAddress);
        if (plantFilter === 'KSP') return ['N001', 'N002', 'N005', 'N006', '192.168.15.70 NFN'].includes(n.nodeAddress);
        return true;
      }),
    [analytics.nodeSummary, plantFilter]
  );

  const topCauses = useMemo(() => analytics.eventCauseSummary.slice(0, 10), [analytics]);

  return (
    <div className="space-y-6">
      {/* SECTION 0: KSP vs KPPP vs KSP โรงงานเก่า SIDE-BY-SIDE COMPARISON */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[plantComparison.ksp, plantComparison.kppp].map((p) => {
          const isKsp = p.plant === 'KSP';
          const isSelected = plantFilter === p.plant;
          return (
            <div
              key={p.plant}
              onClick={() => onChangePlantFilter(isSelected ? 'ALL' : p.plant)}
              className={`cursor-pointer bg-white rounded-xl p-4 border-2 transition shadow-sm hover:shadow-md ${
                isSelected
                  ? isKsp
                    ? 'border-blue-600 ring-2 ring-blue-500/20'
                    : 'border-emerald-600 ring-2 ring-emerald-500/20'
                  : isKsp
                  ? 'border-blue-300 hover:border-blue-500'
                  : 'border-emerald-300 hover:border-emerald-500'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isKsp
                        ? 'bg-blue-600 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {isKsp ? <Factory className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-bold text-slate-900 truncate">{p.meta.labelTh}</h3>
                      {isSelected && (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                            isKsp ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
                          }`}
                        >
                          กรองอยู่
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 truncate">{p.meta.subtitle}</p>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                  {isSelected ? 'ดูรวม' : 'กรอง →'}
                </span>
              </div>

              {/* Readiness Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="font-semibold text-slate-600">
                    พร้อมใช้ {p.normalDevices}/{p.totalDevices} จุด
                  </span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    ปกติ {p.normalPct}% • ชำรุด {p.faultyPct}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${p.normalPct}%` }}
                  />
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${p.faultyPct}%` }}
                  />
                </div>
              </div>

              {/* 4 Mini Metrics */}
              <div className="grid grid-cols-4 gap-1.5 text-center font-mono-num">
                <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[9px] font-semibold text-slate-500">อุปกรณ์</div>
                  <div className="text-sm font-bold text-slate-900">{p.totalDevices}</div>
                </div>
                <div className="p-1.5 rounded-lg bg-red-50/70 border border-red-200">
                  <div className="text-[9px] font-semibold text-red-700">Fire</div>
                  <div className="text-sm font-bold text-red-700">{p.fire}</div>
                </div>
                <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-300">
                  <div className="text-[9px] font-semibold text-amber-800">Trouble</div>
                  <div className="text-sm font-bold text-amber-900">{p.trouble}</div>
                </div>
                <div className="p-1.5 rounded-lg bg-blue-50 border border-blue-300">
                  <div className="text-[9px] font-semibold text-blue-800">Disabled</div>
                  <div className="text-sm font-bold text-blue-900">{p.disabled}</div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Card 3: KSP โรงงานเก่า (โรงงาน 2 — Notifier SFP-5UD) */}
        <div
          onClick={onOpenOldFactory}
          className="cursor-pointer bg-white rounded-xl p-4 border-2 border-indigo-400 hover:border-indigo-600 transition shadow-sm hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-900 truncate">
                  KSP โรงงานเก่า (โรงงาน 2)
                </h3>
                <p className="text-[10px] text-slate-500 truncate">
                  โรงหีบ 2 & หม้อต้ม Factory 2 • ทดสอบ {OLD_FACTORY_META.inspectionDateTh}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-semibold text-indigo-700 shrink-0">
              เปิดรายงาน →
            </span>
          </div>

          <div className="mb-3">
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span className="font-semibold text-slate-600">
                ผ่านทดสอบ {oldFactoryTotals.pass}/{oldFactoryTotals.total} หน่วย
              </span>
              <span className="font-mono-num font-bold text-emerald-700">
                ปกติ {oldFactoryTotals.passPct}% • ชำรุด {oldFactoryTotals.failPct}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
              <div className="h-full bg-emerald-500" style={{ width: '100%' }} />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-center font-mono-num">
            <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[9px] font-semibold text-slate-500">ทั้งหมด</div>
              <div className="text-sm font-bold text-slate-900">{oldFactoryTotals.total}</div>
            </div>
            <div className="p-1.5 rounded-lg bg-rose-50 border border-rose-200">
              <div className="text-[9px] font-semibold text-rose-700">Smoke</div>
              <div className="text-sm font-bold text-rose-800">{oldFactoryTotals.smoke}</div>
            </div>
            <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-200">
              <div className="text-[9px] font-semibold text-amber-800">Manual</div>
              <div className="text-sm font-bold text-amber-900">{oldFactoryTotals.manual}</div>
            </div>
            <div className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-300">
              <div className="text-[9px] font-semibold text-emerald-800">Fail</div>
              <div className="text-sm font-bold text-emerald-800">{oldFactoryTotals.fail}</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: LIVE WORKSTATION SNAPSHOT (12/12/2026) */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-trouble-pulse" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                สถานะระบบปัจจุบัน (Live ONYXWorks Snapshot)
              </h2>
              <p className="text-xs text-slate-500">
                อ้างอิง {liveReport.reportTitle} วันที่{' '}
                <span className="font-mono-num font-semibold text-slate-700">
                  {liveReport.reportDateLabel}
                </span>{' '}
                • {liveReport.source}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateEvents('live')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 transition"
            >
              ดูรายการค้างทั้งหมด ({liveReport.totalActiveAcked})
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4 Primary Status KPI Cards: Fire, Supervisory, Trouble, Disabled */}
        <div className="p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Fire */}
          <button
            onClick={() => onNavigateEvents('live', 'Fire')}
            className={`text-left p-3.5 rounded-xl border-2 transition shadow-xs ${
              liveFire > 0
                ? 'bg-red-50 border-red-500 ring-2 ring-red-200'
                : 'bg-white border-slate-300 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-slate-700">Fire Alarm</span>
              <Flame className={`w-4 h-4 ${liveFire > 0 ? 'text-red-600' : 'text-slate-400'}`} />
            </div>
            <div
              className={`text-2xl font-bold font-mono-num ${
                liveFire > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {liveFire}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              {liveFire > 0 ? 'แจ้งเหตุเพลิงไหม้!' : 'ปกติ'}
            </div>
          </button>

          {/* Supervisory */}
          <button
            onClick={() => onNavigateEvents('live', 'Supervisory')}
            className={`text-left p-3.5 rounded-xl border-2 transition shadow-xs ${
              liveSupervisory > 0
                ? 'bg-orange-50 border-orange-500'
                : 'bg-white border-slate-300 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-slate-700">Supervisory</span>
              <ShieldAlert
                className={`w-4 h-4 ${liveSupervisory > 0 ? 'text-orange-600' : 'text-slate-400'}`}
              />
            </div>
            <div className="text-2xl font-bold font-mono-num text-slate-900">{liveSupervisory}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">ปกติ</div>
          </button>

          {/* Trouble */}
          <button
            onClick={() => onNavigateEvents('live', 'Trouble')}
            className="text-left p-3.5 rounded-xl border-2 bg-amber-50/90 border-amber-500 hover:bg-amber-100/80 transition shadow-xs"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-amber-950">Trouble</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold font-mono-num text-amber-900">{liveTrouble}</div>
            <div className="text-[10px] text-amber-900/80 mt-0.5 font-medium">
              ต้องตรวจสอบด่วน
            </div>
          </button>

          {/* Disabled */}
          <button
            onClick={() => onNavigateEvents('live', 'Disabled')}
            className="text-left p-3.5 rounded-xl border-2 bg-blue-50/90 border-blue-500 hover:bg-blue-100/70 transition shadow-xs"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-blue-950">Disabled</span>
              <Ban className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold font-mono-num text-blue-900">{liveDisabled}</div>
            <div className="text-[10px] text-blue-800/85 mt-0.5 font-medium truncate">
              {liveByBuilding[0]
                ? `${liveByBuilding[0].building} (${liveByBuilding[0].disabled})`
                : 'ปิดใช้งาน'}
            </div>
          </button>
        </div>

        {/* Active Breakdown: Building Hotspot Bar + 13 Active Troubles */}
        <div className="px-5 pb-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Live Active by Building */}
          <div className="lg:col-span-6 border border-slate-200 rounded-xl p-4 bg-slate-50/40">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  สรุปจุด Trouble & Disabled แยกตามอาคาร (ณ {liveReport.reportDateLabel})
                </h3>
              </div>
              <span className="text-[11px] text-slate-500">คลิกอาคารเพื่อเปิดแปลน</span>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {liveByBuilding.map((b) => {
                const maxTotal = liveByBuilding[0]?.total || 1;
                const troubleW = (b.trouble / maxTotal) * 100;
                const disabledW = (b.disabled / maxTotal) * 100;
                return (
                  <button
                    key={b.building}
                    onClick={() => onNavigateFloor(b.screen)}
                    className="w-full group flex items-center gap-3 p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition text-left"
                  >
                    <div className="w-40 shrink-0">
                      <div className="text-xs font-semibold text-slate-800 group-hover:text-blue-700 truncate">
                        {b.building}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono-num">
                        {b.trouble > 0 && (
                          <span className="text-amber-700 font-semibold mr-2">
                            {b.trouble} Trouble
                          </span>
                        )}
                        {b.disabled > 0 && (
                          <span className="text-blue-700 font-semibold">
                            {b.disabled} Disabled
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                      {b.trouble > 0 && (
                        <div
                          className="h-full bg-amber-500"
                          style={{ width: `${Math.max(troubleW, 3)}%` }}
                        />
                      )}
                      {b.disabled > 0 && (
                        <div
                          className="h-full bg-blue-500"
                          style={{ width: `${Math.max(disabledW, 3)}%` }}
                        />
                      )}
                    </div>
                    <div className="w-8 text-right font-mono-num text-xs font-bold text-slate-700">
                      {b.total}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Immediate Action — 13 Active Troubles */}
          <div className="lg:col-span-6 border border-amber-200 rounded-xl p-4 bg-amber-50/30">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-700" />
                <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                  รายการ Trouble ที่ค้างอยู่ตอนนี้ ({activeTroubles.length} จุด — ลำดับความสำคัญซ่อมบำรุง)
                </h3>
              </div>
              <button
                onClick={() => onNavigateEvents('live', 'Trouble')}
                className="text-[11px] font-semibold text-amber-800 hover:underline"
              >
                ดูทั้งหมด
              </button>
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {activeTroubles.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigateFloor(item.screen)}
                  className="cursor-pointer flex items-center justify-between gap-3 p-2.5 rounded-lg bg-white border border-amber-200/70 hover:border-amber-400 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.nodeAddress}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {item.cleanPoint}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                      <span>{item.building}</span>
                      <span>•</span>
                      <span className="font-mono-num">{item.rawDateTime}</span>
                    </div>
                  </div>
                  <StatusBadge status={item.status} size="xs" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Building / Area Problem Proportion Chart Row (ALL / KSP / KPPP) */}
        {liveByBuilding.length > 0 && (
          <div className="px-5 pb-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 border-2 border-slate-200 rounded-xl p-4 bg-white">
              <div className="mb-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  กราฟสัดส่วนพื้นที่ / อาคารที่มีปัญหา (%) —{' '}
                  {plantFilter === 'ALL' ? 'ทั้งหมด (KSP + KPPP)' : plantFilter}
                </h3>
                <p className="text-[11px] text-slate-500">
                  รวมจุด Trouble + Disabled ทั้งหมด {liveReport.totalActiveAcked} จุด ใน{' '}
                  {liveByBuilding.length} พื้นที่ (คลิกเพื่อเปิดแปลนอาคาร)
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-6 h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={liveByBuilding}
                        dataKey="total"
                        nameKey="building"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={78}
                        paddingAngle={2}
                        onClick={(entry) => {
                          if (entry?.screen) onNavigateFloor(entry.screen);
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        {liveByBuilding.map((entry) => (
                          <Cell key={entry.building} fill={entry.color} stroke="#ffffff" strokeWidth={1.5} />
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
                <div className="sm:col-span-6 max-h-56 overflow-y-auto pr-1 space-y-1">
                  {liveByBuilding.map((b) => (
                    <button
                      key={b.building}
                      onClick={() => onNavigateFloor(b.screen)}
                      className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded-md hover:bg-slate-100 text-left transition"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: b.color }}
                        />
                        <span className="text-[11px] font-semibold text-slate-800 truncate">
                          {b.building}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1 rounded shrink-0 ${
                            b.plant === 'KPPP'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {b.plant}
                        </span>
                      </span>
                      <span className="font-mono-num text-[11px] font-bold text-slate-700 shrink-0">
                        {b.sharePct}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 border-2 border-slate-200 rounded-xl p-4 bg-white">
              <div className="mb-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  อันดับพื้นที่ / อาคารที่มีปัญหาสูงสุด (Trouble vs Disabled)
                </h3>
                <p className="text-[11px] text-slate-500">
                  เปรียบเทียบจำนวนจุดขัดข้องและจุดปิดใช้งานรายอาคาร
                </p>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={liveByBuilding.slice(0, 10)}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 6, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis
                      type="category"
                      dataKey="building"
                      width={125}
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
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="trouble" name="Trouble" stackId="a" fill="#f59e0b" />
                    <Bar dataKey="disabled" name="Disabled" stackId="a" fill="#2563eb" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: HISTORICAL ANALYTICS (History.mdb — 170,626 EVENTS) */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              วิเคราะห์ข้อมูลย้อนหลัง & วางแผนซ่อมบำรุง (History.mdb Analytics)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ช่วงที่เลือก:{' '}
              <span className="font-mono-num font-bold text-slate-800">
                {fmt(filteredPeriodTotals.total)}
              </span>{' '}
              เหตุการณ์ (จากทั้งหมด {fmt(analytics.meta.totalEvents)} •{' '}
              {analytics.meta.minDate.slice(0, 10)} ถึง {analytics.meta.maxDate.slice(0, 10)})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 font-semibold font-mono-num">
              Fire: {fmt(filteredPeriodTotals.fire)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200 font-semibold font-mono-num">
              Supervisory: {fmt(filteredPeriodTotals.supervisory)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold font-mono-num">
              Trouble: {fmt(filteredPeriodTotals.trouble)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold font-mono-num">
              Disabled: {fmt(filteredPeriodTotals.disabled)}
            </span>
          </div>
        </div>

        {/* Day / Month / Year Filter Bar */}
        <DateFilterBar
          value={dateFilter}
          availableYears={availableYears}
          availableDays={availableDays}
          onChange={setDateFilter}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Dynamic Day / Month / Year Event Trend */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                แนวโน้มเหตุการณ์{granularityLabel} ({trendChartData.length} ช่วง)
              </h3>
              <p className="text-xs text-slate-500">
                ก.ย. 2022 เกิด Ground Fault Loop 2 (N005) สูงถึง 131,994 ครั้ง — เลือกกรอง วัน/เดือน/ปี ด้านบนได้
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1.5 rounded-lg cursor-pointer select-none">
              <input
                type="checkbox"
                checked={excludeSepStorm}
                onChange={(e) => setExcludeSepStorm(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              ซ่อนช่วง Spike ก.ย. 2022
            </label>
          </div>
          <div className="h-64">
            {trendChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                ไม่มีข้อมูลเหตุการณ์ในช่วง วัน/เดือน/ปี ที่เลือก
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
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
                  <Bar dataKey="supervisory" name="Supervisory" stackId="a" fill="#f97316" />
                  <Bar dataKey="disabled" name="Disabled" stackId="a" fill="#3b82f6" />
                  <Bar dataKey="fire" name="Fire Alarm" stackId="a" fill="#dc2626" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top Trouble Causes */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">สาเหตุปัญหาหลัก (Root Cause Breakdown)</h3>
            <p className="text-xs text-slate-500">
              จัดอันดับจากคำอธิบายเหตุการณ์ในระบบ Notifier (Ground Fault / No Response / Battery / Open Circuit)
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topCauses.slice(0, 8)}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis
                  type="category"
                  dataKey="cause"
                  width={130}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    borderColor: '#cbd5e1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="จำนวนครั้ง" radius={[0, 4, 4, 0]}>
                  {topCauses.slice(0, 8).map((c, idx) => (
                    <Cell
                      key={c.cause}
                      fill={
                        idx === 0
                          ? '#dc2626'
                          : idx <= 2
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
      </div>

      {/* Panel Nodes Health + Live Device Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Panel / Node Summary */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900">
                สถานะตู้ควบคุมหลัก (FACP / DVC / NFN Gateway)
              </h3>
            </div>
            <span className="text-xs text-slate-500">เครือข่าย NOTI-FIRE-NET (Net 2)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-semibold">Node</th>
                  <th className="py-2 pr-3 font-semibold">ชื่อตู้ / รุ่นอุปกรณ์</th>
                  <th className="py-2 px-2 text-right font-semibold">จุดอุปกรณ์</th>
                  <th className="py-2 px-2 text-right font-semibold text-red-700">Fire</th>
                  <th className="py-2 px-2 text-right font-semibold text-orange-700">Supv</th>
                  <th className="py-2 px-2 text-right font-semibold text-amber-700">Trouble</th>
                  <th className="py-2 px-2 text-right font-semibold text-blue-700">Disabled</th>
                  <th className="py-2 pl-2 text-right font-semibold">รวมเหตุการณ์</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {panelNodes.map((n) => (
                  <tr key={n.nodeAddress} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-mono-num font-bold text-slate-900">
                      {n.nodeAddress}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-800">{n.nodeAlias || n.nodeAddress}</div>
                      <div className="text-[11px] text-slate-500">{n.nodeType}</div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num text-slate-700">
                      {fmt(n.uniquePoints)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num font-semibold text-red-700">
                      {n.fire > 0 ? fmt(n.fire) : '—'}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num text-orange-700">
                      {n.supervisory > 0 ? fmt(n.supervisory) : '—'}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num font-semibold text-amber-700">
                      {fmt(n.trouble)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num text-blue-700">
                      {n.disabled > 0 ? fmt(n.disabled) : '—'}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono-num font-bold text-slate-900">
                      {fmt(n.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Report by Device Category */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">
            แยกประเภทอุปกรณ์ที่ค้าง (12/12/2026)
          </h3>
          <p className="text-xs text-slate-500 mb-3.5">
            สรุป 73 จุดที่ Trouble / Disabled ตามชนิดอุปกรณ์
          </p>
          <div className="space-y-2.5">
            {liveByCategory.map((c) => (
              <div key={c.category} className="flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium truncate pr-2">{c.category}</span>
                <div className="flex items-center gap-1.5 shrink-0 font-mono-num">
                  {c.trouble > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold text-[11px]">
                      {c.trouble}T
                    </span>
                  )}
                  {c.disabled > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold text-[11px]">
                      {c.disabled}D
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 3: TOP NOISY / BAD ACTOR DEVICES */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Top Noisy Devices / จุดที่เกิดสัญญาณซ้ำซ้อนสูงสุด (Bad Actors)
            </h3>
            <p className="text-xs text-slate-500">
              ช่วยทีมซ่อมบำรุงระบุสายไฟลงกราวด์ (Ground Fault), PSU ขัดข้อง หรืออุปกรณ์ที่ส่งเสียงเตือนซ้ำบ่อยที่สุด
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
            <button
              onClick={() => setNoisyScope('all')}
              className={`px-3 py-1 rounded-md font-semibold transition ${
                noisyScope === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              รวมทั้งหมด (รวม Loop/Panel)
            </button>
            <button
              onClick={() => setNoisyScope('field')}
              className={`px-3 py-1 rounded-md font-semibold transition ${
                noisyScope === 'field' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              เฉพาะจุดในอาคาร (Field Devices)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-left">
              <tr>
                <th className="py-2.5 pl-5 pr-2 font-semibold">#</th>
                <th className="py-2.5 px-2 font-semibold">Node / Address</th>
                <th className="py-2.5 px-2 font-semibold">ชื่อจุดอุปกรณ์ (Point Alias)</th>
                <th className="py-2.5 px-2 font-semibold">ประเภท</th>
                <th className="py-2.5 px-2 font-semibold">อาคาร / โซน</th>
                <th className="py-2.5 px-2 text-right font-semibold text-amber-700">Trouble</th>
                <th className="py-2.5 px-2 text-right font-semibold text-orange-700">Supv</th>
                <th className="py-2.5 px-2 text-right font-semibold text-red-700">Fire</th>
                <th className="py-2.5 px-2 text-right font-semibold">รวมทั้งหมด</th>
                <th className="py-2.5 pl-2 pr-5 font-semibold">สถานะล่าสุด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredNoisy.map((d, idx) => (
                <tr
                  key={d.id}
                  onClick={() => d.screen && onNavigateFloor(d.screen)}
                  className={`hover:bg-slate-50 ${d.screen ? 'cursor-pointer' : ''}`}
                >
                  <td className="py-2.5 pl-5 pr-2 font-mono-num text-slate-400 font-semibold">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-2 font-mono-num">
                    <span className="font-bold text-slate-900">{d.nodeAddress}</span>
                    <span className="text-slate-400"> / </span>
                    <span className="text-slate-700">{d.pointAddress}</span>
                  </td>
                  <td className="py-2.5 px-2 font-semibold text-slate-900 max-w-xs truncate">
                    {d.pointAlias || d.pointDescription || d.pointAddress}
                  </td>
                  <td className="py-2.5 px-2 text-slate-600">{d.pointType}</td>
                  <td className="py-2.5 px-2 text-slate-600">
                    {d.screen ? (
                      <span className="text-blue-700 hover:underline font-medium">
                        {d.screen.replace(/^KSP\\/, '')}
                      </span>
                    ) : (
                      <span className="text-slate-400">System / Panel Level</span>
                    )}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-num font-semibold text-amber-700">
                    {fmt(d.troubleCount)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-num text-orange-700">
                    {d.supervisoryCount > 0 ? fmt(d.supervisoryCount) : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-num text-red-700">
                    {d.fireCount > 0 ? fmt(d.fireCount) : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-num font-bold text-slate-900">
                    {fmt(d.totalEvents)}
                  </td>
                  <td className="py-2.5 pl-2 pr-5">
                    <StatusBadge status={d.lastStatusClass} size="xs" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            คำแนะนำ: ตรวจสอบสาย Loop 2 ของตู้ N005 (Ground Fault 106,381 ครั้ง) และสาย Loop 1 ของตู้ N003 (5,037 ครั้ง)
          </span>
          <span className="flex items-center gap-1 text-emerald-700 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Acked in History: {fmt(analytics.ackCounts.acked)}
          </span>
        </div>
      </section>
    </div>
  );
};
