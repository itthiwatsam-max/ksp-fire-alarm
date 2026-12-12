import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import type { DeviceRecord, LiveReportData, LiveReportItem } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const CODE_FALLBACK: Record<string, { node: string; screen: string }> = {
  '100-FA-01': { node: 'N003', screen: 'KSP\\MILLING HOUSE' },
  '200-FA-01': { node: 'N005', screen: 'KSP\\EVAPORATION HOUSE\\EVA 1 FL' },
  '200-FA-02': { node: 'N005', screen: 'KSP\\EVAPORATION HOUSE\\EVA 2 FL' },
  '200-FA-03': { node: 'N005', screen: 'KSP\\EVAPORATION HOUSE\\EVA 4 FL' },
  '300-FA-01': { node: 'N005', screen: 'KSP\\BOILING HOUSE\\BOILING 1 FL' },
  '300-FA-02': { node: 'N005', screen: 'KSP\\BOILING HOUSE\\BOILING 3 FL' },
  '302-FA-01': { node: 'N005', screen: 'KSP\\PROCESS COOLING TOWER' },
  '304/FA/01': { node: 'N001', screen: 'KSP\\RAW SUGAR SILO 1' },
  '305/FA/02': { node: 'N001', screen: 'KSP\\RAW SUGAR SILO 2' },
  '401-FA-01/A': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 2 FL' },
  '401-FA-01/B': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 2 FL' },
  '401-FA-02/A': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 3 FL' },
  '401-FA-02/B': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 4 FL' },
  '401-FA-03': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 5 FL' },
  '401-FA-04/A': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - R FL' },
  '401-FA-04/B': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 7 FL' },
  '402-FA-01': { node: 'N001', screen: 'KSP\\WAREHOUSE BUILDING\\WAREHOUSE AREA' },
  '402-FA-02': { node: 'N001', screen: 'KSP\\WAREHOUSE BUILDING\\WAREHOUSE AREA' },
  '453-FA-01': { node: 'N005', screen: 'KSP\\LPG STATION' },
  '500-FA-01': { node: 'N003', screen: 'KSP\\BOILER HOUSE\\BOILER 4-6 FL' },
  '505-FA-01': { node: 'N003', screen: 'KSP\\BAGASSE YARD' },
  '601-FA-01': { node: 'N003', screen: 'KSP\\POWER PLANT\\POWER PLANT 1' },
  '601-FA-02': { node: 'N003', screen: 'KSP\\TG HOUSE\\TG HOUSE 1' },
  '701-FA-01': { node: 'N003', screen: 'KSP\\WATER TR' },
  '803-FA-01': { node: 'N003', screen: 'KSP\\WORKSHOP' },
  '805-FA-01': { node: 'N001', screen: 'KSP\\ENGINEER BUIDING \\2 ND FLOOR' },
  '807-FA-01': { node: 'N001', screen: 'KSP\\SPARE PART' },
  '810-FA-01': { node: 'N001', screen: 'KSP\\STAFF CANTEEN' },
  '811-FA-01': { node: 'N001', screen: 'KSP\\LOCKER' },
  '900-FA-01': { node: 'N005', screen: 'KSP\\FIRE PUMP ROOM' },
};

function normPoint(s: string): string {
  return s.replace(/^NFN\s+/i, '').replace(/\s+/g, ' ').trim().toUpperCase();
}

function inferCategory(point: string): string {
  const p = point.toUpperCase();
  if (p.includes('BEAM-D')) return 'Beam Detector';
  if (p.includes('S-DETECTOR') || /\/?[1-8G]ZD/.test(p)) return 'Smoke Detector';
  if (p.includes('MANUAL') || p.includes('ZM')) return 'Manual Pull Station';
  if (p.includes('GAS')) return 'Gas Detector';
  if (p.includes('STROBE')) return 'Strobe Light';
  if (p.includes('SPEAKER')) return 'Speaker / Audio';
  if (p.includes('PSU') || p.includes('PWR')) return 'Power Supply (PSU)';
  if (p.includes('SUPERVISORY') || p.includes('SHUT OFF')) return 'Supervisory / Control';
  if (p.includes('CONVEYOR')) return 'Flow / Conveyor Monitor';
  if (p.includes('BUZZER') || p.includes('ANNUN')) return 'Control Panel / Annunciator';
  return 'Fire Alarm Device';
}

