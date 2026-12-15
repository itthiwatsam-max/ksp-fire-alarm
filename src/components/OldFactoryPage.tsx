import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Flame,
  Hand,
  Bell,
  BatteryCharging,
  Zap,
  Building2,
  ArrowLeftRight,
  Search,
  Download,
  Filter,
  ShieldCheck,
  Calendar,
  Wrench,
  FileSpreadsheet,
  AlertTriangle,
  Ban,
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  OLD_FACTORY_META,
  OLD_FACTORY_PANELS,
  OLD_FACTORY_TEST_POINTS,
  OLD_FACTORY_DRAWINGS,
  getOldFactoryTotals,
} from '../data/oldFactoryData';
import { CadPdfViewer } from './CadPdfViewer';

function exportOldFactoryCsv(rows: typeof OLD_FACTORY_TEST_POINTS) {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const headers = [
    'Panel / Building',
    'Item No.',
    'Zone Group',
    'Sub-Building / Level',
    'Location',
    'Detector Type',
    'Zone Code',
    'Zone Alarm',
    'Alarm Signal',
    'Cleaning',
    'Remark',
  ];
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.panelName,
        r.itemNo,
        r.zoneGroup,
        r.building,
        r.location,
        r.detectorType,
        r.zoneCode,
        r.zoneAlarm,
        r.alarmSignal,
        r.cleaning,
        r.remark,
      ]
        .map(esc)
        .join(',')
    ),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ksp-old-factory-plant2-report-${OLD_FACTORY_META.inspectionDateIso}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const PIE_COLORS = ['#ef4444', '#f59e0b', '#2563eb', '#10b981'];

