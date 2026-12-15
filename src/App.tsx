import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  LayoutDashboard,
  Map as MapIcon,
  ClipboardList,
  Upload,
  AlertTriangle,
  BellOff,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Volume2,
  VolumeX,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Ban,
  Cpu,
  Factory,
  Zap,
  Building2,
} from 'lucide-react';
import type {
  AnalyticsData,
  AuditRecord,
  DeviceRecord,
  EventRecord,
  LiveReportData,
  SimAlert,
} from './types';
import { OverviewPage } from './components/OverviewPage';
import { DeviceHealthPage } from './components/DeviceHealthPage';
import { OldFactoryPage } from './components/OldFactoryPage';
import { FloorplanPage } from './components/FloorplanPage';
import { EventLogPage } from './components/EventLogPage';
import { ImportModal } from './components/ImportModal';
import { FLOOR_SCREENS, getFloorConfig } from './data/floorplanMap';
import { buildUnifiedDeviceHealth } from './utils/deviceCatalog';
import { getOldFactoryTotals, OLD_FACTORY_META } from './data/oldFactoryData';
import {
  getPlantFromBuilding,
  matchesPlantFilter,
  type PlantFilter,
} from './data/plantConfig';

type MainTab = 'overview' | 'devices' | 'oldfactory' | 'floorplan' | 'events';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('overview');
  const [plantFilter, setPlantFilter] = useState<PlantFilter>('ALL');
  const [eventsSubTab, setEventsSubTab] = useState<'live' | 'history' | 'audit'>('live');
  const [eventsStatusFilter, setEventsStatusFilter] = useState<string>('ALL');
  const [selectedScreen, setSelectedScreen] = useState<string>('KSP\\ADMIN BUILDING\\1 ST FLOOR');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [devices, setDevices] = useState<DeviceRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [audit, setAudit] = useState<AuditRecord[]>([]);
  const [liveReport, setLiveReport] = useState<LiveReportData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Live Monitoring Simulation state
  const [simAlerts, setSimAlerts] = useState<SimAlert[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [importOpen, setImportOpen] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch('/data/analytics.json').then((r) => r.json()),
      fetch('/data/devices.json').then((r) => r.json()),
      fetch('/data/events.json').then((r) => r.json()),
      fetch('/data/audit.json').then((r) => r.json()),
      fetch('/data/live-report.json').then((r) => r.json()),
    ])
      .then(([an, dev, ev, aud, live]) => {
        if (!mounted) return;
        setAnalytics(an);
        setDevices(dev);
        setEvents(ev);
        setAudit(aud);
        setLiveReport(live);
      })
      .catch((err) => {
        if (!mounted) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load datasets');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const playSound = (file: string) => {
    if (!soundEnabled) return;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      const audio = new Audio(`/sounds/${encodeURIComponent(file)}`);
      audio.volume = 0.5;
      audioRef.current = audio;
      void audio.play().catch(() => {});
    } catch {
      // ignore audio error
    }
  };

  const appendAudit = (actionText: string, status: AuditRecord['status'] = 'Other', screen = '') => {
    const nowIso = new Date().toISOString().slice(0, 19);
    const entry: AuditRecord = {
      seqNo: Date.now(),
      time: nowIso,
      node: 'WS-SIM',
      point: 'OPERATOR',
      alias: 'Web Control Room',
      screen,
      status,
      eventInfo: actionText,
      action: actionText,
      ack: true,
    };
    setAudit((prev) => [entry, ...prev]);
  };

  const handleTriggerSimAlert = (
    statusClass: 'Fire' | 'Supervisory' | 'Trouble',
    screen: string,
    pointName?: string
  ) => {
    const cfg = getFloorConfig(screen);
    const building = cfg?.building || screen.split('\\')[1] || 'KSP';
    const eq = cfg?.equipmentCodes[0] || 'FACP';
    const generatedPoint =
      pointName ||
      (statusClass === 'Fire'
        ? `S-DETECTOR/SIM-01 ${eq}`
        : statusClass === 'Supervisory'
        ? `SUPERVISORY SW./SIM ${eq}`
        : `PSU/TROUBLE SIM ${eq}`);

    const alert: SimAlert = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: new Date().toLocaleTimeString('th-TH', { hour12: false }),
      statusClass,
      point: generatedPoint,
      nodeAddress:
        eq.startsWith('401') || eq.startsWith('300') || eq.startsWith('200')
          ? 'N005'
          : eq.startsWith('500') || eq.startsWith('601')
          ? 'N003'
          : 'N001',
      screen,
      building,
      description:
        statusClass === 'Fire'
          ? 'Simulated Smoke Detector Activation (Test Drill)'
          : statusClass === 'Supervisory'
          ? 'Simulated Valve / Supervisory Tamper'
          : 'Simulated Loop / Power Trouble',
      acknowledged: false,
      silenced: false,
    };

    setSimAlerts((prev) => [alert, ...prev]);
    if (statusClass === 'Fire') playSound('PreAlarm.wav');
    else if (statusClass === 'Supervisory') playSound('Supervisory.wav');
    else playSound('Disabled.wav');

    appendAudit(
      `[SIM] Triggered ${statusClass}: ${generatedPoint} @ ${building}`,
      statusClass,
      screen
    );
  };

  const handleAckAll = () => {
    setSimAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })));
    appendAudit("Command 'Acknowledge' sent by Web Operator", 'Normal');
  };

  const handleSilence = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setSimAlerts((prev) => prev.map((a) => ({ ...a, silenced: true })));
    appendAudit("Command 'Silence Audibles' sent by Web Operator", 'Other');
  };

  const handleResetSim = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setSimAlerts([]);
    playSound('Normal.wav');
    appendAudit("Command 'System Reset' sent by Web Operator", 'Normal');
  };

  const handleNavigateFloor = (screen: string) => {
    if (screen && screen.startsWith('KSP โรงงาน2')) {
      setActiveTab('oldfactory');
      setMobileMenuOpen(false);
      return;
    }
    if (screen && screen !== 'KSP\\SYSTEM PANEL') {
      setSelectedScreen(screen);
      // If user clicked a building outside the current plant filter, switch filter to ALL so it's visible
      if (plantFilter !== 'ALL') {
        const bld = screen.split('\\')[1] || '';
        if (bld && getPlantFromBuilding(bld) !== plantFilter) {
          setPlantFilter('ALL');
        }
      }
    }
    setActiveTab('floorplan');
    setMobileMenuOpen(false);
  };

  // Compute plant-scoped datasets (ALL / KSP / KPPP)
  const scopedDevices = useMemo(() => {
    if (plantFilter === 'ALL') return devices;
    return devices.filter((d) =>
      matchesPlantFilter(plantFilter, d.screen, undefined, d.nodeAddress)
    );
  }, [devices, plantFilter]);

  const scopedLiveReport = useMemo<LiveReportData | null>(() => {
    if (!liveReport) return null;
    if (plantFilter === 'ALL') return liveReport;
    const items = liveReport.items.filter((i) =>
      matchesPlantFilter(plantFilter, i.screen, i.building, i.nodeAddress)
    );
    const fire = items.filter((i) => i.statusClass === 'Fire').length;
    const supervisory = items.filter((i) => i.statusClass === 'Supervisory').length;
    const trouble = items.filter((i) => i.statusClass === 'Trouble').length;
    const disabled = items.filter((i) => i.statusClass === 'Disabled').length;
    return {
      ...liveReport,
      totalActiveAcked: items.length,
      workstationCounters: {
        ...liveReport.workstationCounters,
        fire,
        supervisory,
        trouble,
        disabled,
      },
      items,
    };
  }, [liveReport, plantFilter]);

  const scopedEvents = useMemo(() => {
    if (plantFilter === 'ALL') return events;
    return events.filter((e) => matchesPlantFilter(plantFilter, e.screen, undefined, e.node));
  }, [events, plantFilter]);

  const scopedAudit = useMemo(() => {
    if (plantFilter === 'ALL') return audit;
    return audit.filter((a) => matchesPlantFilter(plantFilter, a.screen, undefined, a.node));
  }, [audit, plantFilter]);

  const scopedSimAlerts = useMemo(() => {
    if (plantFilter === 'ALL') return simAlerts;
    return simAlerts.filter((a) =>
      matchesPlantFilter(plantFilter, a.screen, a.building, a.nodeAddress)
    );
  }, [simAlerts, plantFilter]);

  const scopedFloorCount = useMemo(() => {
    if (plantFilter === 'ALL') return FLOOR_SCREENS.length;
    return FLOOR_SCREENS.filter((f) => getPlantFromBuilding(f.building) === plantFilter).length;
  }, [plantFilter]);

  const handleNavigateEvents = (tab: 'live' | 'history' | 'audit', statusFilter = 'ALL') => {
    setEventsSubTab(tab);
    setEventsStatusFilter(statusFilter);
    setActiveTab('events');
    setMobileMenuOpen(false);
  };

  const hasSimFire = simAlerts.some((a) => a.statusClass === 'Fire');
  const hasSimAny = simAlerts.length > 0;

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="bg-white border border-red-200 rounded-xl p-6 max-w-md text-center space-y-2">
          <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
          <h2 className="text-sm font-bold text-slate-900">โหลดฐานข้อมูลไม่สำเร็จ</h2>
          <p className="text-xs text-slate-600">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!analytics || !liveReport || !scopedLiveReport) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2">
          <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-xs font-semibold text-slate-600">
            กำลังโหลดฐานข้อมูล KSP Notifier ONYXWorks (170,626 รายการ)...
          </div>
        </div>
      </div>
    );
  }

  const totalLiveTrouble =
    scopedLiveReport.workstationCounters.trouble +
    scopedSimAlerts.filter((a) => a.statusClass === 'Trouble').length;
  const totalLiveDisabled =
    scopedLiveReport.workstationCounters.disabled +
    scopedSimAlerts.filter((a) => a.statusClass === 'Disabled').length;
  const totalLiveFire =
    scopedLiveReport.workstationCounters.fire +
    scopedSimAlerts.filter((a) => a.statusClass === 'Fire').length;

  const fieldDeviceCount = buildUnifiedDeviceHealth(
    scopedDevices,
    scopedLiveReport,
    scopedSimAlerts,
    false,
    plantFilter
  ).totals.total;

  const plantLabelShort =
    plantFilter === 'ALL'
      ? 'KSP+KPPP+KSPโรงงาน2'
      : plantFilter === 'KSP'
      ? 'โรงงานน้ำตาล (KSP)'
      : plantFilter === 'KPPP'
      ? 'โรงไฟฟ้า (KPPP)'
      : 'KSP โรงงาน2';

  const oldFactoryCount = getOldFactoryTotals().total;

  const navItems: { id: MainTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'overview',
      label: 'ภาพรวม & วิเคราะห์',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'devices',
      label: 'สถานะอุปกรณ์ทั้ง 3 พื้นที่',
      icon: <Cpu className="w-4 h-4 shrink-0" />,
      badge: `${fieldDeviceCount}`,
    },
    {
      id: 'oldfactory',
      label: 'KSP โรงงาน2',
      icon: <Building2 className="w-4 h-4 shrink-0" />,
      badge: `${oldFactoryCount}`,
    },
    {
      id: 'floorplan',
      label: 'ผังโรงงาน & แปลนอาคาร',
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
      badge: `${scopedFloorCount}`,
    },
    {
      id: 'events',
      label: 'ประวัติเหตุการณ์ & Audit',
      icon: <ClipboardList className="w-4 h-4 shrink-0" />,
      badge: `${scopedLiveReport.totalActiveAcked}`,
    },
  ];

  const pageMeta: Record<MainTab, { title: string; subtitle: string }> = {
    overview: {
      title: `ภาพรวมระบบ Fire Alarm (${plantLabelShort})`,
      subtitle: `ONYXWorks Net 2 (NFS2-3030 & DVC) + SFP-5UD โรงงาน 2 • ข้อมูลปัจจุบัน ${liveReport.reportDateLabel}`,
    },
    devices: {
      title: `รวมอุปกรณ์ทั้ง 3 พื้นที่ — ${plantLabelShort}`,
      subtitle: `Smoke / Beam / Speaker / Bell / Strobe / Gas / PSU • ปกติ % และ ชำรุด % ณ ${liveReport.reportDateLabel}`,
    },
    oldfactory: {
      title: 'KSP โรงงาน2 (Notifier SFP-5UD)',
      subtitle: `รายงานการทดสอบและบำรุงรักษา วันที่ ${OLD_FACTORY_META.inspectionDateTh} • ผ่าน 100% (71/71 หน่วย)`,
    },
    floorplan: {
      title: `ผังโรงงาน & แปลนอาคาร — ${plantLabelShort}`,
      subtitle: 'แสดงสถานะจุด Trouble / Disabled รายอาคาร พร้อมโหมดปักหมุดและจำลองเหตุการณ์',
    },
    events: {
      title: `ประวัติเหตุการณ์ & Operator Audit — ${plantLabelShort}`,
      subtitle: 'ค้นหา กรองตามวัน/เดือน/ปี และส่งออกรายงาน CSV',
    },
  };

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 border-r border-slate-800 select-none shadow-lg">
      {/* Brand Header */}
      <div
        className={`h-15 border-b border-slate-800 bg-slate-950/60 flex items-center shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shadow-md shadow-red-950/50 shrink-0">
            <Flame className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-sm font-bold text-white tracking-tight truncate">
                KSP Fire Alarm
              </div>
              <div className="text-[10px] font-semibold text-slate-300 flex items-center gap-1 truncate">
                <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                Notifier ONYXWorks
              </div>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="ปิดเมนู"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Plant Switcher inside Left Sidebar: ทั้งหมด | KSP | KPPP | โรงงาน2 */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-2 border-b border-slate-800">
          <div className="px-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            เลือกพื้นที่ (3 พื้นที่)
          </div>
          <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(
              [
                { id: 'ALL', label: 'ทั้งหมด (3)' },
                { id: 'KSP', label: 'KSP' },
                { id: 'KPPP', label: 'KPPP' },
                { id: 'PLANT2', label: 'โรงงาน2' },
              ] as const
            ).map((opt) => {
              const active = plantFilter === opt.id;
              const activeStyle =
                opt.id === 'KPPP'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : opt.id === 'KSP'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : opt.id === 'PLANT2'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-700 text-white shadow-sm';
              return (
                <button
                  key={opt.id}
                  onClick={() => setPlantFilter(opt.id)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                    active ? activeStyle : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Primary Left Navigation */}
      <div className="p-3 space-y-1.5">
        {!collapsed && (
          <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            เมนูหลัก (Navigation)
          </div>
        )}
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-semibold transition ${
                collapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
              } ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50 ring-1 ring-blue-400/50'
                  : 'text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {item.icon}
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && item.badge && (
                <span
                  className={`font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-800 text-slate-200 border border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ONYXWorks Live Status Rail inside Left Sidebar */}
      <div className="px-3 pt-3 pb-3 border-t border-slate-800 space-y-2 flex-1 overflow-y-auto">
        {!collapsed && (
          <div className="px-2.5 pb-0.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>สถานะระบบ ({liveReport.reportDateLabel})</span>
          </div>
        )}

        {/* Fire */}
        <button
          onClick={() => handleNavigateEvents('live', 'Fire')}
          title="Fire Alarm"
          className={`w-full flex items-center rounded-lg border text-xs transition ${
            collapsed ? 'flex-col py-2 px-1 gap-0.5' : 'justify-between px-3 py-2'
          } ${
            totalLiveFire > 0
              ? 'bg-red-600 text-white border-red-400 font-bold animate-alarm-pulse'
              : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Flame className={`w-3.5 h-3.5 ${totalLiveFire > 0 ? 'text-white' : 'text-slate-400'}`} />
            {!collapsed && <span className="font-semibold">Fire Alarm</span>}
          </span>
          <span className="font-mono-num font-bold text-xs">{totalLiveFire}</span>
        </button>

        {/* Trouble */}
        <button
          onClick={() => handleNavigateEvents('live', 'Trouble')}
          title="Trouble (ขัดข้อง)"
          className={`w-full flex items-center rounded-lg border text-xs bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/75 text-amber-200 transition ${
            collapsed ? 'flex-col py-2 px-1 gap-0.5' : 'justify-between px-3 py-2'
          }`}
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            {!collapsed && <span className="font-bold text-amber-100">Trouble</span>}
          </span>
          <span className="font-mono-num font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[11px]">
            {totalLiveTrouble}
          </span>
        </button>

        {/* Disabled */}
        <button
          onClick={() => handleNavigateEvents('live', 'Disabled')}
          title="Disabled (ปิดใช้งาน)"
          className={`w-full flex items-center rounded-lg border text-xs bg-blue-500/20 hover:bg-blue-500/30 border-blue-400/75 text-blue-200 transition ${
            collapsed ? 'flex-col py-2 px-1 gap-0.5' : 'justify-between px-3 py-2'
          }`}
        >
          <span className="flex items-center gap-2">
            <Ban className="w-3.5 h-3.5 text-blue-400" />
            {!collapsed && <span className="font-bold text-blue-100">Disabled</span>}
          </span>
          <span className="font-mono-num font-bold px-1.5 py-0.5 rounded bg-blue-500 text-white text-[11px]">
            {totalLiveDisabled}
          </span>
        </button>
      </div>

      {/* Bottom Utility Actions */}
      <div className="p-3 border-t border-slate-800 space-y-2 shrink-0 bg-slate-950/70">
        <button
          onClick={() => {
            setImportOpen(true);
            setMobileMenuOpen(false);
          }}
          title="อัปเดตข้อมูล (รูปถ่าย/PDF/CSV)"
          className={`w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-950/50 transition ${
            collapsed ? 'p-2.5' : 'px-3 py-2.5'
          }`}
        >
          <Upload className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate">อัปเดตข้อมูล (รูป/PDF/CSV)</span>}
        </button>

        <div className={`flex items-center gap-1.5 ${collapsed ? 'flex-col' : ''}`}>
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 transition ${
              collapsed ? 'w-full' : ''
            }`}
            title={soundEnabled ? 'เสียงแจ้งเตือน: เปิด' : 'เสียงแจ้งเตือน: ปิด'}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            {!collapsed && <span>{soundEnabled ? 'เสียง: เปิด' : 'เสียง: ปิด'}</span>}
          </button>

          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
            title={collapsed ? 'ขยายแถบเมนูซ้าย' : 'ย่อแถบเมนูซ้าย'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* DESKTOP LEFT SIDEBAR */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-200 z-30 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* MOBILE SLIDE-OVER SIDEBAR */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{renderSidebarContent(false)}</div>
          <div
            className="flex-1 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* RIGHT MAIN SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Slim Top Header + Alert Banner */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-2xs">
          <div className="px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
                aria-label="เปิดเมนูด้านซ้าย"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                  {pageMeta[activeTab].title}
                </h1>
                <p className="text-[11px] text-slate-500 truncate">
                  {pageMeta[activeTab].subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Top Header Plant Switcher (Always accessible even when sidebar collapsed / mobile) */}
              <div className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-[11px]">
                <button
                  onClick={() => setPlantFilter('ALL')}
                  className={`px-2.5 py-1 rounded-md font-bold transition ${
                    plantFilter === 'ALL'
                      ? 'bg-slate-800 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ทั้งหมด
                </button>
                <button
                  onClick={() => setPlantFilter('KSP')}
                  className={`px-2.5 py-1 rounded-md font-bold inline-flex items-center gap-1 transition ${
                    plantFilter === 'KSP'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Factory className="w-3 h-3 hidden sm:inline" />
                  KSP
                </button>
                <button
                  onClick={() => setPlantFilter('KPPP')}
                  className={`px-2.5 py-1 rounded-md font-bold inline-flex items-center gap-1 transition ${
                    plantFilter === 'KPPP'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Zap className="w-3 h-3 hidden sm:inline" />
                  KPPP
                </button>
                <button
                  onClick={() => setPlantFilter('PLANT2')}
                  className={`px-2.5 py-1 rounded-md font-bold inline-flex items-center gap-1 transition ${
                    plantFilter === 'PLANT2'
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-3 h-3 hidden sm:inline" />
                  โรงงาน2
                </button>
              </div>

              <button
                onClick={() => setImportOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">อัปเดต</span>
              </button>
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-mono-num text-slate-600">
                Report: <strong className="text-slate-900">{liveReport.reportDateLabel}</strong>
              </span>
            </div>
          </div>

          {/* ONYXWorks-Style Live Status Banner */}
          {hasSimAny ? (
            <div
              className={`px-4 sm:px-6 py-2.5 border-t flex flex-wrap items-center justify-between gap-3 ${
                hasSimFire
                  ? 'bg-red-600 text-white border-red-700'
                  : 'bg-amber-400 text-slate-950 border-amber-500'
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs font-bold">
                {hasSimFire ? (
                  <Flame className="w-4 h-4 animate-bounce shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>
                  [LIVE SIMULATION] {simAlerts[0].statusClass.toUpperCase()} — {simAlerts[0].point}{' '}
                  ({simAlerts[0].building}) • {simAlerts[0].time}
                  {simAlerts.length > 1 ? ` (+${simAlerts.length - 1} เหตุการณ์)` : ''}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleNavigateFloor(simAlerts[0].screen)}
                  className="px-2.5 py-1 rounded bg-white/20 hover:bg-white/30 text-xs font-bold"
                >
                  เปิดแปลนจุดเกิดเหตุ
                </button>
                <button
                  onClick={handleAckAll}
                  className="px-2.5 py-1 rounded bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ACK
                </button>
                <button
                  onClick={handleSilence}
                  className="px-2.5 py-1 rounded bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1"
                >
                  <BellOff className="w-3.5 h-3.5 text-amber-600" />
                  Silence
                </button>
                <button
                  onClick={handleResetSim}
                  className="px-2.5 py-1 rounded bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="px-4 sm:px-6 py-1.5 bg-amber-50 border-t border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-amber-950 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  สถานะล่าสุด ({liveReport.reportDateLabel}):{' '}
                  <strong>Trouble — Buzzer Supervisory</strong> •{' '}
                  <strong className="font-mono-num">{totalLiveTrouble} Trouble</strong> •{' '}
                  <strong className="font-mono-num text-blue-800">{totalLiveDisabled} Disabled</strong> •{' '}
                  <strong className="font-mono-num text-emerald-700">{totalLiveFire} Fire</strong>
                </span>
              </div>
              <button
                onClick={() => handleNavigateEvents('live', 'Trouble')}
                className="text-[11px] font-bold text-amber-900 hover:underline"
              >
                ดูรายการ Trouble ทั้ง {totalLiveTrouble} จุด →
              </button>
            </div>
          )}
        </header>

        {/* MAIN VIEWPORT */}
        <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5">
          {activeTab === 'overview' && (
            <OverviewPage
              analytics={analytics}
              liveReport={scopedLiveReport}
              allLiveReport={liveReport}
              allDevices={devices}
              filteredEvents={scopedEvents}
              simAlerts={scopedSimAlerts}
              plantFilter={plantFilter}
              onChangePlantFilter={setPlantFilter}
              onOpenOldFactory={() => setActiveTab('oldfactory')}
              onNavigateFloor={handleNavigateFloor}
              onNavigateEvents={handleNavigateEvents}
            />
          )}

          {activeTab === 'devices' && (
            <DeviceHealthPage
              devices={scopedDevices}
              liveReport={scopedLiveReport}
              allDevices={devices}
              allLiveReport={liveReport}
              simAlerts={scopedSimAlerts}
              plantFilter={plantFilter}
              onChangePlantFilter={setPlantFilter}
              onJumpToFloor={handleNavigateFloor}
            />
          )}

          {activeTab === 'oldfactory' && <OldFactoryPage />}

          {activeTab === 'floorplan' && (
            <FloorplanPage
              devices={scopedDevices}
              liveReport={scopedLiveReport}
              plantFilter={plantFilter}
              selectedScreen={selectedScreen}
              onSelectScreen={setSelectedScreen}
              simAlerts={scopedSimAlerts}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              onTriggerSimAlert={handleTriggerSimAlert}
              onAckAll={handleAckAll}
              onSilence={handleSilence}
              onResetSim={handleResetSim}
            />
          )}

          {activeTab === 'events' && (
            <EventLogPage
              liveReport={scopedLiveReport}
              events={scopedEvents}
              audit={scopedAudit}
              totalDbEvents={
                plantFilter === 'ALL' ? analytics.meta.totalEvents : scopedEvents.length
              }
              initialTab={eventsSubTab}
              initialStatusFilter={eventsStatusFilter}
              onJumpToFloor={handleNavigateFloor}
            />
          )}
        </main>
      </div>

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        devices={devices}
        onApplyLiveReport={(report) => {
          setLiveReport(report);
          appendAudit(
            `Imported Live Report (${report.source}) — ${report.totalActiveAcked} items`,
            'Normal'
          );
        }}
      />
    </div>
  );
}