function classifyStatus(status: string): 'Fire' | 'Supervisory' | 'Trouble' | 'Disabled' {
  const s = status.toLowerCase();
  if (s.includes('fire') || (s.includes('alarm') && !s.includes('trouble') && !s.includes('disabled'))) {
    return 'Fire';
  }
  if (s.includes('disab')) return 'Disabled';
  if (s.includes('supervisory') && !s.includes('trouble')) return 'Supervisory';
  return 'Trouble';
}

function refineScreen(point: string, baseScreen: string): string {
  const p = point.toUpperCase();
  if (baseScreen.startsWith('KSP\\REFINERY')) {
    if (p.includes('/1ZM') || p.includes('/1ZD')) return 'KSP\\REFINERY\\REFI - 1 FL';
    if (p.includes('/2ZD') || p.includes('/2ZM')) return 'KSP\\REFINERY\\REFI - 2 FL';
    if (p.includes('/3ZD')) return 'KSP\\REFINERY\\REFI - 3 FL';
    if (p.includes('/4ZD')) return 'KSP\\REFINERY\\REFI - 4 FL';
    if (p.includes('/5ZD') || p.includes('/5ZS')) return 'KSP\\REFINERY\\REFI - 5 FL';
    if (p.includes('/8ZD')) return 'KSP\\REFINERY\\REFI - R FL';
    if (p.includes('STAIR7')) return 'KSP\\REFINERY\\REFI - 7 FL';
    if (p.includes('STAIR4')) return 'KSP\\REFINERY\\REFI - 4 FL';
    if (p.includes('STAIR3')) return 'KSP\\REFINERY\\REFI - 3 FL';
    if (p.includes('STAIR1')) return 'KSP\\REFINERY\\REFI - 1 FL';
  }
  if (baseScreen.startsWith('KSP\\BOILING HOUSE')) {
    if (p.includes('/2ZS')) return 'KSP\\BOILING HOUSE\\BOILING 2 FL';
    if (p.includes('/3ZD')) return 'KSP\\BOILING HOUSE\\BOILING 3 FL';
    if (p.includes('/1ZD') || p.includes('STAIR')) return 'KSP\\BOILING HOUSE\\BOILING 1 FL';
  }
  if (baseScreen.startsWith('KSP\\BOILER HOUSE')) {
    if (p.includes('5ZM1')) return 'KSP\\BOILER HOUSE\\BOILER 4-6 FL';
    if (p.includes('SPEAKER1')) return 'KSP\\BOILER HOUSE\\BOILER 1 FL';
  }
  return baseScreen;
}

function toIsoDateTime(raw: string): string {
  const d = new Date(raw);
  if (!Number.isNaN(d.getTime())) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
  return new Date().toISOString().slice(0, 19);
}

export function enrichItem(
  raw: { id: number; page: number; point: string; description: string; status: string; rawDateTime: string },
  devices: DeviceRecord[]
): LiveReportItem {
  const cleanUpper = normPoint(raw.point);
  const codeMatch = cleanUpper.match(/(\d{3}[-/]FA[-/]\d{2}(?:\/[AB])?)/);
  const equipmentCode = codeMatch ? codeMatch[1] : 'PANEL';

  const matched =
    devices.find((d) => normPoint(d.pointAlias || '') === cleanUpper) ||
    devices.find(
      (d) =>
        normPoint(d.pointAlias || '').replace(/\s+ZONE\s+Z\d+$/i, '') ===
        cleanUpper.replace(/\s+ZONE\s+Z\d+$/i, '')
    );

  const fallback = CODE_FALLBACK[equipmentCode];
  const nodeAddress = matched?.nodeAddress || fallback?.node || 'N001';
  let screen = matched?.screen || fallback?.screen || 'KSP\\SYSTEM PANEL';
  if (screen && screen !== 'KSP\\SYSTEM PANEL') {
    screen = refineScreen(raw.point, screen);
  }
  const building = (screen.split('\\')[1] || 'SYSTEM PANEL').trim().replace('ENGINEER BUIDING', 'ENGINEER BUILDING');

  return {
    id: raw.id,
    page: raw.page,
    point: raw.point,
    cleanPoint: raw.point.replace(/^NFN\s+/i, '').trim(),
    description: raw.description || 'None',
    status: raw.status,
    statusClass: classifyStatus(raw.status),
    dateTime: toIsoDateTime(raw.rawDateTime),
    rawDateTime: raw.rawDateTime,
    nodeAddress,
    pointAddress: matched?.pointAddress || '—',
    pointType: matched?.pointType || inferCategory(raw.point),
    deviceCategory: inferCategory(raw.point),
    equipmentCode,
    screen,
    building,
    historicalCount: matched?.totalEvents || 0,
  };
}