export const OldFactoryPage: React.FC = () => {
  const [panelFilter, setPanelFilter] = useState<'ALL' | 'milling2' | 'factory2'>('ALL');
  const [activeDrawingId, setActiveDrawingId] = useState<'FA-02' | 'FA-03' | 'FA-04'>('FA-02');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const activeDrawing = useMemo(
    () => OLD_FACTORY_DRAWINGS.find((d) => d.id === activeDrawingId) || OLD_FACTORY_DRAWINGS[0],
    [activeDrawingId]
  );

  const totals = useMemo(() => getOldFactoryTotals(), []);

  // Comparison bar chart data: อาคารโรงหีบ 2 vs อาคารหม้อต้ม Factory 2
  const panelCompareChart = useMemo(() => {
    const m2 = OLD_FACTORY_PANELS[0].summary;
    const f2 = OLD_FACTORY_PANELS[1].summary;
    const getCount = (arr: typeof m2, cat: string) =>
      arr.filter((r) => r.category === cat).reduce((s, r) => s + r.total, 0);

    return [
      {
        type: 'Smoke Detector',
        'อาคารโรงหีบ 2': getCount(m2, 'Smoke Detector'),
        'อาคารหม้อต้ม Factory 2': getCount(f2, 'Smoke Detector'),
      },
      {
        type: 'Manual Station',
        'อาคารโรงหีบ 2': getCount(m2, 'Manual Station'),
        'อาคารหม้อต้ม Factory 2': getCount(f2, 'Manual Station'),
      },
      {
        type: 'Alarm Bell / Strobe',
        'อาคารโรงหีบ 2': getCount(m2, 'Alarm Bell / Strobe'),
        'อาคารหม้อต้ม Factory 2': getCount(f2, 'Alarm Bell / Strobe'),
      },
      {
        type: 'FCP & Battery',
        'อาคารโรงหีบ 2': getCount(m2, 'FCP') + getCount(m2, 'Battery'),
        'อาคารหม้อต้ม Factory 2': getCount(f2, 'FCP') + getCount(f2, 'Battery'),
      },
    ];
  }, []);

  // Donut proportion by Device Type
  const devicePieData = useMemo(
    () => [
      { name: 'Smoke Detector', value: totals.smoke, pct: Number(((totals.smoke / totals.total) * 100).toFixed(1)) },
      { name: 'Manual Station', value: totals.manual, pct: Number(((totals.manual / totals.total) * 100).toFixed(1)) },
      { name: 'Alarm Bell / Strobe', value: totals.bellStrobe, pct: Number(((totals.bellStrobe / totals.total) * 100).toFixed(1)) },
      { name: 'FCP & Battery', value: totals.fcpBattery, pct: Number(((totals.fcpBattery / totals.total) * 100).toFixed(1)) },
    ],
    [totals]
  );

  // Zone breakdown counts for proportional bar
  const zoneCounts = useMemo(() => {
    const map = new Map<string, { label: string; panelName: string; count: number; smoke: number; manual: number; alarm: number }>();
    for (const p of OLD_FACTORY_TEST_POINTS) {
      if (panelFilter !== 'ALL' && p.panelId !== panelFilter) continue;
      const key = `${p.panelName} — ${p.zoneGroup}`;
      if (!map.has(key)) {
        map.set(key, { label: key, panelName: p.panelName, count: 0, smoke: 0, manual: 0, alarm: 0 });
      }
      const row = map.get(key)!;
      row.count++;
      if (p.detectorType === 'Smoke Detector') row.smoke++;
      else if (p.detectorType === 'Manual Station') row.manual++;
      else row.alarm++;
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [panelFilter]);

  const availableZones = useMemo(() => {
    return Array.from(
      new Set(
        OLD_FACTORY_TEST_POINTS.filter((p) => panelFilter === 'ALL' || p.panelId === panelFilter).map(
          (p) => p.zoneGroup
        )
      )
    );
  }, [panelFilter]);

  const filteredPoints = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OLD_FACTORY_TEST_POINTS.filter((p) => {
      if (panelFilter !== 'ALL' && p.panelId !== panelFilter) return false;
      if (typeFilter !== 'ALL' && p.detectorType !== typeFilter) return false;
      if (zoneFilter !== 'ALL' && p.zoneGroup !== zoneFilter) return false;
      if (q) {
        const hay = `${p.panelName} ${p.itemNo} ${p.zoneGroup} ${p.building} ${p.location} ${p.detectorType} ${p.zoneCode} ${p.remark}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [panelFilter, typeFilter, zoneFilter, search]);

  return (
    <div className="space-y-6">
      {/* Project Header Banner */}
      <section className="bg-white border-2 border-indigo-400 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">{OLD_FACTORY_META.projectName}</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <ShieldCheck className="w-3 h-3" />
                ผ่านการทดสอบ 100% (Pass)
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {OLD_FACTORY_META.companyName} • {OLD_FACTORY_META.systemType}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                วันที่ทดสอบล่าสุด: <strong className="text-slate-800">{OLD_FACTORY_META.inspectionDateTh}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                ผู้ทดสอบ: <strong className="text-slate-700">{OLD_FACTORY_META.contractor}</strong>
              </span>
              <span>มาตรฐาน: {OLD_FACTORY_META.standard}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Top 4 Executive KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border-2 border-slate-400 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600">อุปกรณ์ทั้งหมด (โรงงาน 2)</span>
            <Cpu className="w-4 h-4 text-slate-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono-num text-slate-900">{totals.total}</span>
            <span className="text-[11px] text-slate-500 font-medium">หน่วย</span>
          </div>
          <div className="mt-2 text-[10px] text-slate-500">
            ภาคสนาม {totals.fieldTotal} ตัว • ตู้ FCP & แบตเตอรี่ {totals.fcpBattery} ชุด
          </div>
        </div>

        <div className="bg-white border-2 border-emerald-500 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-800">ผ่านการทดสอบ (Pass / ปกติ)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-mono-num text-emerald-700">{totals.pass}</span>
              <span className="text-[11px] text-emerald-700/80 font-medium">หน่วย</span>
            </div>
            <span className="text-base font-bold font-mono-num text-emerald-800 bg-emerald-100 border border-emerald-400 px-2 py-0.5 rounded-lg">
              {totals.passPct}%
            </span>
          </div>
          <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${totals.passPct}%` }} />
          </div>
        </div>

        <div className="bg-white border-2 border-emerald-400 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">ชำรุด / ไม่ผ่าน (Fail)</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-mono-num text-slate-900">{totals.fail}</span>
              <span className="text-[11px] text-slate-500 font-medium">หน่วย</span>
            </div>
            <span className="text-base font-bold font-mono-num text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-lg">
              {totals.failPct}%
            </span>
          </div>
          <div className="mt-2 text-[10px] text-emerald-700 font-semibold">
            ทุกจุดทำความสะอาดและทดสอบสัญญาณเรียบร้อย
          </div>
        </div>

        <div className="bg-white border-2 border-indigo-400 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-indigo-900">ตู้ควบคุม & แบตเตอรี่สำรอง</span>
            <BatteryCharging className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-num text-indigo-900">2 ตู้</span>
            <span className="text-[11px] font-semibold text-indigo-700">Notifier SFP-5UD</span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-[10px] font-mono-num text-slate-600">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
              AC: 235.4–235.8 V
            </span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
              DC: 27.42–27.47 V
            </span>
          </div>
        </div>
      </section>

      {/* Live Status Strip: อุปกรณ์ / Fire / Trouble / Disabled (matching KSP & KPPP standard) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border-2 border-slate-400 rounded-xl p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-600">อุปกรณ์ทั้งหมด</div>
            <div className="text-2xl font-bold font-mono-num text-slate-900 mt-0.5">{totals.total}</div>
            <div className="text-[10px] text-slate-500">
              Smoke {totals.smoke} • Manual {totals.manual} • Bell/Strobe {totals.bellStrobe}
            </div>
          </div>
          <Cpu className="w-5 h-5 text-slate-500 shrink-0" />
        </div>

        <div className="bg-white border-2 border-slate-300 rounded-xl p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-red-700">Fire Alarm</div>
            <div className="text-2xl font-bold font-mono-num text-slate-900 mt-0.5">0</div>
            <div className="text-[10px] text-emerald-700 font-medium">ปกติ (ไม่มีเหตุ)</div>
          </div>
          <Flame className="w-5 h-5 text-red-500 shrink-0" />
        </div>

        <div className="bg-white border-2 border-amber-400 rounded-xl p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-amber-900">Trouble</div>
            <div className="text-2xl font-bold font-mono-num text-amber-900 mt-0.5">{totals.fail}</div>
            <div className="text-[10px] text-emerald-700 font-medium">ปกติ (ไม่พบจุดขัดข้อง)</div>
          </div>
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
        </div>

        <div className="bg-white border-2 border-blue-400 rounded-xl p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-blue-900">Disabled</div>
            <div className="text-2xl font-bold font-mono-num text-blue-900 mt-0.5">0</div>
            <div className="text-[10px] text-emerald-700 font-medium">เปิดใช้งานครบทุกโซน</div>
          </div>
          <Ban className="w-5 h-5 text-blue-500 shrink-0" />
        </div>
      </section>

      {/* 2 Control Panels Health & Function Test Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {OLD_FACTORY_PANELS.map((panel) => {
          const panelTotal = panel.summary.reduce((s, r) => s + r.total, 0);
          const panelPass = panel.summary.reduce((s, r) => s + r.pass, 0);
          const isSelected = panelFilter === panel.id;

          return (
            <div
              key={panel.id}
              onClick={() => {
                setPanelFilter(isSelected ? 'ALL' : panel.id);
                setZoneFilter('ALL');
                if (!isSelected) {
                  setActiveDrawingId(panel.id === 'milling2' ? 'FA-02' : 'FA-03');
                }
              }}
              className={`cursor-pointer bg-white rounded-xl p-4 border-2 transition shadow-sm hover:shadow-md ${
                isSelected
                  ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                  : 'border-slate-300 hover:border-indigo-400'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      ตู้ควบคุม: {panel.nameTh}
                    </h3>
                    <span className="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      {panelPass}/{panelTotal} Pass (100%)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{panel.model}</p>
                </div>
                <span className="text-[11px] font-semibold text-indigo-700 shrink-0">
                  {isSelected ? 'กำลังกรองตู้นี้ ✓' : 'คลิกกรองตู้นี้ →'}
                </span>
              </div>

              {/* Power & Battery Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-3 text-[11px] font-mono-num">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 font-semibold">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  Power Input: {panel.acInputVac} VAC
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold">
                  <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" />
                  Battery: {panel.batteryVdc} VDC
                </span>
              </div>

              {/* Function Test 5/5 */}
              <div className="mb-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-slate-600 uppercase mb-1.5">
                  Panel Function Test
                </div>
                <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                  {(
                    [
                      ['Fire Alarm', panel.functionTest.fireAlarm],
                      ['Acknowledge', panel.functionTest.acknowledge],
                      ['Reset', panel.functionTest.reset],
                      ['Indicator', panel.functionTest.indicator],
                      ['Test', panel.functionTest.test],
                    ] as const
                  ).map(([lbl, val]) => (
                    <div
                      key={lbl}
                      className="py-1 px-1 rounded bg-white border border-emerald-300 text-emerald-800"
                    >
                      <div className="text-[9px] text-slate-500 truncate">{lbl}</div>
                      <div className="font-bold">{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary Table per Panel */}
              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-left">
                      <th className="py-1.5 font-semibold">รายการอุปกรณ์</th>
                      <th className="py-1.5 text-right font-semibold">รวม</th>
                      <th className="py-1.5 text-right font-semibold text-emerald-700">ผ่าน</th>
                      <th className="py-1.5 text-right font-semibold text-red-700">ชำรุด</th>
                      <th className="py-1.5 pl-3 font-semibold">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {panel.summary.map((row) => (
                      <tr key={row.description}>
                        <td className="py-1.5 font-semibold text-slate-800">{row.description}</td>
                        <td className="py-1.5 text-right font-mono-num font-bold text-slate-900">
                          {row.total}
                        </td>
                        <td className="py-1.5 text-right font-mono-num font-bold text-emerald-700">
                          {row.pass}
                        </td>
                        <td className="py-1.5 text-right font-mono-num text-slate-400">{row.fail}</td>
                        <td className="py-1.5 pl-3 text-emerald-700 font-medium">{row.remark}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cross-Building Link Note */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-indigo-800 font-medium">
                <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{panel.crossSignalTarget}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Interactive Engineering CAD Layout Plans (FA-02 / FA-03 / FA-04) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
              แบบแปลน Layout Plan & ผังสายเชื่อมตู้ควบคุม (CAD Vector Drawings)
            </h3>
            <p className="text-[11px] text-slate-500">
              สลับดูแบบวิศวกรรมครบทั้ง 3 แผ่น — ซูมได้คมชัดระดับ Vector และเปิดดูเต็มจอหรือดาวน์โหลด PDF ต้นฉบับได้
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OLD_FACTORY_DRAWINGS.map((drw) => {
              const active = activeDrawingId === drw.id;
              return (
                <button
                  key={drw.id}
                  onClick={() => setActiveDrawingId(drw.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <span className="font-mono-num mr-1.5">{drw.drawingNo}</span>
                  <span className="font-semibold">
                    {drw.id === 'FA-02'
                      ? 'โรงหีบ 2 / Boiler 2 / TG'
                      : drw.id === 'FA-03'
                      ? 'หม้อต้ม Factory 2'
                      : 'สายเชื่อม FCP1–FCP2'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <CadPdfViewer drawing={activeDrawing} />
      </section>

      {/* Visual Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Donut: Proportion by Device Type */}
        <div className="lg:col-span-5 bg-white border-2 border-slate-300 rounded-xl p-5 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              สัดส่วนประเภทอุปกรณ์ (KSP โรงงาน2 — 71 หน่วย)
            </h3>
            <p className="text-[11px] text-slate-500">
              Smoke 31 ตัว • Manual Station 18 ตัว • Bell/Strobe 18 ตัว • FCP & Battery 4 ชุด
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
            <div className="sm:col-span-6 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={devicePieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={46}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {devicePieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} stroke="#fff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [`${value} หน่วย`, name]}
                    contentStyle={{ backgroundColor: '#fff', borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="sm:col-span-6 space-y-2">
              {devicePieData.map((d, idx) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="font-semibold text-slate-800 truncate">{d.name}</span>
                  </span>
                  <span className="font-mono-num font-bold text-slate-900 shrink-0">
                    {d.value} <span className="text-slate-500 font-normal">({d.pct}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Grouped Bar: อาคารโรงหีบ 2 vs อาคารหม้อต้ม Factory 2 */}
        <div className="lg:col-span-7 bg-white border-2 border-slate-300 rounded-xl p-5 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              เปรียบเทียบจำนวนอุปกรณ์: อาคารโรงหีบ 2 vs อาคารหม้อต้ม Factory 2
            </h3>
            <p className="text-[11px] text-slate-500">
              แสดงจำนวนอุปกรณ์ที่ผ่านการทดสอบแยกตามตู้ควบคุมทั้ง 2 พื้นที่
            </p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={panelCompareChart} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="อาคารโรงหีบ 2" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="อาคารหม้อต้ม Factory 2" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Zone Distribution Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-3">
          สรุปจำนวนจุดทดสอบแยกตามโซน (Zone 1 – Zone 5)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {zoneCounts.map((z) => (
            <div key={z.label} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-bold text-slate-800 truncate" title={z.label}>
                {z.label}
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-[10px] font-mono-num text-slate-600">
                <span className="inline-flex items-center gap-0.5 text-rose-700 font-semibold">
                  <Flame className="w-3 h-3" /> {z.smoke}
                </span>
                <span className="inline-flex items-center gap-0.5 text-amber-700 font-semibold">
                  <Hand className="w-3 h-3" /> {z.manual}
                </span>
                <span className="inline-flex items-center gap-0.5 text-blue-700 font-semibold">
                  <Bell className="w-3 h-3" /> {z.alarm}
                </span>
                <span className="ml-auto font-bold text-emerald-700">รวม {z.count} จุด</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full Point-by-Point Inspection Report Table (PDF Pages 5–8) */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                ตารางผลการทดสอบและบำรุงรักษารายจุด ({filteredPoints.length} รายการ)
              </h3>
              <p className="text-xs text-slate-500">
                อ้างอิง Fire Alarm Test Report หน้า 5–8 วันที่ {OLD_FACTORY_META.inspectionDateTh}
              </p>
            </div>
            <button
              onClick={() => exportOldFactoryCsv(filteredPoints)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV ({filteredPoints.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาจุดทดสอบ เช่น Milling 2, Boiler 2, MCC Room, Packing, ZD#3-1..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <Filter className="w-3.5 h-3.5 text-slate-400" />

            <select
              value={panelFilter}
              onChange={(e) => {
                setPanelFilter(e.target.value as typeof panelFilter);
                setZoneFilter('ALL');
              }}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-semibold text-slate-700"
            >
              <option value="ALL">ทุกตู้ควบคุม (2 ตู้)</option>
              <option value="milling2">อาคารโรงหีบ 2</option>
              <option value="factory2">อาคารหม้อต้ม Factory 2</option>
            </select>

            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-semibold text-slate-700"
            >
              <option value="ALL">ทุกโซน (All Zones)</option>
              {availableZones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-semibold text-slate-700"
            >
              <option value="ALL">ทุกประเภทอุปกรณ์</option>
              <option value="Smoke Detector">Smoke Detector</option>
              <option value="Manual Station">Manual Station</option>
              <option value="Alarm Bell 6&quot;">Alarm Bell 6&quot;</option>
              <option value="Horn w/Strobe">Horn w/Strobe</option>
              <option value="Alarm Relay + Siren">Alarm Relay + Siren</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-left">
              <tr>
                <th className="py-2.5 pl-4 pr-2 font-semibold">Item</th>
                <th className="py-2.5 px-2 font-semibold">ตู้ควบคุม / โซน</th>
                <th className="py-2.5 px-2 font-semibold">อาคาร / ชั้น</th>
                <th className="py-2.5 px-2 font-semibold">ตำแหน่ง (Location)</th>
                <th className="py-2.5 px-2 font-semibold">ประเภทอุปกรณ์</th>
                <th className="py-2.5 px-2 font-semibold">Zone Code</th>
                <th className="py-2.5 px-2 text-center font-semibold">Zone Alarm</th>
                <th className="py-2.5 px-2 text-center font-semibold">Alarm Signal</th>
                <th className="py-2.5 px-2 text-center font-semibold">Cleaning</th>
                <th className="py-2.5 pl-2 pr-4 font-semibold">หมายเหตุ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPoints.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-2 pl-4 pr-2 font-mono-num text-slate-500 font-semibold">
                    {p.itemNo}
                  </td>
                  <td className="py-2 px-2">
                    <div className="font-semibold text-slate-900">{p.panelName}</div>
                    <div className="text-[10px] text-indigo-700 font-medium">{p.zoneGroup}</div>
                  </td>
                  <td className="py-2 px-2 text-slate-700 font-medium">{p.building}</td>
                  <td className="py-2 px-2 text-slate-700">{p.location}</td>
                  <td className="py-2 px-2 font-semibold text-slate-800 whitespace-nowrap">
                    {p.detectorType}
                  </td>
                  <td className="py-2 px-2 font-mono-num font-bold text-slate-700">
                    {p.zoneCode}
                  </td>
                  <td className="py-2 px-2 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.zoneAlarm === 'Pass'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {p.zoneAlarm}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-center">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {p.alarmSignal}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-center">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {p.cleaning}
                    </span>
                  </td>
                  <td className="py-2 pl-2 pr-4 text-[11px] text-slate-500 max-w-[200px]">
                    {p.remark || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
