import React, { useState } from 'react';
import {
  X,
  Upload,
  FileText,
  Database,
  CheckCircle2,
  AlertCircle,
  Terminal,
  Table,
  Camera,
  Trash2,
  Plus,
  Edit3,
  Eye,
} from 'lucide-react';
import type { DeviceRecord, LiveReportData, LiveReportItem } from '../types';
import {
  buildLiveReportSummary,
  enrichItem,
  parseCsvReport,
  parseOnyxPdfReport,
  parsePhotoReports,
  type OcrProgressInfo,
} from '../utils/reportImporter';

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  devices: DeviceRecord[];
  onApplyLiveReport: (report: LiveReportData) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  open,
  onClose,
  devices,
  onApplyLiveReport,
}) => {
  const [tab, setTab] = useState<'photo' | 'pdf' | 'mdb'>('photo');
  const [loading, setLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<OcrProgressInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<LiveReportData | null>(null);
  const [rawOcrText, setRawOcrText] = useState<string | null>(null);
  const [showRawOcr, setShowRawOcr] = useState(false);
  const [photoThumbs, setPhotoThumbs] = useState<string[]>([]);

  if (!open) return null;

  const clearPreview = () => {
    photoThumbs.forEach((u) => URL.revokeObjectURL(u));
    setPhotoThumbs([]);
    setPreview(null);
    setRawOcrText(null);
    setShowRawOcr(false);
    setError(null);
    setOcrProgress(null);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    clearPreview();
    setLoading(true);

    try {
      const imageFiles = files.filter((f) => /\.(jpe?g|png|webp|bmp)$/i.test(f.name));
      const pdfFile = files.find((f) => /\.pdf$/i.test(f.name));
      const csvFile = files.find((f) => /\.(csv|txt)$/i.test(f.name));

      if (imageFiles.length > 0) {
        setTab('photo');
        setPhotoThumbs(imageFiles.map((f) => URL.createObjectURL(f)));
        const { report, rawOcrText: raw } = await parsePhotoReports(
          imageFiles,
          devices,
          (prog) => setOcrProgress(prog)
        );
        setPreview(report);
        setRawOcrText(raw);
      } else if (pdfFile) {
        setTab('pdf');
        const parsed = await parseOnyxPdfReport(pdfFile, devices);
        setPreview(parsed);
      } else if (csvFile) {
        setTab('pdf');
        const parsed = await parseCsvReport(csvFile, devices);
        setPreview(parsed);
      } else {
        throw new Error('รองรับไฟล์รูปถ่าย (.jpg, .png, .webp), ไฟล์ .pdf หรือ .csv เท่านั้น');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์ได้');
    } finally {
      setLoading(false);
    }
  };

  const updatePreviewItem = (idx: number, patch: Partial<Pick<LiveReportItem, 'cleanPoint' | 'status' | 'rawDateTime'>>) => {
    if (!preview) return;
    const updatedItems = preview.items.map((item, i) => {
      if (i !== idx) return item;
      const pointStr = patch.cleanPoint !== undefined ? patch.cleanPoint : item.cleanPoint;
      const statusStr = patch.status !== undefined ? patch.status : item.status;
      const dtStr = patch.rawDateTime !== undefined ? patch.rawDateTime : item.rawDateTime;
      return enrichItem(
        {
          id: item.id,
          page: item.page,
          point: pointStr.startsWith('NFN') ? pointStr : `NFN ${pointStr}`,
          description: item.description,
          status: statusStr,
          rawDateTime: dtStr,
        },
        devices
      );
    });
    setPreview(
      buildLiveReportSummary(updatedItems, {
        title: preview.reportTitle,
        reportDateLabel: preview.reportDateLabel,
        source: preview.source,
      })
    );
  };

  const deletePreviewItem = (idx: number) => {
    if (!preview) return;
    const next = preview.items.filter((_, i) => i !== idx);
    setPreview(
      buildLiveReportSummary(next, {
        title: preview.reportTitle,
        reportDateLabel: preview.reportDateLabel,
        source: preview.source,
      })
    );
  };

  const addManualPreviewItem = () => {
    if (!preview) return;
    const newItem = enrichItem(
      {
        id: preview.items.length + 1,
        page: 1,
        point: 'NFN S-DETECTOR/NEW 401-FA-01/A',
        description: 'Manual Entry',
        status: 'Trouble',
        rawDateTime: new Date().toLocaleString('en-US'),
      },
      devices
    );
    setPreview(
      buildLiveReportSummary([...preview.items, newItem], {
        title: preview.reportTitle,
        reportDateLabel: preview.reportDateLabel,
        source: preview.source,
      })
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              อัปเดตข้อมูลระบบ Notifier ONYXWorks
            </h3>
            <p className="text-xs text-slate-500">
              อัปโหลดรูปถ่ายหน้าจอรายงาน (OCR หลายหน้าพร้อมกัน), ไฟล์ PDF / CSV หรือซิงก์ History.mdb
            </p>
          </div>
          <button
            onClick={() => {
              clearPreview();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex gap-2 border-b border-slate-200 shrink-0 overflow-x-auto">
          <button
            onClick={() => setTab('photo')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              tab === 'photo'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            อัปโหลดรูปถ่ายรายงาน (OCR)
          </button>
          <button
            onClick={() => setTab('pdf')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              tab === 'pdf'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            อัปโหลด PDF Report / CSV
          </button>
          <button
            onClick={() => setTab('mdb')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              tab === 'mdb'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            ซิงก์ History.mdb
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {tab === 'photo' && (
            <>
              <label className="block border-2 border-dashed border-blue-300 hover:border-blue-500 rounded-xl p-5 text-center cursor-pointer bg-blue-50/30 hover:bg-blue-50/60 transition">
                <input
                  type="file"
                  accept="image/*,.jpg,.jpeg,.png,.webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <Camera className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-xs font-bold text-slate-800">
                  เลือกรูปถ่ายรายงาน <span className="text-blue-700">ACKED EVENT REPORT (.jpg / .png)</span> ได้พร้อมกันหลายรูป
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  ระบบจะปรับความคมชัดลดแสงสะท้อนจอ + อ่านข้อความ OCR อัตโนมัติในเบราว์เซอร์ และให้ตรวจสอบ/แก้ไขก่อนนำขึ้น Dashboard
                </p>
              </label>

              {/* Selected Photo Thumbnails */}
              {photoThumbs.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {photoThumbs.map((src, i) => (
                    <div key={src} className="relative shrink-0">
                      <img
                        src={src}
                        alt={`Page ${i + 1}`}
                        className="w-16 h-12 object-cover rounded-lg border border-slate-200"
                      />
                      <span className="absolute bottom-0.5 right-0.5 px-1 bg-slate-900/75 text-white text-[9px] rounded font-mono-num">
                        P{i + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Live OCR Progress Bar */}
              {loading && ocrProgress && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-900">
                    <span>{ocrProgress.stage}</span>
                    <span className="font-mono-num">{ocrProgress.percent}%</span>
                  </div>
                  <div className="h-2 bg-blue-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all duration-200"
                      style={{ width: `${ocrProgress.percent}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-blue-800/80 truncate">
                    ไฟล์: {ocrProgress.fileName}
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'pdf' && (
            <>
              <label className="block border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-xl p-6 text-center cursor-pointer bg-slate-50/70 hover:bg-blue-50/30 transition">
                <input
                  type="file"
                  accept=".pdf,.csv,.txt"
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-xs font-bold text-slate-800">
                  คลิกเลือกไฟล์ <span className="text-blue-700">ACKED EVENT REPORT (.pdf)</span> หรือ{' '}
                  <span className="text-blue-700">.csv</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  ความแม่นยำ 100% — แยก Point, Status, Date/Time และจับคู่อาคาร/แปลนให้อัตโนมัติทันที
                </p>
              </label>
              {loading && (
                <div className="text-xs text-blue-700 font-semibold text-center py-2">
                  กำลังอ่านและวิเคราะห์ไฟล์รายงาน...
                </div>
              )}
            </>
          )}

          {tab === 'mdb' && (
            <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-950">
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <Table className="w-4 h-4 text-blue-600" />
                  วิธีดึงข้อมูล History.mdb ล่าสุดแบบปลอดภัย 100% (Read-Only)
                </div>
                <p className="text-[11px] text-blue-900/90">
                  โปรแกรม ONYXWorks เขียนประวัติทุกเหตุการณ์ไว้ที่{' '}
                  <code className="bg-white/80 px-1 py-0.5 rounded font-mono-num">
                    C:\Facilities Monitoring\Data\Workstation\History.mdb
                  </code>{' '}
                  (ไม่มีรหัสผ่าน) สคริปต์ของเราเปิดอ่านแบบ <strong>Mode=Read</strong> เท่านั้น จึงไม่รบกวนระบบแจ้งเตือนเพลิงไหม้
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-slate-600" />
                  คำสั่งซิงก์ข้อมูลใหม่เข้า Dashboard (รันในโฟลเดอร์ ksp-fire-dashboard):
                </div>
                <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono-num overflow-x-auto">
{`powershell -ExecutionPolicy Bypass -File ./scripts/sync-history-mdb.ps1 \\
  -MdbPath "\\\\ONYXWORKS-PC\\Workstation\\History.mdb"`}
                </pre>
              </div>
              <p className="text-[11px] text-slate-500">
                หลังจากรันคำสั่งนี้แล้ว ให้กดรีเฟรชหน้าเว็บ ข้อมูล Analytics, อุปกรณ์ 860+ จุด และ Event History Log ทั้งหมดจะอัปเดตเป็นปัจจุบันทันทีครับ
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Editable Preview before applying */}
          {preview && tab !== 'mdb' && (
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-950 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  อ่านพบ {preview.totalActiveAcked} รายการ • {preview.source} (วันที่{' '}
                  <span className="font-mono-num">{preview.reportDateLabel}</span>)
                </div>
                <div className="flex items-center gap-1.5">
                  {rawOcrText && (
                    <button
                      onClick={() => setShowRawOcr((v) => !v)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-emerald-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="w-3 h-3" />
                      {showRawOcr ? 'ซ่อนข้อความ OCR ดิบ' : 'ดูข้อความ OCR ดิบ'}
                    </button>
                  )}
                  <button
                    onClick={addManualPreviewItem}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-emerald-200 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Plus className="w-3 h-3" />
                    เพิ่มรายการ
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center font-mono-num">
                <div className="bg-white rounded-lg p-2 border border-emerald-200">
                  <div className="text-[10px] text-slate-500">ทั้งหมด</div>
                  <div className="text-sm font-bold text-slate-900">{preview.totalActiveAcked}</div>
                </div>
                <div className="bg-white rounded-lg p-2 border border-red-200">
                  <div className="text-[10px] text-red-600">Fire</div>
                  <div className="text-sm font-bold text-red-700">
                    {preview.workstationCounters.fire}
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2 border border-amber-200">
                  <div className="text-[10px] text-amber-700">Trouble</div>
                  <div className="text-sm font-bold text-amber-800">
                    {preview.workstationCounters.trouble}
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2 border border-blue-200">
                  <div className="text-[10px] text-blue-700">Disabled</div>
                  <div className="text-sm font-bold text-blue-800">
                    {preview.workstationCounters.disabled}
                  </div>
                </div>
              </div>

              {showRawOcr && rawOcrText && (
                <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-200 text-[10px] font-mono-num max-h-36 overflow-auto whitespace-pre-wrap">
                  {rawOcrText}
                </pre>
              )}

              {/* Editable Review Table */}
              <div className="bg-white border border-emerald-200 rounded-lg overflow-hidden">
                <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
                  <span className="flex items-center gap-1 font-semibold">
                    <Edit3 className="w-3 h-3 text-blue-600" />
                    ตรวจสอบ / แก้ไขคำผิดจาก OCR ก่อนกดนำขึ้น Dashboard:
                  </span>
                  <span className="font-mono-num">{preview.items.length} แถว</span>
                </div>
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                  {preview.items.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="p-2 grid grid-cols-12 gap-1.5 items-center text-[11px]"
                    >
                      <span className="col-span-1 font-mono-num text-slate-400 text-center">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={item.cleanPoint}
                        onChange={(e) => updatePreviewItem(idx, { cleanPoint: e.target.value })}
                        className="col-span-5 px-2 py-1 rounded border border-slate-200 font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={item.status}
                        onChange={(e) => updatePreviewItem(idx, { status: e.target.value })}
                        className="col-span-3 px-2 py-1 rounded border border-slate-200 text-slate-700 focus:border-blue-500 focus:outline-none"
                      />
                      <span
                        className="col-span-2 truncate text-[10px] font-medium text-slate-500 px-1"
                        title={item.screen}
                      >
                        {item.building}
                      </span>
                      <button
                        onClick={() => deletePreviewItem(idx)}
                        className="col-span-1 p-1 text-slate-400 hover:text-red-600 flex justify-center"
                        title="ลบแถวนี้"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={clearPreview}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white border border-transparent hover:border-slate-200"
                >
                  ล้างข้อมูล
                </button>
                <button
                  onClick={() => {
                    onApplyLiveReport(preview);
                    clearPreview();
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                >
                  นำข้อมูล {preview.totalActiveAcked} รายการขึ้นแสดงบน Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