export function buildLiveReportSummary(
  items: LiveReportItem[],
  meta: { title: string; reportDateLabel: string; source: string }
): LiveReportData {
  const fire = items.filter((i) => i.statusClass === 'Fire').length;
  const supervisory = items.filter((i) => i.statusClass === 'Supervisory').length;
  const trouble = items.filter((i) => i.statusClass === 'Trouble').length;
  const disabled = items.filter((i) => i.statusClass === 'Disabled').length;

  return {
    reportTitle: meta.title,
    reportDate: toIsoDateTime(meta.reportDateLabel).slice(0, 10),
    reportDateLabel: meta.reportDateLabel,
    source: meta.source,
    workstationCounters: {
      fire,
      coAlarm: 0,
      security: 0,
      supervisory,
      trouble,
      disabled,
      preAlarm: 0,
      other: 0,
      advise: 0,
      background: 0,
    },
    totalActiveAcked: items.length,
    items: items.map((it, idx) => ({ ...it, id: idx + 1 })),
  };
}

// ---------- PDF PARSER ----------
export async function parseOnyxPdfReport(
  file: File,
  devices: DeviceRecord[]
): Promise<LiveReportData> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

  let reportDateLabel = new Date().toLocaleDateString('en-US');
  const parsed: LiveReportItem[] = [];
  let counter = 1;

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const textContent = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const y = Math.round(item.transform[5]);
      if (lastY !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine += (currentLine ? ' ' : '') + item.str;
      }
      lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());

    const fullPageText = lines.join('\n');
    const dateMatch = fullPageText.match(/Report\s+Date:\s*([0-9/.-]+)/i);
    if (dateMatch) reportDateLabel = dateMatch[1];

    const blockRegex =
      /Point:\s*(.+?)\nDescription:\s*(.+?)\nStatus:\s*(.+?)\nDate\/Time:\s*(.+?)(?=\n|$)/gi;
    let m: RegExpExecArray | null;
    while ((m = blockRegex.exec(fullPageText)) !== null) {
      parsed.push(
        enrichItem(
          {
            id: counter++,
            page: p,
            point: m[1].trim(),
            description: m[2].trim(),
            status: m[3].trim(),
            rawDateTime: m[4].trim(),
          },
          devices
        )
      );
    }
  }

  if (parsed.length === 0) {
    throw new Error('ไม่พบรูปแบบข้อมูล "Point / Description / Status / Date/Time" ในไฟล์ PDF นี้');
  }

  return buildLiveReportSummary(parsed, {
    title: 'ACKED EVENT REPORT (Imported PDF)',
    reportDateLabel,
    source: `${file.name} (${pdf.numPages} Pages)`,
  });
}

