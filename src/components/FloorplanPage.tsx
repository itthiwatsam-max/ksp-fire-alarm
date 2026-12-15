import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Map as MapIcon,
  Building2,
  ChevronRight,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Pin,
  Search,
  Flame,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Volume2,
  VolumeX,
  BellOff,
  RefreshCw,
  ShieldAlert,
  Radio,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  DeviceRecord,
  LiveReportData,
  LiveReportItem,
  PinPosition,
  SimAlert,
} from '../types';
import {
  FLOOR_SCREENS,
  SITE_PLAN_HOTSPOTS,
  getFloorConfig,
  normalizeBuildingName,
} from '../data/floorplanMap';
import { getPlantFromBuilding, type PlantFilter } from '../data/plantConfig';
import { OLD_FACTORY_DRAWINGS, type OldFactoryDrawing } from '../data/oldFactoryData';
import { CadPdfViewer } from './CadPdfViewer';
import { StatusBadge } from './StatusBadge';

interface FloorplanPageProps {
  devices: DeviceRecord[];
  liveReport: LiveReportData;
  plantFilter: PlantFilter;
  selectedScreen: string;
  onSelectScreen: (screen: string) => void;
  simAlerts: SimAlert[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTriggerSimAlert: (
    statusClass: 'Fire' | 'Supervisory' | 'Trouble',
    screen: string,
    pointName?: string
  ) => void;
  onAckAll: () => void;
  onSilence: () => void;
  onResetSim: () => void;
}

const PIN_STORAGE_KEY = 'ksp_fire_custom_pins_v1';

interface FloorPinItem {
  key: string;
  label: string;
  subLabel: string;
  nodeAddress: string;
  pointAddress: string;
  pointType: string;
  statusClass: 'Fire' | 'Supervisory' | 'Trouble' | 'Disabled' | 'Normal';
  statusText: string;
  time: string;
  isLiveIssue: boolean;
  historicalCount: number;
}

export const FloorplanPage: React.FC<FloorplanPageProps> = ({
  devices,
  liveReport,
  plantFilter,
  selectedScreen,
  onSelectScreen,
  simAlerts,
  soundEnabled,
  onToggleSound,
  onTriggerSimAlert,
  onAckAll,
  onSilence,
  onResetSim,
}) => {
  const [viewMode, setViewMode] = useState<'site' | 'full' | 'floor' | 'plant2cad'>(
    selectedScreen ? 'floor' : 'site'
  );
  const [selectedPlant2Drawing, setSelectedPlant2Drawing] = useState<OldFactoryDrawing>(
    OLD_FACTORY_DRAWINGS[0]
  );
  const [treeSearch, setTreeSearch] = useState('');
  const [expandedBuildings, setExpandedBuildings] = useState<Record<string, boolean>>({
    'ADMIN BUILDING': true,
    REFINERY: true,
    'BOILING HOUSE': true,
    'BOILER HOUSE': true,
    'WAREHOUSE BUILDING': true,
  });
  const [zoom, setZoom] = useState(1);
  const [pinEditMode, setPinEditMode] = useState(false);
  const [selectedPinKey, setSelectedPinKey] = useState<string | null>(null);
  const [customPins, setCustomPins] = useState<Record<string, PinPosition>>(() => {
    try {
      const saved = localStorage.getItem(PIN_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedScreen) {
      setViewMode('floor');
      const cfg = getFloorConfig(selectedScreen);
      if (cfg) {
        setExpandedBuildings((prev) => ({ ...prev, [cfg.building]: true }));
      }
    }
  }, [selectedScreen]);

  const saveCustomPins = (next: Record<string, PinPosition>) => {
    setCustomPins(next);
    try {
      localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  // Filter FLOOR_SCREENS by active plantFilter (ALL / KSP / KPPP)
  const plantScreens = useMemo(() => {
    if (plantFilter === 'ALL') return FLOOR_SCREENS;
    return FLOOR_SCREENS.filter((f) => getPlantFromBuilding(f.building) === plantFilter);
  }, [plantFilter]);

  // If user switches plant and current screen is not in that plant, jump to first screen in that plant (or Plant 2 CAD)
  useEffect(() => {
    if (plantFilter === 'PLANT2') {
      setViewMode('plant2cad');
      return;
    }
    if (viewMode === 'plant2cad') {
      setViewMode('floor');
    }
    if (plantScreens.length > 0 && !plantScreens.some((s) => s.screen === selectedScreen)) {
      onSelectScreen(plantScreens[0].screen);
    }
  }, [plantFilter, plantScreens, selectedScreen, onSelectScreen]);

  // Group plantScreens by building
  const buildingTree = useMemo(() => {
    const map = new Map<string, typeof FLOOR_SCREENS>();
    for (const cfg of plantScreens) {
      if (!map.has(cfg.building)) map.set(cfg.building, []);
      map.get(cfg.building)!.push(cfg);
    }
    return Array.from(map.entries()).map(([building, floors]) => ({
      building,
      plant: getPlantFromBuilding(building),
      floors,
    }));
  }, [plantScreens]);

  // Compute live status counts per screen and per building
  const statusByScreen = useMemo(() => {
    const map = new Map<string, { fire: number; supervisory: number; trouble: number; disabled: number }>();
    const bump = (scr: string, cls: string) => {
      if (!map.has(scr)) map.set(scr, { fire: 0, supervisory: 0, trouble: 0, disabled: 0 });
      const s = map.get(scr)!;
      if (cls === 'Fire') s.fire++;
      else if (cls === 'Supervisory') s.supervisory++;
      else if (cls === 'Trouble') s.trouble++;
      else if (cls === 'Disabled') s.disabled++;
    };
    for (const item of liveReport.items) bump(item.screen, item.statusClass);
    for (const alert of simAlerts) bump(alert.screen, alert.statusClass);
    return map;
  }, [liveReport, simAlerts]);

  const statusByBuilding = useMemo(() => {
    const map = new Map<string, { fire: number; supervisory: number; trouble: number; disabled: number }>();
    const bump = (bld: string, cls: string) => {
      const key = normalizeBuildingName(bld);
      if (!map.has(key)) map.set(key, { fire: 0, supervisory: 0, trouble: 0, disabled: 0 });
      const s = map.get(key)!;
      if (cls === 'Fire') s.fire++;
      else if (cls === 'Supervisory') s.supervisory++;
      else if (cls === 'Trouble') s.trouble++;
      else if (cls === 'Disabled') s.disabled++;
    };
    for (const item of liveReport.items) bump(item.building, item.statusClass);
    for (const alert of simAlerts) bump(alert.building, alert.statusClass);
    return map;
  }, [liveReport, simAlerts]);

  const activeFloorConfig = useMemo(
    () =>
      plantScreens.find((f) => f.screen === selectedScreen) ||
      getFloorConfig(selectedScreen) ||
      plantScreens[0] ||
      FLOOR_SCREENS[0],
    [selectedScreen, plantScreens]
  );

  // Build pins for current floor (Sim Alerts + Live Report items + Historical devices on this floor)
  const floorPins: FloorPinItem[] = useMemo(() => {
    const screen = activeFloorConfig.screen;
    const result: FloorPinItem[] = [];
    const seen = new Set<string>();

    // 1. Simulated alerts on this floor
    for (const a of simAlerts.filter((x) => x.screen === screen)) {
      const k = `sim:${a.id}`;
      seen.add(k);
      result.push({
        key: k,
        label: a.point,
        subLabel: a.description,
        nodeAddress: a.nodeAddress,
        pointAddress: 'SIM',
        pointType: 'Simulated Point',
        statusClass: a.statusClass,
        statusText: a.acknowledged ? `${a.statusClass} (ACK)` : a.statusClass,
        time: a.time,
        isLiveIssue: true,
        historicalCount: 0,
      });
    }

    // 2. Live 12/12/2026 report items on this floor
    const liveOnFloor: LiveReportItem[] = liveReport.items.filter((x) => x.screen === screen);
    for (const item of liveOnFloor) {
      const k = `live:${screen}:${item.id}`;
      seen.add(item.cleanPoint.toUpperCase());
      result.push({
        key: k,
        label: item.cleanPoint,
        subLabel: `${item.deviceCategory} • ${item.equipmentCode}`,
        nodeAddress: item.nodeAddress,
        pointAddress: item.pointAddress,
        pointType: item.deviceCategory,
        statusClass: item.statusClass,
        statusText: item.status,
        time: item.rawDateTime,
        isLiveIssue: true,
        historicalCount: item.historicalCount,
      });
    }

    // 3. Historical devices mapped to this screen (limit to 20 normal devices to keep map readable)
    const histOnFloor = devices
      .filter((d) => d.screen === screen)
      .filter((d) => !seen.has((d.pointAlias || '').trim().toUpperCase()))
      .slice(0, 20);

    for (const d of histOnFloor) {
      result.push({
        key: `dev:${d.id}`,
        label: d.pointAlias || d.pointAddress,
        subLabel: `${d.pointType} • ${d.pointAddress}`,
        nodeAddress: d.nodeAddress,
        pointAddress: d.pointAddress,
        pointType: d.pointType,
        statusClass: 'Normal',
        statusText: 'Normal / Standby',
        time: d.lastTime ? d.lastTime.replace('T', ' ') : '—',
        isLiveIssue: false,
        historicalCount: d.totalEvents,
      });
    }

    return result;
  }, [activeFloorConfig, simAlerts, liveReport, devices]);

  // Compute deterministic default positions for pins without custom coordinates
  const getPinCoords = (pin: FloorPinItem, idx: number, total: number): PinPosition => {
    if (customPins[pin.key]) return customPins[pin.key];
    // Place pins in clean grid rows across the middle of the CAD drawing
    const cols = Math.min(Math.max(Math.ceil(Math.sqrt(total * 1.6)), 3), 7);
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const rows = Math.max(Math.ceil(total / cols), 1);
    const x = 14 + ((col + 0.5) / cols) * 72;
    const y = 20 + ((row + 0.5) / rows) * 60;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pinEditMode || !selectedPinKey || viewMode !== 'floor') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(3, Math.min(97, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    saveCustomPins({
      ...customPins,
      [selectedPinKey]: { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) },
    });
  };

  const handleResetFloorPins = () => {
    const next = { ...customPins };
    for (const p of floorPins) delete next[p.key];
    saveCustomPins(next);
  };

  const filteredTree = useMemo(() => {
    const q = treeSearch.trim().toLowerCase();
    if (!q) return buildingTree;
    return buildingTree
      .map((group) => ({
        ...group,
        floors: group.floors.filter(
          (f) =>
            f.building.toLowerCase().includes(q) ||
            f.floorLabel.toLowerCase().includes(q) ||
            f.equipmentCodes.some((c) => c.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.floors.length > 0);
  }, [buildingTree, treeSearch]);

  const selectedPinObj = floorPins.find((p) => p.key === selectedPinKey) || null;

  const currentImageSrc =
    viewMode === 'site'
      ? '/floorplans/SITE PLAN.png'
      : viewMode === 'full'
      ? '/floorplans/PLAN.jpg'
      : `/floorplans/${encodeURIComponent(activeFloorConfig.image)}`;

  const pinColorClasses = (cls: FloorPinItem['statusClass']) => {
    switch (cls) {
      case 'Fire':
        return 'bg-red-600 text-white border-white ring-2 ring-red-400 animate-alarm-pulse';
      case 'Supervisory':
        return 'bg-orange-500 text-white border-white ring-2 ring-orange-300';
      case 'Trouble':
        return 'bg-amber-400 text-slate-950 border-amber-900 ring-2 ring-amber-300 animate-trouble-pulse';
      case 'Disabled':
        return 'bg-blue-600 text-white border-white ring-1 ring-blue-300';
      default:
        return 'bg-emerald-600 text-white border-white/90 hover:bg-emerald-500';
    }
  };

  const statusDot = (s?: { fire: number; supervisory: number; trouble: number; disabled: number }) => {
    if (!s) return 'bg-emerald-500';
    if (s.fire > 0) return 'bg-red-600 animate-ping';
    if (s.trouble > 0) return 'bg-amber-500';
    if (s.supervisory > 0) return 'bg-orange-500';
    if (s.disabled > 0) return 'bg-blue-600';
    return 'bg-emerald-500';
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
      {/* LEFT PANEL: ONYXWorks Building Navigation Tree */}
      <aside className="xl:col-span-3 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col max-h-[780px]">
        <div className="p-3 border-b border-slate-200 bg-slate-50/80 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-600" />
              ผังอาคาร {plantFilter === 'ALL' ? 'KSP / KPPP' : plantFilter}
            </span>
            <span className="text-[11px] font-mono-num text-slate-500">
              {plantScreens.length} โซน
            </span>
          </div>

          {/* Site / Full / Floor quick buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => {
                setViewMode('site');
                setZoom(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                viewMode === 'site'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Site Plan
            </button>
            <button
              onClick={() => {
                setViewMode('full');
                setZoom(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                viewMode === 'full'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Full Plant
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={treeSearch}
              onChange={(e) => setTreeSearch(e.target.value)}
              placeholder="ค้นหาอาคาร / รหัส เช่น 401-FA..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Tree list */}
        <div className="overflow-y-auto p-2 space-y-0.5 flex-1">
          {filteredTree.map((group) => {
            const bStatus = statusByBuilding.get(group.building);
            const isSingle = group.floors.length === 1;
            const expanded = !!expandedBuildings[group.building] || treeSearch.trim().length > 0;

            if (isSingle) {
              const fl = group.floors[0];
              const isSelected = viewMode === 'floor' && activeFloorConfig.screen === fl.screen;
              return (
                <button
                  key={group.building}
                  onClick={() => {
                    onSelectScreen(fl.screen);
                    setViewMode('floor');
                    setZoom(1);
                    setSelectedPinKey(null);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs text-left transition ${
                    isSelected
                      ? 'bg-blue-50 text-blue-800 font-bold border border-blue-200'
                      : 'text-slate-700 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot(bStatus)}`} />
                    <span className="truncate">{group.building}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0 font-mono-num text-[10px]">
                    {bStatus && bStatus.fire > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-red-600 text-white font-bold">
                        {bStatus.fire}F
                      </span>
                    )}
                    {bStatus && bStatus.trouble > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold">
                        {bStatus.trouble}T
                      </span>
                    )}
                    {bStatus && bStatus.disabled > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                        {bStatus.disabled}D
                      </span>
                    )}
                  </span>
                </button>
              );
            }

            return (
              <div key={group.building} className="rounded-lg">
                <button
                  onClick={() =>
                    setExpandedBuildings((prev) => ({
                      ...prev,
                      [group.building]: !expanded,
                    }))
                  }
                  className="w-full flex items-center justify-between gap-2 px-2 py-2 rounded-lg text-xs font-semibold text-slate-800 hover:bg-slate-100 transition"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {expanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                    <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot(bStatus)}`} />
                    <span className="truncate">{group.building}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0 font-mono-num text-[10px]">
                    {bStatus && bStatus.fire > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-red-600 text-white font-bold">
                        {bStatus.fire}F
                      </span>
                    )}
                    {bStatus && bStatus.trouble > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold">
                        {bStatus.trouble}T
                      </span>
                    )}
                    {bStatus && bStatus.disabled > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                        {bStatus.disabled}D
                      </span>
                    )}
                  </span>
                </button>
                {expanded && (
                  <div className="ml-5 pl-2 border-l border-slate-200 space-y-0.5 my-0.5">
                    {group.floors.map((fl) => {
                      const fStatus = statusByScreen.get(fl.screen);
                      const isSelected = viewMode === 'floor' && activeFloorConfig.screen === fl.screen;
                      return (
                        <button
                          key={fl.screen}
                          onClick={() => {
                            onSelectScreen(fl.screen);
                            setViewMode('floor');
                            setZoom(1);
                            setSelectedPinKey(null);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-xs text-left transition ${
                            isSelected
                              ? 'bg-blue-50 text-blue-800 font-bold border border-blue-200'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(fStatus)}`} />
                            <span className="truncate">{fl.floorLabel}</span>
                          </span>
                          <span className="flex items-center gap-1 font-mono-num text-[10px]">
                            {fStatus && fStatus.fire > 0 && (
                              <span className="text-red-600 font-bold">{fStatus.fire}F</span>
                            )}
                            {fStatus && fStatus.trouble > 0 && (
                              <span className="text-amber-700 font-bold">{fStatus.trouble}T</span>
                            )}
                            {fStatus && fStatus.disabled > 0 && (
                              <span className="text-blue-700 font-bold">{fStatus.disabled}D</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* KSP โรงงาน2 CAD Layout Drawings (FA-02, FA-03, FA-04) */}
          <div className="pt-2 mt-2 border-t border-slate-200">
            <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
              KSP โรงงาน2 (แบบ CAD Layout)
            </div>
            <div className="space-y-0.5">
              {OLD_FACTORY_DRAWINGS.map((drw) => {
                const isSelected = viewMode === 'plant2cad' && selectedPlant2Drawing.id === drw.id;
                return (
                  <button
                    key={drw.id}
                    onClick={() => {
                      setSelectedPlant2Drawing(drw);
                      setViewMode('plant2cad');
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs text-left transition ${
                      isSelected
                        ? 'bg-indigo-50 text-indigo-800 font-bold border border-indigo-300'
                        : 'text-slate-700 hover:bg-slate-100 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white shrink-0">
                        {drw.drawingNo}
                      </span>
                      <span className="truncate">{drw.titleTh}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* CENTER PANEL: CAD Floorplan Canvas */}
      {viewMode === 'plant2cad' ? (
        <section className="xl:col-span-9">
          <CadPdfViewer drawing={selectedPlant2Drawing} />
        </section>
      ) : (
      <section className="xl:col-span-6 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col">
        {/* Toolbar + KSP Standard Legend */}
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-mono-num font-bold text-slate-900">
              {viewMode === 'site'
                ? 'KSP\\SITE PLAN (ผังบริเวณโรงงานหลัก — คลิกที่ชื่ออาคารเพื่อเปิดแปลน)'
                : viewMode === 'full'
                ? 'KSP\\FULL PLANT PLAN (ผังโรงงานทั้งหมดรวมโรงหีบและโรงไฟฟ้า)'
                : activeFloorConfig.screen}
            </div>
            <div className="text-[11px] text-slate-500">
              {viewMode === 'floor'
                ? `ไฟล์แปลน: ${activeFloorConfig.image} • อุปกรณ์ที่แสดง ${floorPins.length} จุด`
                : 'แสดงสถานะจุด Trouble และ Disabled ล่าสุดบนแต่ละอาคาร'}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
              title="ย่อ"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono-num font-semibold text-slate-600 w-11 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
              title="ขยาย"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
              title="รีเซ็ตขนาด"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {viewMode === 'floor' && (
              <button
                onClick={() => setPinEditMode((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  pinEditMode
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
                {pinEditMode ? 'กำลังจัดตำแหน่งหมุด' : 'จัดวางหมุด'}
              </button>
            )}
          </div>
        </div>

        {/* KSP Monitor Bezel Standard Legend */}
        <div className="px-4 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
            Alarm: แจ้งเหตุเพลิงไหม้
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-700" />
            Trouble: ระบบมีปัญหา
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            Disable: ปิดการใช้งาน
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            Normal/Enable: ปกติ
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            Supervisory
          </span>
          <span className="text-slate-400 ml-auto hidden sm:inline">
            F-Detector: ปุ่มกดฉุกเฉิน • S-Detector: จับควัน
          </span>
        </div>

        {pinEditMode && viewMode === 'floor' && (
          <div className="px-4 py-2 bg-indigo-50 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900">
            <span>
              <strong>โหมดจัดวางหมุด:</strong> คลิกเลือกอุปกรณ์จากรายการด้านขวา (หรือคลิกหมุดบนแปลน) แล้วคลิกตำแหน่งห้องจริงบนภาพแปลนเพื่อย้ายหมุด (บันทึกอัตโนมัติ)
            </span>
            <button
              onClick={handleResetFloorPins}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-indigo-200 text-indigo-800 hover:bg-indigo-100 text-[11px] font-semibold"
            >
              <Trash2 className="w-3 h-3" />
              รีเซ็ตหมุดชั้นนี้
            </button>
          </div>
        )}

        {/* Interactive CAD Map Viewport */}
        <div className="relative overflow-auto bg-slate-100 min-h-[500px] max-h-[620px] flex items-center justify-center p-3">
          <div
            ref={mapContainerRef}
            onClick={handleCanvasClick}
            style={{
              width: `${zoom * 100}%`,
              minWidth: zoom > 1 ? `${zoom * 640}px` : undefined,
            }}
            className={`relative bg-white border border-slate-300 rounded-lg shadow-sm select-none ${
              pinEditMode && selectedPinKey ? 'cursor-crosshair' : ''
            }`}
          >
            <img
              src={currentImageSrc}
              alt={
                viewMode === 'site'
                  ? 'KSP Site Plan'
                  : viewMode === 'full'
                  ? 'KSP Full Plant Plan'
                  : activeFloorConfig.screen
              }
              className="w-full h-auto block rounded-lg"
              draggable={false}
            />

            {/* SITE PLAN / FULL PLANT HOTSPOTS */}
            {(viewMode === 'site' || viewMode === 'full') &&
              SITE_PLAN_HOTSPOTS.filter((h) =>
                viewMode === 'site' ? h.mapType === 'site' : true
              )
                .filter((h) =>
                  plantFilter === 'ALL' ? true : getPlantFromBuilding(h.building) === plantFilter
                )
                .map((spot) => {
                const st = statusByBuilding.get(spot.building);
                const hasFire = (st?.fire || 0) > 0;
                const hasTrouble = (st?.trouble || 0) > 0;
                const hasDisabled = (st?.disabled || 0) > 0;
                const badgeStyle = hasFire
                  ? 'bg-red-600 text-white border-white animate-alarm-pulse'
                  : hasTrouble
                  ? 'bg-amber-400 text-slate-950 border-amber-900 animate-trouble-pulse'
                  : hasDisabled
                  ? 'bg-blue-600 text-white border-white'
                  : 'bg-emerald-600/95 text-white border-white';

                return (
                  <button
                    key={spot.building}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectScreen(spot.defaultScreen);
                      setViewMode('floor');
                      setZoom(1);
                    }}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-full border text-[10px] font-bold shadow-md hover:scale-110 transition flex items-center gap-1 whitespace-nowrap ${badgeStyle}`}
                    title={`${spot.label} — คลิกเพื่อดูแปลนอาคาร`}
                  >
                    <span>{spot.label}</span>
                    {st && (st.fire > 0 || st.trouble > 0 || st.disabled > 0) && (
                      <span className="font-mono-num bg-black/20 px-1 rounded text-[9px]">
                        {st.fire > 0 ? `${st.fire}F ` : ''}
                        {st.trouble > 0 ? `${st.trouble}T ` : ''}
                        {st.disabled > 0 ? `${st.disabled}D` : ''}
                      </span>
                    )}
                  </button>
                );
              })}

            {/* FLOOR DEVICE PINS */}
            {viewMode === 'floor' &&
              floorPins.map((pin, idx) => {
                const pos = getPinCoords(pin, idx, floorPins.length);
                const isSelected = selectedPinKey === pin.key;
                const shortTag =
                  pin.label.split(' ')[0].replace(/^S-DETECTOR\//i, '').slice(0, 12);

                return (
                  <button
                    key={pin.key}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPinKey(pin.key);
                    }}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono-num font-bold shadow-md transition ${pinColorClasses(
                      pin.statusClass
                    )} ${isSelected ? 'scale-125 z-20 ring-4 ring-indigo-500/60' : 'z-10 hover:scale-110'}`}
                    title={`${pin.label} (${pin.statusText})`}
                  >
                    {pin.statusClass === 'Fire' && <Flame className="w-3 h-3" />}
                    {pin.statusClass === 'Trouble' && <AlertTriangle className="w-3 h-3" />}
                    {pin.statusClass === 'Disabled' && <Ban className="w-3 h-3" />}
                    {pin.statusClass === 'Normal' && <CheckCircle2 className="w-2.5 h-2.5" />}
                    {pin.statusClass === 'Supervisory' && <ShieldAlert className="w-3 h-3" />}
                    <span>{shortTag}</span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Selected Pin Footer Detail */}
        {selectedPinObj && viewMode === 'floor' && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-num font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">
                  {selectedPinObj.nodeAddress} / {selectedPinObj.pointAddress}
                </span>
                <span className="font-bold text-slate-900 truncate">{selectedPinObj.label}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {selectedPinObj.subLabel} • อัปเดตล่าสุด {selectedPinObj.time} • ประวัติย้อนหลัง{' '}
                <span className="font-mono-num font-semibold">{selectedPinObj.historicalCount}</span> ครั้ง
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={selectedPinObj.statusText} />
              {pinEditMode && (
                <span className="text-[11px] text-indigo-700 font-semibold flex items-center gap-1">
                  <Save className="w-3 h-3" /> คลิกบนแปลนเพื่อย้ายจุดนี้
                </span>
              )}
            </div>
          </div>
        )}
      </section>
      )}

      {/* RIGHT PANEL: Monitoring Simulator & Floor Device List */}
      {viewMode !== 'plant2cad' && (
      <aside className="xl:col-span-3 space-y-4">
        {/* Live Monitoring Simulation Control Box */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-red-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Monitoring Control (จำลองเหตุ)
              </h3>
            </div>
            <button
              onClick={onToggleSound}
              className={`p-1.5 rounded-lg border text-xs transition ${
                soundEnabled
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
              title={soundEnabled ? 'เปิดเสียงแจ้งเตือน ONYXWorks (.wav)' : 'ปิดเสียงแจ้งเตือน'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="p-3.5 space-y-3">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              ทดสอบแจ้งเตือนบนชั้น <strong>{activeFloorConfig.floorLabel}</strong> พร้อมเสียงจริงของระบบ ONYXWorks และบันทึกการสั่งการ Operator
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => onTriggerSimAlert('Fire', activeFloorConfig.screen)}
                className="px-2 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex flex-col items-center gap-1 transition"
              >
                <Flame className="w-3.5 h-3.5" />
                Test Fire
              </button>
              <button
                onClick={() => onTriggerSimAlert('Supervisory', activeFloorConfig.screen)}
                className="px-2 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold flex flex-col items-center gap-1 transition"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Test Supv
              </button>
              <button
                onClick={() => onTriggerSimAlert('Trouble', activeFloorConfig.screen)}
                className="px-2 py-2 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 text-[11px] font-bold flex flex-col items-center gap-1 transition"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Test Trouble
              </button>
            </div>

            {/* Operator Panel Controls: Ack / Silence / Reset */}
            <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-1.5">
              <button
                onClick={onAckAll}
                disabled={simAlerts.length === 0}
                className="px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-[11px] font-semibold text-slate-800 flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                ACK
              </button>
              <button
                onClick={onSilence}
                disabled={simAlerts.length === 0}
                className="px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-[11px] font-semibold text-slate-800 flex items-center justify-center gap-1"
              >
                <BellOff className="w-3 h-3 text-amber-600" />
                Silence
              </button>
              <button
                onClick={onResetSim}
                disabled={simAlerts.length === 0}
                className="px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-[11px] font-semibold text-slate-800 flex items-center justify-center gap-1"
              >
                <RefreshCw className="w-3 h-3 text-blue-600" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Devices & Active Issues on Current Floor */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col max-h-[500px]">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900">
              จุดอุปกรณ์ในโซนนี้ ({floorPins.length})
            </h3>
            <span className="text-[11px] text-slate-500">คลิกเพื่อเน้นบนแปลน</span>
          </div>
          <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
            {floorPins.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                ไม่พบอุปกรณ์ที่บันทึกในโซนนี้
              </div>
            ) : (
              floorPins.map((pin) => {
                const isSelected = selectedPinKey === pin.key;
                return (
                  <button
                    key={pin.key}
                    onClick={() => {
                      setSelectedPinKey(pin.key);
                      setViewMode('floor');
                    }}
                    className={`w-full p-3 text-left transition hover:bg-slate-50 ${
                      isSelected ? 'bg-blue-50/80 border-l-4 border-l-blue-600' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {pin.label}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono-num mt-0.5">
                          {pin.nodeAddress} • {pin.pointType}
                        </div>
                      </div>
                      <StatusBadge status={pin.statusClass} size="xs" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </aside>
      )}
    </div>
  );
};
