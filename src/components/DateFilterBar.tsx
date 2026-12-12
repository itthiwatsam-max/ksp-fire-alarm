import React from 'react';
import { Calendar, RotateCcw } from 'lucide-react';

export type DateGranularity = 'day' | 'month' | 'year';

export interface DateFilterValue {
  granularity: DateGranularity;
  year: string; // 'ALL' or '2022' | '2023' | '2026'
  month: string; // 'ALL' or '01'..'12'
  day: string; // 'ALL' or '01'..'31'
}

export const THAI_MONTHS: { value: string; label: string }[] = [
  { value: '01', label: 'ม.ค. (01)' },
  { value: '02', label: 'ก.พ. (02)' },
  { value: '03', label: 'มี.ค. (03)' },
  { value: '04', label: 'เม.ย. (04)' },
  { value: '05', label: 'พ.ค. (05)' },
  { value: '06', label: 'มิ.ย. (06)' },
  { value: '07', label: 'ก.ค. (07)' },
  { value: '08', label: 'ส.ค. (08)' },
  { value: '09', label: 'ก.ย. (09)' },
  { value: '10', label: 'ต.ค. (10)' },
  { value: '11', label: 'พ.ย. (11)' },
  { value: '12', label: 'ธ.ค. (12)' },
];

interface DateFilterBarProps {
  value: DateFilterValue;
  availableYears: string[];
  availableDays?: string[];
  showGranularity?: boolean;
  onChange: (next: DateFilterValue) => void;
  compact?: boolean;
}

export const DateFilterBar: React.FC<DateFilterBarProps> = ({
  value,
  availableYears,
  availableDays,
  showGranularity = true,
  onChange,
  compact = false,
}) => {
  const hasSelection = value.year !== 'ALL' || value.month !== 'ALL' || value.day !== 'ALL';

  const daysList =
    availableDays && availableDays.length > 0
      ? availableDays
      : Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));

  const handleGranularity = (g: DateGranularity) => {
    if (g === 'year') {
      onChange({ ...value, granularity: 'year', month: 'ALL', day: 'ALL' });
    } else if (g === 'month') {
      onChange({ ...value, granularity: 'month', day: 'ALL' });
    } else {
      onChange({ ...value, granularity: 'day' });
    }
  };

  const reset = () => {
    onChange({
      granularity: value.granularity,
      year: 'ALL',
      month: 'ALL',
      day: 'ALL',
    });
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${
        compact ? '' : 'bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-2xs'
      }`}
    >
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mr-0.5">
        <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span>ช่วงเวลา:</span>
      </div>

      {/* Granularity Toggle Buttons: วัน / เดือน / ปี */}
      {showGranularity && (
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
          {(
            [
              { id: 'day', label: 'วัน' },
              { id: 'month', label: 'เดือน' },
              { id: 'year', label: 'ปี' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => handleGranularity(btn.id)}
              className={`px-3 py-1 rounded-md font-semibold transition ${
                value.granularity === btn.id
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {/* Year Select */}
      <select
        aria-label="กรองตามปี"
        value={value.year}
        onChange={(e) =>
          onChange({
            ...value,
            year: e.target.value,
            day: e.target.value === 'ALL' ? 'ALL' : value.day,
          })
        }
        className="px-2.5 py-1.5 text-xs bg-slate-50 hover:bg-white border border-slate-200 rounded-lg font-semibold text-slate-700 font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      >
        <option value="ALL">ทุกปี (All Years)</option>
        {availableYears.map((y) => (
          <option key={y} value={y}>
            ปี {y}
          </option>
        ))}
      </select>

      {/* Month Select */}
      <select
        aria-label="กรองตามเดือน"
        value={value.month}
        onChange={(e) =>
          onChange({
            ...value,
            month: e.target.value,
            day: e.target.value === 'ALL' ? 'ALL' : value.day,
          })
        }
        className="px-2.5 py-1.5 text-xs bg-slate-50 hover:bg-white border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      >
        <option value="ALL">ทุกเดือน</option>
        {THAI_MONTHS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>

      {/* Day Select */}
      <select
        aria-label="กรองตามวัน"
        value={value.day}
        onChange={(e) => onChange({ ...value, day: e.target.value })}
        className="px-2.5 py-1.5 text-xs bg-slate-50 hover:bg-white border border-slate-200 rounded-lg font-semibold text-slate-700 font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      >
        <option value="ALL">ทุกวัน</option>
        {daysList.map((d) => (
          <option key={d} value={d}>
            วันที่ {d}
          </option>
        ))}
      </select>

      {hasSelection && (
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
          title="ล้างตัวกรอง วัน/เดือน/ปี"
        >
          <RotateCcw className="w-3 h-3" />
          ล้าง
        </button>
      )}
    </div>
  );
};

export function matchesDateFilter(isoDateStr: string | undefined | null, filter: DateFilterValue): boolean {
  if (!isoDateStr) {
    return filter.year === 'ALL' && filter.month === 'ALL' && filter.day === 'ALL';
  }
  const datePart = isoDateStr.slice(0, 10); // YYYY-MM-DD
  const [y, m, d] = datePart.split('-');
  if (filter.year !== 'ALL' && y !== filter.year) return false;
  if (filter.month !== 'ALL' && m !== filter.month) return false;
  if (filter.day !== 'ALL' && d !== filter.day) return false;
  return true;
}