// ---------- CSV PARSER ----------
export async function parseCsvReport(
  file: File,
  devices: DeviceRecord[]
): Promise<LiveReportData> {
  const text = await file.text();
  const rows = text
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean);

  if (rows.length < 2) {
    throw new Error('ไฟล์ CSV ไม่มีข้อมูลเพียงพอ');
  }

  const headers = rows[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim().toLowerCase());
  const idxPoint = headers.findIndex((h) => h.includes('point') || h.includes('alias'));
  const idxStatus = headers.findIndex((h) => h.includes('status') || h.includes('event'));
  const idxDesc = headers.findIndex((h) => h.includes('desc'));
  const idxTime = headers.findIndex((h) => h.includes('time') || h.includes('date'));

  if (idxPoint === -1 || idxStatus === -1) {
    throw new Error('ไฟล์ CSV ต้องมีคอลัมน์ Point/Alias และ Status/Event');
  }

  const items: LiveReportItem[] = [];
  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
    const point = cols[idxPoint] || '';
    const status = cols[idxStatus] || '';
    if (!point || !status) continue;
    items.push(
      enrichItem(
        {
          id: i,
          page: 1,
          point,
          description: idxDesc >= 0 ? cols[idxDesc] || 'None' : 'None',
          status,
          rawDateTime:
            idxTime >= 0
              ? cols[idxTime] || new Date().toLocaleString('en-US')
              : new Date().toLocaleString('en-US'),
        },
        devices
      )
    );
  }

  return buildLiveReportSummary(items, {
    title: 'IMPORTED CSV STATUS REPORT',
    reportDateLabel: new Date().toLocaleDateString('en-US'),
    source: file.name,
  });
}

// ---------- PHOTO OCR PARSER (Tesseract.js + Canvas Pre-processing) ----------
function cleanOcrPoint(raw: string): string {
  return raw
    .replace(/[|_~`]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^(?:I?NFN|NPN|MFN|WFN|HEN|BE)\s+/i, 'NFN ')
    .replace(/\b(\d{3})[-/]FA[-/]([O0-9]{2})/gi, (_, a, b) => `${a}-FA-${b.replace(/O/gi, '0')}`)
    .replace(/\bZone\s+[Z27]([O0-9]{2,3})/gi, (_, z) => `Zone Z${z.replace(/O/gi, '0')}`)
    .replace(/\b([1-8])Z([DM])([O0-9]{2})\b/gi, (_, f, t, n) => `${f}Z${t.toUpperCase()}${n.replace(/O/gi, '0')}`)
    .replace(/\bS[- ]?DETECTOR/gi, 'S-DETECTOR')
    .trim();
}

function cleanOcrStatus(raw: string): string {
  const s = raw.replace(/[|_~`]+/g, ' ').replace(/\s+/g, ' ').trim();
  const low = s.toLowerCase();
  if (low.includes('disab') || low.includes('dlsab')) return 'Device Disabled';
  if (low.includes('buzzer')) return 'Trouble - Buzzer Supervisory';
  if (low.includes('no answer') || low.includes('annun')) return 'Trouble - Annun 3 No Answer';
  if (low.includes('no response') || low.includes('resp')) return 'Trouble - No Response';
  if (low.includes('open circuit') || low.includes('open c')) return 'Trouble - Open Circuit';
  if (low.includes('short circuit')) return 'Trouble - Short Circuit';
  if (low.includes('ground fault')) return 'Trouble - Ground Fault';
  if (low.includes('fire')) return 'Fire Alarm';
  if (low.includes('supervisory') && !low.includes('trouble')) return 'Supervisory Alarm';
  if (low.includes('troub') || low.includes('tr0ub')) return 'Trouble';
  return s || 'Trouble';
}

function cleanOcrDateTime(raw: string): string {
  const m = raw.match(/(\d{1,2}\/\d{1,2}\/\d{2,4}\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?)/i);
  if (m) return m[1].replace(/\s+/g, ' ').trim();
  return raw.trim() || new Date().toLocaleString('en-US');
}

