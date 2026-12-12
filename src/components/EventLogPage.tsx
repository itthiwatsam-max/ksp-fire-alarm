import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  History,
  UserCheck,
  MapPin,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { AuditRecord, EventRecord, LiveReportData } from '../types';
import { StatusBadge } from './StatusBadge';
import { DateFilterBar, matchesDateFilter, type DateFilterValue } from './DateFilterBar';

interface EventLogPageProps {
  liveReport: LiveReportData;
  events: EventRecord[];
  audit: AuditRecord[];
  totalDbEvents: number;
  initialTab?: 'live' | 'history' | 'audit';
  initialStatusFilter?: string;
  onJumpToFloor: (screen: string) => void;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number | boolean)[][]) {
  const esc = (v: string | number | boolean) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const PAGE_SIZE = 50;

export const EventLogPage: React.FC<EventLogPageProps> = ({
  liveReport,
  events,
  audit,
  totalDbEvents,
  initialTab = 'live',
  initialStatusFilter = 'ALL',
  onJumpToFloor,
}) => {
  const [subTab, setSubTab] = useState<'live' | 'history' | 'audit'>(initialTab);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [nodeFilter, setNodeFilter] = useState('ALL');
  const [buildingFilter, setBuildingFilter] = useState('ALL');
  const [ackFilter, setAckFilter] = useState<'ALL' | 'ACK' | 'UNACK'>('ALL');
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    granularity: 'day',
    year: 'ALL',
    month: 'ALL',
    day: 'ALL',
  });
  const [page, setPage] = useState(1);

  // Sync if user navigated from Overview KPI card
  React.useEffect(() => {
    setSubTab(initialTab);
    setStatusFilter(initialStatusFilter || 'ALL');
    setDateFilter({ granularity: 'day', year: 'ALL', month: 'ALL', day: 'ALL' });
    setPage(1);
  }, [initialTab, initialStatusFilter]);

  const activeSourceDates = useMemo(() => {
    if (subTab === 'live') return liveReport.items.map((i) => i.dateTime);
    if (subTab === 'history') return events.map((e) => e.time);
    return audit.map((a) => a.time);
  }, [subTab, liveReport, events, audit]);

  const availableYears = useMemo(() => {
    const yrs = new Set(
      activeSourceDates.filter(Boolean).map((d) => d.slice(0, 4))
    );
    return Array.from(yrs).sort().reverse();
  }, [activeSourceDates]);

  const availableDays = useMemo(() => {
    const days = new Set(
      activeSourceDates
        .filter((dt) => {
          if (!dt) return false;
          const [y, m] = dt.slice(0, 10).split('-');
          if (dateFilter.year !== 'ALL' && y !== dateFilter.year) return false;
          if (dateFilter.month !== 'ALL' && m !== dateFilter.month) return false;
          return true;
        })
        .map((dt) => dt.slice(8, 10))
    );
    return Array.from(days).sort();
  }, [activeSourceDates, dateFilter.year, dateFilter.month]);

  const liveBuildings = useMemo(
    () => Array.from(new Set(liveReport.items.map((i) => i.building))).sort(),
    [liveReport]
  );

  const historyNodes = useMemo(
    () => Array.from(new Set(events.map((e) => e.node).filter(Boolean))).sort(),
    [events]
  );

  // 1. Filtered Live Active items
  const filteredLive = useMemo(() => {
    const q = search.trim().toLowerCase();
    return liveReport.items.filter((item) => {
      if (!matchesDateFilter(item.dateTime, dateFilter)) return false;
      if (statusFilter !== 'ALL' && item.statusClass !== statusFilter) return false;
      if (buildingFilter !== 'ALL' && item.building !== buildingFilter) return false;
      if (nodeFilter !== 'ALL' && item.nodeAddress !== nodeFilter) return false;
      if (q) {
        const hay = `${item.point} ${item.status} ${item.building} ${item.screen} ${item.nodeAddress} ${item.deviceCategory} ${item.equipmentCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [liveReport, search, statusFilter, buildingFilter, nodeFilter, dateFilter]);

  // 2. Filtered Historical Events
  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (!matchesDateFilter(ev.time, dateFilter)) return false;
      if (statusFilter !== 'ALL' && ev.status !== statusFilter) return false;
      if (nodeFilter !== 'ALL' && ev.node !== nodeFilter) return false;
      if (ackFilter === 'ACK' && !ev.ack) return false;
      if (ackFilter === 'UNACK' && ev.ack) return false;
      if (q) {
        const hay = `${ev.node} ${ev.point} ${ev.alias} ${ev.pointType} ${ev.screen} ${ev.eventInfo} ${ev.eventDesc} ${ev.action}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, search, statusFilter, nodeFilter, ackFilter, dateFilter]);

  // 3. Filtered Operator Audit
  const filteredAudit = useMemo(() => {
    const q = search.trim().toLowerCase();
    return audit.filter((a) => {
      if (!matchesDateFilter(a.time, dateFilter)) return false;
      if (nodeFilter !== 'ALL' && a.node !== nodeFilter) return false;
      if (q) {
        const hay = `${a.time} ${a.node} ${a.point} ${a.alias} ${a.screen} ${a.action} ${a.eventInfo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [audit, search, nodeFilter, dateFilter]);

  // Audit KPI Summary
  const auditStats = useMemo(() => {
    let reset = 0;
    let silence = 0;
    let disable = 0;
    let enable = 0;
    let ack = 0;
    for (const a of audit) {
      const act = a.action.toLowerCase();
      if (act.includes("'reset'") || act.includes('system reset')) reset++;
      else if (act.includes("'silence'") || act.includes('silence')) silence++;
      else if (act.includes('disable')) disable++;
      else if (act.includes('enable')) enable++;
      else if (act.includes('ack')) ack++;
    }
    return { reset, silence, disable, enable, ack };
  }, [audit]);

  const activeListLength =
    subTab === 'live'
      ? filteredLive.length
      : subTab === 'history'
      ? filteredHistory.length
      : filteredAudit.length;
  const totalPages = Math.max(1, Math.ceil(activeListLength / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const handleExport = () => {
    if (subTab === 'live') {
      downloadCsv(
        `ksp-live-active-${liveReport.reportDate}.csv`,
        ['No', 'Node', 'Point', 'Device Category', 'Building', 'Floor/Screen', 'Status', 'Date/Time', 'Equipment Code'],
        filteredLive.map((r) => [
          r.id,
          r.nodeAddress,
          r.cleanPoint,
          r.deviceCategory,
          r.building,
          r.screen,
          r.status,
          r.rawDateTime,
          r.equipmentCode,
        ])
      );
    } else if (subTab === 'history') {
      downloadCsv(
        `ksp-history-events-filtered.csv`,
        ['SeqNo', 'Time', 'Node', 'PointAddress', 'PointAlias', 'PointType', 'StatusClass', 'EventInfo', 'EventDescription', 'Screen', 'ACK', 'Action'],
        filteredHistory.map((e) => [
          e.seqNo,
          e.time,
          e.node,
          e.point,
          e.alias,
          e.pointType,
          e.status,
          e.eventInfo,
          e.eventDesc,
          e.screen,
          e.ack ? 'YES' : 'NO',
          e.action,
        ])
      );
    } else {
      downloadCsv(
        `ksp-operator-audit.csv`,
        ['SeqNo', 'Time', 'Node', 'Point', 'Alias', 'Screen', 'Status', 'Action'],
        filteredAudit.map((a) => [
          a.seqNo,
          a.time,
          a.node,
          a.point,
          a.alias,
          a.screen,
          a.status,
          a.action,
        ])
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub-tab header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 text-xs">
            <button
              onClick={() => {
                setSubTab('live');
                setStatusFilter('ALL');
                setBuildingFilter('ALL');
                setNodeFilter('ALL');
                setDateFilter({ granularity: 'day', year: 'ALL', month: 'ALL', day: 'ALL' });
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-md font-semibold flex items-center gap-1.5 transition ${
                subTab === 'live'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 text-amber-600" />
              Active Report ({liveReport.reportDateLabel})
              <span className="font-mono-num px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                {liveReport.totalActiveAcked}
              </span>
            </button>

            <button
              onClick={() => {
                setSubTab('history');
                setStatusFilter('ALL');
                setNodeFilter('ALL');
                setDateFilter({ granularity: 'day', year: 'ALL', month: 'ALL', day: 'ALL' });
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-md font-semibold flex items-center gap-1.5 transition ${
                subTab === 'history'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5 text-blue-600" />
              Event History Log
              <span className="font-mono-num px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 text-[10px] font-bold">
                {events.length.toLocaleString()}
              </span>
            </button>

            <button
              onClick={() => {
                setSubTab('audit');
                setNodeFilter('ALL');
                setDateFilter({ granularity: 'day', year: 'ALL', month: 'ALL', day: 'ALL' });
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-md font-semibold flex items-center gap-1.5 transition ${
                subTab === 'audit'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              Operator Audit
              <span className="font-mono-num px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                {audit.length.toLocaleString()}
              </span>
            </button>
          </div>

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV ({activeListLength.toLocaleString()} แถว)
          </button>
        </div>

        {/* Audit KPI Strip */}
        {subTab === 'audit' && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
            {[
              { label: 'Command Reset', val: auditStats.reset, color: 'text-blue-700 bg-blue-50 border-blue-200' },
              { label: 'Command Silence', val: auditStats.silence, color: 'text-amber-800 bg-amber-50 border-amber-200' },
              { label: 'Enable Point', val: auditStats.enable, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
              { label: 'Disable Point', val: auditStats.disable, color: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
              { label: 'Acknowledge', val: auditStats.ack, color: 'text-slate-800 bg-slate-100 border-slate-200' },
            ].map((s) => (
              <div key={s.label} className={`px-3 py-2 rounded-lg border ${s.color}`}>
                <div className="text-[11px] font-medium opacity-80">{s.label}</div>
                <div className="text-lg font-bold font-mono-num">{s.val.toLocaleString()}</div>
              </div>
            ))}
          </div>
        )}

        {/* Day / Month / Year Filter Bar */}
        <div className="pt-1 border-t border-slate-100">
          <DateFilterBar
            value={dateFilter}
            availableYears={availableYears}
            availableDays={availableDays}
            showGranularity={false}
            compact
            onChange={(next) => {
              setDateFilter(next);
              setPage(1);
            }}
          />
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="ค้นหาชื่อจุด, รหัสอุปกรณ์ (เช่น 401-FA, 500-FA), Ground Fault, ชื่ออาคาร..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="w-3.5 h-3.5" />
          </div>

          {subTab !== 'audit' && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
            >
              <option value="ALL">ทุกสถานะ (All Status)</option>
              <option value="Fire">Fire Alarm</option>
              <option value="Supervisory">Supervisory</option>
              <option value="Trouble">Trouble</option>
              <option value="Disabled">Disabled</option>
              {subTab === 'history' && (
                <>
                  <option value="Normal">Normal</option>
                  <option value="Advise">Advise</option>
                  <option value="Background">Background</option>
                  <option value="Other">Other</option>
                </>
              )}
            </select>
          )}

          <select
            value={nodeFilter}
            onChange={(e) => {
              setNodeFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
          >
            <option value="ALL">ทุกตู้ (All Nodes)</option>
            {historyNodes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>

          {subTab === 'live' && (
            <select
              value={buildingFilter}
              onChange={(e) => {
                setBuildingFilter(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
            >
              <option value="ALL">ทุกอาคาร ({liveBuildings.length})</option>
              {liveBuildings.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          )}

          {subTab === 'history' && (
            <select
              value={ackFilter}
              onChange={(e) => {
                setAckFilter(e.target.value as 'ALL' | 'ACK' | 'UNACK');
                setPage(1);
              }}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
            >
              <option value="ALL">ACK: ทั้งหมด</option>
              <option value="ACK">ACKed แล้ว</option>
              <option value="UNACK">ยังไม่ ACK</option>
            </select>
          )}
        </div>

        {subTab === 'history' && (
          <div className="text-[11px] text-slate-500">
            กำลังค้นหาจากชุดข้อมูลสำคัญครบทุกประเภท (Fire, Supervisory, Disabled, Advise, Other, Audit) + เหตุการณ์ล่าสุด{' '}
            <span className="font-mono-num font-semibold text-slate-700">
              {events.length.toLocaleString()}
            </span>{' '}
            รายการ (จากฐานข้อมูล `History.mdb` รวมทั้งหมด{' '}
            <span className="font-mono-num font-semibold text-slate-700">
              {totalDbEvents.toLocaleString()}
            </span>{' '}
            รายการ)
          </div>
        )}
      </div>

      {/* DATA TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {subTab === 'live' && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-left">
                <tr>
                  <th className="py-2.5 pl-4 pr-2 font-semibold">#</th>
                  <th className="py-2.5 px-2 font-semibold">Date / Time</th>
                  <th className="py-2.5 px-2 font-semibold">Node</th>
                  <th className="py-2.5 px-2 font-semibold">Point / Device Name</th>
                  <th className="py-2.5 px-2 font-semibold">ประเภทอุปกรณ์</th>
                  <th className="py-2.5 px-2 font-semibold">อาคาร / โซน</th>
                  <th className="py-2.5 px-2 font-semibold">สถานะ (Status)</th>
                  <th className="py-2.5 pl-2 pr-4 text-right font-semibold">แปลน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLive.slice(startIdx, startIdx + PAGE_SIZE).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pl-4 pr-2 font-mono-num text-slate-400">{item.id}</td>
                    <td className="py-2.5 px-2 font-mono-num text-slate-700 whitespace-nowrap">
                      {item.rawDateTime}
                    </td>
                    <td className="py-2.5 px-2 font-mono-num font-bold text-slate-800">
                      {item.nodeAddress}
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="font-semibold text-slate-900">{item.cleanPoint}</div>
                      {item.description && item.description !== 'None' && (
                        <div className="text-[11px] text-slate-500">{item.description}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-slate-600">{item.deviceCategory}</td>
                    <td className="py-2.5 px-2">
                      <div className="font-medium text-slate-800">{item.building}</div>
                      <div className="text-[11px] text-slate-400 font-mono-num">
                        {item.screen.replace(/^KSP\\/, '')}
                      </div>
                    </td>
                    <td className="py-2.5 px-2">
                      <StatusBadge status={item.status} size="xs" />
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
                ))}
              </tbody>
            </table>
          )}

          {subTab === 'history' && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-left">
                <tr>
                  <th className="py-2.5 pl-4 pr-2 font-semibold">เวลา (Local)</th>
                  <th className="py-2.5 px-2 font-semibold">Node / Point</th>
                  <th className="py-2.5 px-2 font-semibold">จุดอุปกรณ์ (Alias)</th>
                  <th className="py-2.5 px-2 font-semibold">สถานะ</th>
                  <th className="py-2.5 px-2 font-semibold">รายละเอียดเหตุการณ์</th>
                  <th className="py-2.5 px-2 font-semibold">อาคาร / Screen</th>
                  <th className="py-2.5 pl-2 pr-4 text-center font-semibold">ACK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.slice(startIdx, startIdx + PAGE_SIZE).map((ev) => (
                  <tr key={ev.seqNo} className="hover:bg-slate-50">
                    <td className="py-2 pl-4 pr-2 font-mono-num text-slate-700 whitespace-nowrap">
                      {ev.time ? ev.time.replace('T', ' ') : '—'}
                    </td>
                    <td className="py-2 px-2 font-mono-num whitespace-nowrap">
                      <span className="font-bold text-slate-900">{ev.node}</span>
                      <span className="text-slate-400"> / </span>
                      <span className="text-slate-600">{ev.point}</span>
                    </td>
                    <td className="py-2 px-2">
                      <div className="font-semibold text-slate-900 max-w-[190px] truncate" title={ev.alias || ev.point}>
                        {ev.alias || ev.point}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[190px]">{ev.pointType}</div>
                    </td>
                    <td className="py-2 px-2">
                      <StatusBadge status={ev.status} size="xs" />
                    </td>
                    <td className="py-2 px-2 max-w-[180px]">
                      <div className="font-medium text-slate-800 truncate" title={ev.eventInfo}>{ev.eventInfo}</div>
                      {(ev.eventDesc || ev.action) && (
                        <div className="text-[11px] text-slate-500 truncate" title={ev.eventDesc || ev.action}>
                          {ev.eventDesc || ev.action}
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-2">
                      {ev.screen ? (
                        <button
                          onClick={() => onJumpToFloor(ev.screen)}
                          className="text-blue-700 hover:underline text-left font-medium truncate max-w-[155px] block"
                          title={ev.screen}
                        >
                          {ev.screen.replace(/^KSP\\/, '')}
                        </button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-2 pl-2 pr-4 text-center">
                      {ev.ack ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 inline" />
                      ) : (
                        <XCircle className="w-4 h-4 text-slate-300 inline" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {subTab === 'audit' && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-left">
                <tr>
                  <th className="py-2.5 pl-4 pr-2 font-semibold">เวลา (Local)</th>
                  <th className="py-2.5 px-2 font-semibold">คำสั่งการของ Operator (Action Description)</th>
                  <th className="py-2.5 px-2 font-semibold">Node / Point</th>
                  <th className="py-2.5 px-2 font-semibold">อุปกรณ์ที่เกี่ยวข้อง</th>
                  <th className="py-2.5 pl-2 pr-4 font-semibold">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAudit.slice(startIdx, startIdx + PAGE_SIZE).map((a) => (
                  <tr key={`${a.seqNo}-${a.time}`} className="hover:bg-slate-50">
                    <td className="py-2.5 pl-4 pr-2 font-mono-num text-slate-700 whitespace-nowrap">
                      {a.time ? a.time.replace('T', ' ') : '—'}
                    </td>
                    <td className="py-2.5 px-2 font-semibold text-slate-900">{a.action}</td>
                    <td className="py-2.5 px-2 font-mono-num text-slate-700">
                      {a.node} / {a.point}
                    </td>
                    <td className="py-2.5 px-2 text-slate-600">{a.alias || 'System'}</td>
                    <td className="py-2.5 pl-2 pr-4">
                      <StatusBadge status={a.status} size="xs" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div>
            แสดง{' '}
            <span className="font-mono-num font-semibold">
              {activeListLength === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + PAGE_SIZE, activeListLength)}
            </span>{' '}
            จาก <span className="font-mono-num font-semibold">{activeListLength.toLocaleString()}</span> รายการ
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
      </div>
    </div>
  );
};
