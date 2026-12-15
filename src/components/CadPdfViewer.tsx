import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
  Download,
  ExternalLink,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { OldFactoryDrawing } from '../data/oldFactoryData';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface CadPdfViewerProps {
  drawing: OldFactoryDrawing;
  compact?: boolean;
}

const PdfCanvasRenderer: React.FC<{
  pdfUrl: string;
  zoom: number;
  maxCssWidth?: number;
}> = ({ pdfUrl, zoom, maxCssWidth }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;

    async function render() {
      setLoading(true);
      setError(null);
      try {
        loadingTask = pdfjsLib.getDocument(pdfUrl);
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        const page = await pdf.getPage(1);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        // Render at high crispness (target ~1600px at 100% zoom, scales up cleanly with zoom)
        const targetDisplayWidth = (maxCssWidth || 980) * zoom;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rawScale = (targetDisplayWidth / baseViewport.width) * dpr;
        // Guard max canvas dimension so mobile/desktop browsers stay snappy
        const maxScale = Math.min(4.2, 4096 / Math.max(baseViewport.width, baseViewport.height));
        const renderScale = Math.min(Math.max(rawScale, 1.2), maxScale);

        const viewport = page.getViewport({ scale: renderScale });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.round(targetDisplayWidth)}px`;
        canvas.style.height = `${Math.round((targetDisplayWidth * baseViewport.height) / baseViewport.width)}px`;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({ canvas, canvasContext: ctx, viewport });
        await renderTask.promise;
        if (!cancelled) setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดแบบแปลน PDF ได้');
          setLoading(false);
        }
      }
    }

    void render();
    return () => {
      cancelled = true;
      try {
        renderTask?.cancel();
        void loadingTask?.destroy();
      } catch {
        // ignore cleanup
      }
    };
  }, [pdfUrl, zoom, maxCssWidth]);

  return (
    <div className="relative inline-block bg-white rounded-lg border border-slate-300 shadow-sm">
      {loading && (
        <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-[1px] flex items-center justify-center rounded-lg min-h-[260px]">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-white px-3 py-2 rounded-lg border border-indigo-200 shadow-xs">
            <Loader2 className="w-4 h-4 animate-spin" />
            กำลังเรนเดอร์แบบ CAD ความละเอียดสูง...
          </div>
        </div>
      )}
      {error && (
        <div className="p-8 text-center text-xs text-red-700 flex flex-col items-center gap-2">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <span>{error}</span>
        </div>
      )}
      <canvas ref={canvasRef} className="block rounded-lg" />
    </div>
  );
};

export const CadPdfViewer: React.FC<CadPdfViewerProps> = ({ drawing, compact = false }) => {
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [fsZoom, setFsZoom] = useState(1.25);

  useEffect(() => {
    setZoom(1);
  }, [drawing.id]);

  return (
    <>
      <div className="bg-white border-2 border-slate-300 rounded-xl overflow-hidden shadow-xs">
        {/* Toolbar */}
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-600 text-white">
                {drawing.drawingNo}
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {drawing.titleTh}
              </h4>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {drawing.titleEn} • {drawing.scope} • แบบลงวันที่ {drawing.date}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            <button
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
              title="ย่อ"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono-num text-xs font-bold text-slate-700 w-11 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(2.75, Number((z + 0.25).toFixed(2))))}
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
            <button
              onClick={() => {
                setFsZoom(1.3);
                setFullscreen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold transition"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              เต็มจอ
            </button>
            <a
              href={drawing.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" />
              PDF
            </a>
          </div>
        </div>

        {/* CAD Symbol Legend matching the actual drawings */}
        <div className="px-4 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1 font-semibold">
            <span className="px-1 py-0.2 rounded border border-red-600 text-red-700 font-mono-num text-[10px] font-bold">
              FCP
            </span>
            Fire Alarm Control Panel
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <span className="w-4 h-4 rounded-full border border-red-600 text-red-700 font-mono-num text-[9px] font-bold inline-flex items-center justify-center">
              S
            </span>
            Smoke Detector
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <span className="w-4 h-4 rounded border border-red-600 text-red-700 font-mono-num text-[9px] font-bold inline-flex items-center justify-center">
              M
            </span>
            Manual Pull Station
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <span className="w-4 h-4 rounded-full border border-red-600 text-red-700 font-mono-num text-[9px] font-bold inline-flex items-center justify-center">
              B
            </span>
            Alarm Bell 6&quot;
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <span className="w-4 h-4 rounded border border-red-600 text-red-700 font-mono-num text-[9px] font-bold inline-flex items-center justify-center">
              H
            </span>
            Horn w/Strobe
          </span>
          <span className="ml-auto text-[10px] text-slate-400 hidden md:inline">
            วิศวกรไฟฟ้า: {drawing.engineer}
          </span>
        </div>

        {/* Vector CAD Viewport */}
        <div
          className={`overflow-auto bg-slate-100 p-3 flex justify-center items-start ${
            compact ? 'min-h-[420px] max-h-[560px]' : 'min-h-[480px] max-h-[650px]'
          }`}
        >
          <PdfCanvasRenderer pdfUrl={drawing.pdfUrl} zoom={zoom} maxCssWidth={compact ? 820 : 1020} />
        </div>

        {/* Highlights Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap gap-2">
          {drawing.highlights.map((h) => (
            <span
              key={h}
              className="text-[11px] bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-md"
            >
              • {h}
            </span>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex flex-col">
          <div className="px-5 py-3 bg-slate-900 border-b border-slate-800 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-indigo-600">
                {drawing.drawingNo}
              </span>
              <span className="text-sm font-bold truncate">{drawing.titleTh}</span>
              <span className="text-xs text-slate-400 hidden sm:inline">({drawing.titleEn})</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFsZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700"
                title="ย่อ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono-num text-xs font-bold w-12 text-center">
                {Math.round(fsZoom * 100)}%
              </span>
              <button
                onClick={() => setFsZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700"
                title="ขยาย"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <a
                href={drawing.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                เปิด PDF แท็บใหม่
              </a>
              <button
                onClick={() => setFullscreen(false)}
                className="p-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white"
                title="ปิดเต็มจอ"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-6 flex justify-center items-start">
            <PdfCanvasRenderer pdfUrl={drawing.pdfUrl} zoom={fsZoom} maxCssWidth={1240} />
          </div>
        </div>
      )}
    </>
  );
};