async function preprocessPhotoForOcr(file: File): Promise<string> {
  const imgUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`ไม่สามารถเปิดไฟล์รูปภาพ ${file.name}`));
      el.src = imgUrl;
    });

    // Scale to optimal OCR resolution (~1800px max width)
    const maxW = 1900;
    const minW = 1300;
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (w > maxW) {
      h = Math.round((h * maxW) / w);
      w = maxW;
    } else if (w < minW && w > 0) {
      h = Math.round((h * minW) / w);
      w = minW;
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return imgUrl;

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Local row-wise brightness normalization (compensates for uneven LCD monitor lighting top-to-bottom)
    const rowBg = new Float32Array(h);
    for (let y = 0; y < h; y++) {
      let sum = 0;
      let cnt = 0;
      const rowStart = y * w * 4;
      for (let x = 0; x < w; x += 4) {
        const i = rowStart + x * 4;
        const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        if (g > 90) {
          sum += g;
          cnt++;
        }
      }
      rowBg[y] = cnt > 10 ? sum / cnt : 180;
    }

    for (let y = 0; y < h; y++) {
      const bg = Math.max(100, rowBg[y]);
      const rowStart = y * w * 4;
      for (let x = 0; x < w; x++) {
        const i = rowStart + x * 4;
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        // Normalize relative to local row background so darker bottom areas stay crisp
        let norm = (gray / bg) * 245;
        // Boost dark ink vs bright paper
        norm = norm < 175 ? (norm / 175) * 140 : 140 + ((norm - 175) / 80) * 115;
        const val = Math.max(0, Math.min(255, Math.round(norm)));
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

function parseOcrTextBlocks(
  rawText: string,
  pageNum: number
): { reportDate?: string; entries: Array<{ page: number; point: string; description: string; status: string; rawDateTime: string }> } {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1);

  let reportDate: string | undefined;
  for (const line of lines.slice(0, 10)) {
    const dm = line.match(/Report\s*Date[:;\s]+(\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})/i);
    if (dm) {
      reportDate = dm[1];
      break;
    }
  }

  const entries: Array<{
    page: number;
    point: string;
    description: string;
    status: string;
    rawDateTime: string;
  }> = [];

  let current: {
    point: string;
    description: string;
    status: string;
    rawDateTime: string;
  } | null = null;

  const flush = () => {
    if (current && current.point.length >= 3) {
      entries.push({
        page: pageNum,
        point: cleanOcrPoint(current.point),
        description: current.description || 'None',
        status: cleanOcrStatus(current.status),
        rawDateTime: cleanOcrDateTime(current.rawDateTime),
      });
    }
    current = null;
  };

  for (const line of lines) {
    // Match Point: line (tolerant to OCR errors like P0int / Pomt / Polnt)
    const ptMatch = line.match(/^(?:P[o0i1l][il1rn]{1,2}t|Point)\s*[:;.]\s*(.+)$/i);
    if (ptMatch) {
      flush();
      current = { point: ptMatch[1].trim(), description: 'None', status: '', rawDateTime: '' };
      continue;
    }

    // Fallback 1: line directly starts with NFN / INFN / NPN if "Point:" label was clipped
    const nfnDirect = line.match(/^((?:I?NFN|NPN|MFN)\s+[A-Z0-9].{4,})$/i);
    if (nfnDirect && (!current || current.status !== '')) {
      flush();
      current = { point: nfnDirect[1].trim(), description: 'None', status: '', rawDateTime: '' };
      continue;
    }

    // Fallback 2: line contains a KSP equipment code (e.g., 300-FA-02, 401-FA-01, 900-FA-01) when starting a new block
    if (/\b\d{3}[-/]FA[-/][O0-9]{2}/i.test(line) && (!current || current.status !== '') && !/^Desc/i.test(line)) {
      flush();
      const cleanedLine = line.replace(/^[^A-Za-z0-9]+/, '').trim();
      current = { point: `NFN ${cleanedLine}`, description: 'None', status: '', rawDateTime: '' };
      continue;
    }

    if (!current) continue;

    const descMatch = line.match(/^Desc\w*\s*[:;.]\s*(.*)$/i);
    if (descMatch) {
      current.description = descMatch[1].trim() || 'None';
      continue;
    }

    const stMatch = line.match(/^Stat\w*\s*[:;.]\s*(.+)$/i);
    if (stMatch) {
      current.status = stMatch[1].trim();
      continue;
    }

    const dtMatch = line.match(/^Date\s*[/\\|]\s*T[il1]me\s*[:;.]\s*(.+)$/i);
    if (dtMatch) {
      current.rawDateTime = dtMatch[1].trim();
      continue;
    }

    // Fallback detection if Status or Date/Time label got slightly garbled
    if (!current.status && /(device\s*disab|troub|fire\s*alarm|supervisory)/i.test(line)) {
      current.status = line;
      continue;
    }
    if (!current.rawDateTime && /\d{1,2}\/\d{1,2}\/\d{2,4}\s+\d{1,2}:\d{2}/.test(line)) {
      current.rawDateTime = line;
      continue;
    }
  }
  flush();

  return { reportDate, entries };
}

export interface OcrProgressInfo {
  currentFile: number;
  totalFiles: number;
  fileName: string;
  stage: string;
  percent: number;
}

export async function parsePhotoReports(
  files: File[],
  devices: DeviceRecord[],
  onProgress?: (info: OcrProgressInfo) => void
): Promise<{ report: LiveReportData; rawOcrText: string }> {
  if (files.length === 0) {
    throw new Error('กรุณาเลือกรูปภาพอย่างน้อย 1 รูป');
  }

  let activeFileIdx = 0;
  let activeFileName = files[0].name;

  onProgress?.({
    currentFile: 1,
    totalFiles: files.length,
    fileName: activeFileName,
    stage: 'กำลังโหลดระบบ OCR (ครั้งแรกใช้เวลา ~5 วินาที)...',
    percent: 5,
  });

  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text') {
        const fileFraction = (activeFileIdx + m.progress) / files.length;
        onProgress?.({
          currentFile: activeFileIdx + 1,
          totalFiles: files.length,
          fileName: activeFileName,
          stage: `กำลังอ่านข้อความจากรูปที่ ${activeFileIdx + 1}/${files.length}`,
          percent: Math.round(10 + fileFraction * 88),
        });
      }
    },
  });

  const allItems: LiveReportItem[] = [];
  const rawPages: string[] = [];
  let detectedDate = new Date().toLocaleDateString('en-US');
  let counter = 1;

  try {
    for (let i = 0; i < files.length; i++) {
      activeFileIdx = i;
      activeFileName = files[i].name;
      onProgress?.({
        currentFile: i + 1,
        totalFiles: files.length,
        fileName: activeFileName,
        stage: `กำลังปรับความคมชัดรูปที่ ${i + 1}/${files.length}...`,
        percent: Math.round(10 + (i / files.length) * 88),
      });

      const processedDataUrl = await preprocessPhotoForOcr(files[i]);
      const {
        data: { text },
      } = await worker.recognize(processedDataUrl);

      rawPages.push(`--- Image ${i + 1}: ${files[i].name} ---\n${text}`);
      const parsed = parseOcrTextBlocks(text, i + 1);
      if (parsed.reportDate) detectedDate = parsed.reportDate;

      for (const entry of parsed.entries) {
        allItems.push(
          enrichItem(
            {
              id: counter++,
              page: entry.page,
              point: entry.point,
              description: entry.description,
              status: entry.status,
              rawDateTime: entry.rawDateTime,
            },
            devices
          )
        );
      }
    }
  } finally {
    await worker.terminate();
  }

  onProgress?.({
    currentFile: files.length,
    totalFiles: files.length,
    fileName: activeFileName,
    stage: 'วิเคราะห์เสร็จสิ้น',
    percent: 100,
  });

  if (allItems.length === 0) {
    throw new Error(
      'อ่านข้อความจากรูปถ่ายแล้วแต่ยังไม่พบรายการรูปแบบ "Point / Status / Date/Time" — แนะนำให้ถ่ายหน้าจอตรงๆ ชัดๆ หรืออัปโหลดไฟล์ PDF ต้นฉบับครับ'
    );
  }

  const report = buildLiveReportSummary(allItems, {
    title: 'ACKED EVENT REPORT (Photo OCR)',
    reportDateLabel: detectedDate,
    source:
      files.length === 1
        ? `Photo OCR: ${files[0].name}`
        : `Photo OCR (${files.length} รูปถ่าย)`,
  });

  return { report, rawOcrText: rawPages.join('\n\n') };
}
