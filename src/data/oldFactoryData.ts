export interface OldFactoryPanelInfo {
  id: 'milling2' | 'factory2';
  nameTh: string;
  nameEn: string;
  model: string;
  acInputVac: number;
  batteryVdc: number;
  crossSignalTarget: string;
  functionTest: {
    fireAlarm: 'Pass' | 'Fail';
    acknowledge: 'Pass' | 'Fail';
    reset: 'Pass' | 'Fail';
    indicator: 'Pass' | 'Fail';
    test: 'Pass' | 'Fail';
  };
  summary: {
    description: string;
    category: 'FCP' | 'Battery' | 'Smoke Detector' | 'Manual Station' | 'Alarm Bell / Strobe';
    total: number;
    pass: number;
    fail: number;
    remark: string;
  }[];
  zones: {
    zone: string;
    location: string;
    devicesSummary: string;
  }[];
}

export interface OldFactoryTestPoint {
  id: string;
  panelId: 'milling2' | 'factory2';
  panelName: string;
  itemNo: string;
  zoneGroup: string;
  building: string;
  location: string;
  detectorType: 'Smoke Detector' | 'Manual Station' | 'Alarm Bell 6"' | 'Horn w/Strobe' | 'Alarm Relay + Siren';
  zoneCode: string;
  zoneAlarm: 'Pass' | 'N/A' | 'Pending';
  alarmSignal: 'Pass' | 'Pending';
  cleaning: 'OK' | 'Pending';
  remark: string;
}

export const OLD_FACTORY_META = {
  projectName: 'KSP โรงงาน2 (Fire Alarm โรงงาน 2)',
  companyName: 'บริษัท โรงงานน้ำตาลเกษตรผล จำกัด',
  address: '9 หมู่ที่ 9 ถนนมิตรภาพ ต.ปะโค อ.กุมภวาปี จ.อุดรธานี 41370',
  contractor: 'SP Technology & Communication Co.,Ltd.',
  inspectionDateTh: '21 พฤษภาคม 2569',
  inspectionDateIso: '2026-05-21',
  standard: 'EIT Standard 2002/49 (วสท.)',
  systemType: 'Conventional Fire Alarm — Notifier SFP-5UD (5 Zone FCP) × 2 ตู้',
};

export interface OldFactoryDrawing {
  id: 'FA-02' | 'FA-03' | 'FA-04';
  drawingNo: string;
  titleTh: string;
  titleEn: string;
  scope: string;
  pdfUrl: string;
  date: string;
  engineer: string;
  highlights: string[];
}

export const OLD_FACTORY_DRAWINGS: OldFactoryDrawing[] = [
  {
    id: 'FA-02',
    drawingNo: 'FA-02',
    titleTh: 'แปลนอาคารโรงหีบ 2, Boiler 2 และ TG',
    titleEn: 'BOILER 2, MILLING 2, TG LAYOUT PLAN',
    scope: 'Level 1, Level 2 & 3rd Floor • Zone 1–3',
    pdfUrl: '/floorplans/plant2/FA-02-Boiler2-Milling2-TG.pdf',
    date: '15/09/2025',
    engineer: 'นายวรพล นกลอย (ภฟก.58419)',
    highlights: [
      'ตำแหน่งตู้ FCP 1 (TG Level 2)',
      'Zone 1: Milling 2, Control Room, Dump 1–3 (DZ#1-1 ถึง DZ#1-10)',
      'Zone 2: TG Level 1–3 (DZ#2-1 ถึง DZ#2-7)',
      'Zone 3: Boiler 2 Level 1–2 (DZ#3-1 ถึง DZ#3-12)',
      'สายสัญญาณ CVV 2Cx1.5Sqmm., FRC 2Cx2.5Sqmm. ในท่อ 3/4" IMC / Flexible Conduit',
    ],
  },
  {
    id: 'FA-03',
    drawingNo: 'FA-03',
    titleTh: 'แปลนอาคารหม้อต้ม Factory 2',
    titleEn: 'FACTORY 2 LAYOUT PLAN',
    scope: 'Level 1, Level 2 & Level 3 • Zone 1–4',
    pdfUrl: '/floorplans/plant2/FA-03-Factory2-Layout.pdf',
    date: '15/09/2025',
    engineer: 'นายวรพล นกลอย (ภฟก.58419)',
    highlights: [
      'ตำแหน่งตู้ FCP 2 (Factory 2 Level 2 — Control Room)',
      'Zone 1: Control Room & MCC Room Level 2 (DZ#1-1 ถึง DZ#1-6)',
      'Zone 2: Evaporator, Centrifugal & Walkway (DZ#2-1 ถึง DZ#2-3)',
      'Zone 3: Packing Room Level 1 (DZ#3-1 ถึง DZ#3-4)',
      'Zone 4: หม้อต้ม C10–C11 & Control Room Level 3 (DZ#4-1 ถึง DZ#4-4 + Horn/Strobe)',
    ],
  },
  {
    id: 'FA-04',
    drawingNo: 'FA-04',
    titleTh: 'ผังสายเชื่อมสัญญาณตู้ FCP 1 ↔ FCP 2',
    titleEn: 'FIRE ALARM SIGNAL LINK FCP 1 & FCP 2',
    scope: 'Cross-Building Link (Zone 5) • ระยะห่างระหว่างอาคาร 74.56 ม.',
    pdfUrl: '/floorplans/plant2/FA-04-Link-FCP1-FCP2.pdf',
    date: '15/09/2025',
    engineer: 'นายวรพล นกลอย (ภฟก.58419)',
    highlights: [
      'เชื่อมสัญญาณ Alarm ข้ามอาคารระหว่าง ตู้ FCP 1 (โรงหีบ 2) ↔ ตู้ FCP 2 (หม้อต้ม Factory 2)',
      'สายเชื่อมต่อ CVV 4Cx1.5Sqmm. และ CVV 2Cx1.5Sqmm. ในท่อ 3/4" Flexible Conduit on Cable Tray',
      'แสดงผังรวมระยะอาคาร: ระยะห่าง 74.56 ม., หน้ากว้างโรงหีบ 120 ม., Boiler 80 ม., Dump 65 ม.',
    ],
  },
];

export const OLD_FACTORY_PANELS: OldFactoryPanelInfo[] = [
  {
    id: 'milling2',
    nameTh: 'อาคารโรงหีบ 2',
    nameEn: 'Milling 2 FCP',
    model: 'Notifier SFP-5UD 5 Zone FCP',
    acInputVac: 235.4,
    batteryVdc: 27.42,
    crossSignalTarget: 'ส่งสัญญาณ Alarm ข้ามอาคารไปยัง อาคารหม้อต้ม Factory 2 (Zone 5)',
    functionTest: {
      fireAlarm: 'Pass',
      acknowledge: 'Pass',
      reset: 'Pass',
      indicator: 'Pass',
      test: 'Pass',
    },
    summary: [
      { description: 'Notifier SFP-5UD 5 Zone FCP', category: 'FCP', total: 1, pass: 1, fail: 0, remark: 'ทำงานปกติ' },
      { description: 'Battery Backup', category: 'Battery', total: 1, pass: 1, fail: 0, remark: 'ทำงานปกติ (27.42 VDC)' },
      { description: 'Smoke Detector', category: 'Smoke Detector', total: 21, pass: 21, fail: 0, remark: 'ทำงานปกติ' },
      { description: 'Manual Station', category: 'Manual Station', total: 11, pass: 11, fail: 0, remark: 'ทำงานปกติ' },
      { description: 'Alarm Bell', category: 'Alarm Bell / Strobe', total: 11, pass: 11, fail: 0, remark: 'ทำงานปกติ' },
    ],
    zones: [
      { zone: 'Zone 1', location: 'Milling 2, Control Room, Dump 1–3', devicesSummary: 'Smoke 8, Manual 3, Alarm Bell 3' },
      { zone: 'Zone 2', location: 'TG, Control Room Level 2–3', devicesSummary: 'Smoke 4, Manual 3, Alarm Bell 2' },
      { zone: 'Zone 3', location: 'Boiler 2 (Level 1–2)', devicesSummary: 'Smoke 9, Manual 5, Alarm Bell 5' },
      { zone: 'Zone 5', location: 'Alarm Signal from Factory 2', devicesSummary: 'Alarm Relay Contact + Siren' },
    ],
  },
  {
    id: 'factory2',
    nameTh: 'อาคารหม้อต้ม Factory 2',
    nameEn: 'Factory 2 FCP',
    model: 'Notifier SFP-5UD 5 Zone FCP',
    acInputVac: 235.8,
    batteryVdc: 27.47,
    crossSignalTarget: 'ส่งสัญญาณ Alarm ข้ามอาคารไปยัง อาคารโรงหีบ 2 (Zone 5)',
    functionTest: {
      fireAlarm: 'Pass',
      acknowledge: 'Pass',
      reset: 'Pass',
      indicator: 'Pass',
      test: 'Pass',
    },
    summary: [
      { description: 'Notifier SFP-5UD 5 Zone FCP', category: 'FCP', total: 1, pass: 1, fail: 0, remark: 'ทำงานปกติ' },
      { description: 'Battery Backup', category: 'Battery', total: 1, pass: 1, fail: 0, remark: 'ทำงานปกติ (27.47 VDC)' },
      { description: 'Smoke Detector', category: 'Smoke Detector', total: 10, pass: 10, fail: 0, remark: 'ทำงานปกติ' },
      { description: 'Manual Station', category: 'Manual Station', total: 7, pass: 7, fail: 0, remark: 'ทำงานปกติ' },
      { description: 'Alarm Bell & Horn w/Strobe', category: 'Alarm Bell / Strobe', total: 7, pass: 7, fail: 0, remark: 'ทำงานปกติ (Bell 5, Horn/Strobe 2)' },
    ],
    zones: [
      { zone: 'Zone 1', location: 'Control Room & MCC Room (Level 2)', devicesSummary: 'Smoke 4, Manual 2, Alarm Bell 2' },
      { zone: 'Zone 2', location: 'Evaporator, Control Room, Walkway', devicesSummary: 'Smoke 1, Manual 2, Alarm Bell 2' },
      { zone: 'Zone 3', location: 'Packing Room (Level 1)', devicesSummary: 'Smoke 3, Manual 1, Alarm Bell 1' },
      { zone: 'Zone 4', location: 'หม้อต้ม C10–C11 & Control Room Level 3', devicesSummary: 'Smoke 2, Manual 2, Horn w/Strobe 2' },
      { zone: 'Zone 5', location: 'Alarm Signal from Milling 2', devicesSummary: 'Alarm Relay Contact + Siren' },
    ],
  },
];

// Full point-by-point inspection log from PDF Pages 5–8
export const OLD_FACTORY_TEST_POINTS: OldFactoryTestPoint[] = [
  // ===== PANEL 1: อาคารโรงหีบ 2 — Zone 1 (Milling 2) =====
  { id: 'm2-1.1', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.1', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Walkway Milling 2', detectorType: 'Manual Station', zoneCode: 'ZD#1-1', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.2', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.2', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Manual Station', zoneCode: 'ZD#1-2', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.3', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.3', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-3', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.4', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.4', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-4', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.5', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.5', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-5', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.6', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.6', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-6', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.7', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.7', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-7', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.8', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.8', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-8', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.9', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.9', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Control Room Milling 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-9', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.10', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.10', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Loading Milling 2', detectorType: 'Manual Station', zoneCode: 'ZD#1-10', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.11', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.11', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Dump 1–3', detectorType: 'Manual Station', zoneCode: 'ZD#1-11', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.12', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.12', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Walkway Milling 2', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#1-1', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.13', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.13', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Loading Milling 2', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#1-2', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-1.14', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '1.14', zoneGroup: 'Zone 1 (Milling 2)', building: 'Milling 2', location: 'Dump 1–3', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#1-3', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },

  // ===== PANEL 1: อาคารโรงหีบ 2 — Zone 2 (TG) =====
  { id: 'm2-2.1', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.1', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 1', location: 'Walkway TG', detectorType: 'Manual Station', zoneCode: 'ZD#2-1', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.2', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.2', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 2', location: 'Control Room Level 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#2-2', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.3', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.3', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 2', location: 'Control Room Level 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#2-3', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.4', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.4', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 3', location: 'Control Room Level 3', detectorType: 'Smoke Detector', zoneCode: 'ZD#2-4', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.5', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.5', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 3', location: 'Control Room Level 3', detectorType: 'Smoke Detector', zoneCode: 'ZD#2-5', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.6', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.6', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 2', location: 'TG', detectorType: 'Manual Station', zoneCode: 'ZD#2-6', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.7', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.7', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 1', location: 'TG', detectorType: 'Manual Station', zoneCode: 'ZD#2-7', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.8', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.8', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 1', location: 'Walkway TG', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#2-1', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.9', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.9', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 2', location: 'TG', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#2-2', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-2.10', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '2.10', zoneGroup: 'Zone 2 (TG)', building: 'TG Level 1–2', location: 'TG', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#2-3', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },

  // ===== PANEL 1: อาคารโรงหีบ 2 — Zone 3 (Boiler 2) =====
  { id: 'm2-3.1', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.1', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 1', location: 'Walkway Boiler 2', detectorType: 'Manual Station', zoneCode: 'ZD#3-1', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.2', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.2', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Walkway Boiler 2', detectorType: 'Manual Station', zoneCode: 'ZD#3-2', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.3', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.3', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-3', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.4', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.4', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-4', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.5', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.5', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-5', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.6', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.6', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Walkway Boiler 2', detectorType: 'Manual Station', zoneCode: 'ZD#3-6', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.7', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.7', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-7', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.8', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.8', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-8', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.9', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.9', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-9', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.10', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.10', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-10', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.11', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.11', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 2', location: 'Control Room Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-11', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.12', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.12', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 1', location: 'Walkway Boiler 2', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-12', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.13', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.13', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2 Level 1', location: 'Boiler 2 Level 1', detectorType: 'Manual Station', zoneCode: 'ZD#3-13', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.14', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.14', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2', location: 'Walkway Boiler 2', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#3-1', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.15', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.15', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2', location: 'Walkway Boiler 2', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#3-2', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.16', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.16', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2', location: 'Walkway Boiler 2', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#3-3', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-3.17', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '3.17', zoneGroup: 'Zone 3 (Boiler 2)', building: 'Boiler 2', location: 'Walkway Boiler 2', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#3-4', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'm2-5.1', panelId: 'milling2', panelName: 'อาคารโรงหีบ 2', itemNo: '5.1', zoneGroup: 'Zone 5 (Cross-Alarm)', building: 'Milling 2 FCP', location: 'Alarm Signal from Factory 2', detectorType: 'Alarm Relay + Siren', zoneCode: 'ZONE 5', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: 'รับสัญญาณแจ้งเตือนข้ามอาคารจากหม้อต้ม Factory 2' },

  // ===== PANEL 2: อาคารหม้อต้ม Factory 2 — Zone 1 (Control & MCC Room) =====
  { id: 'f2-1.1', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.1', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'Control Room', detectorType: 'Manual Station', zoneCode: 'ZD#1-1', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-1.2', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.2', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'Control Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-2', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-1.3', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.3', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'MCC Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-3', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-1.4', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.4', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'MCC Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-4', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-1.5', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.5', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'MCC Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#1-5', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-1.6', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.6', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'Stair Level 2', detectorType: 'Manual Station', zoneCode: 'ZD#1-6', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-1.7', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.7', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'Control Room', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#1-1', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-1.8', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '1.8', zoneGroup: 'Zone 1 (MCC / Control)', building: 'Factory 2 Level 2', location: 'Stair Level 2', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#1-2', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },

  // ===== PANEL 2: อาคารหม้อต้ม Factory 2 — Zone 2 (Evaporator / Walkway) =====
  { id: 'f2-2.1', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '2.1', zoneGroup: 'Zone 2 (Evaporator)', building: 'Factory 2 Level 1', location: 'Evaporator', detectorType: 'Manual Station', zoneCode: 'ZD#2-1', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-2.2', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '2.2', zoneGroup: 'Zone 2 (Evaporator)', building: 'Factory 2 Level 2', location: 'Control Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#2-2', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-2.3', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '2.3', zoneGroup: 'Zone 2 (Evaporator)', building: 'Factory 2 Level 2', location: 'Walkway to Level 3', detectorType: 'Manual Station', zoneCode: 'ZD#2-3', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-2.4', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '2.4', zoneGroup: 'Zone 2 (Evaporator)', building: 'Factory 2 Level 1', location: 'Evaporator', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#2-1', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-2.5', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '2.5', zoneGroup: 'Zone 2 (Evaporator)', building: 'Factory 2 Level 2', location: 'Walkway to Level 3', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#2-2', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },

  // ===== PANEL 2: อาคารหม้อต้ม Factory 2 — Zone 3 (Packing Room) =====
  { id: 'f2-3.1', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '3.1', zoneGroup: 'Zone 3 (Packing Room)', building: 'Factory 2 Level 1', location: 'Packing Room', detectorType: 'Manual Station', zoneCode: 'ZD#3-1', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-3.2', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '3.2', zoneGroup: 'Zone 3 (Packing Room)', building: 'Factory 2 Level 1', location: 'Packing Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-2', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-3.3', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '3.3', zoneGroup: 'Zone 3 (Packing Room)', building: 'Factory 2 Level 1', location: 'Packing Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-3', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-3.4', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '3.4', zoneGroup: 'Zone 3 (Packing Room)', building: 'Factory 2 Level 1', location: 'Packing Room', detectorType: 'Smoke Detector', zoneCode: 'ZD#3-4', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: 'สรุปหน้า 4 ผ่านครบ 10/10 (ตารางหน้า 7 เว้นว่างไว้)' },
  { id: 'f2-3.5', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '3.5', zoneGroup: 'Zone 3 (Packing Room)', building: 'Factory 2 Level 1', location: 'Packing Room', detectorType: 'Alarm Bell 6"', zoneCode: 'ZA#3-1', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },

  // ===== PANEL 2: อาคารหม้อต้ม Factory 2 — Zone 4 (หม้อต้ม C10–C11) =====
  { id: 'f2-4.1', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '4.1', zoneGroup: 'Zone 4 (หม้อต้ม C10–C11)', building: 'Factory 2 Level 3', location: 'หม้อต้ม C10–C11', detectorType: 'Manual Station', zoneCode: 'ZD#4-1', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-4.2', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '4.2', zoneGroup: 'Zone 4 (หม้อต้ม C10–C11)', building: 'Factory 2 Level 3', location: 'Control Room Level 3', detectorType: 'Smoke Detector', zoneCode: 'ZD#4-2', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-4.3', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '4.3', zoneGroup: 'Zone 4 (หม้อต้ม C10–C11)', building: 'Factory 2 Level 3', location: 'Control Room Level 3', detectorType: 'Smoke Detector', zoneCode: 'ZD#4-3', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-4.4', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '4.4', zoneGroup: 'Zone 4 (หม้อต้ม C10–C11)', building: 'Factory 2 Level 3', location: 'Walkway Level 3', detectorType: 'Manual Station', zoneCode: 'ZD#4-4', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-4.5', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '4.5', zoneGroup: 'Zone 4 (หม้อต้ม C10–C11)', building: 'Factory 2 Level 3', location: 'หม้อต้ม C10–C11', detectorType: 'Horn w/Strobe', zoneCode: 'ZA#4-1', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-4.6', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '4.6', zoneGroup: 'Zone 4 (หม้อต้ม C10–C11)', building: 'Factory 2 Level 3', location: 'Walkway Level 3', detectorType: 'Horn w/Strobe', zoneCode: 'ZA#4-2', zoneAlarm: 'N/A', alarmSignal: 'Pass', cleaning: 'OK', remark: '' },
  { id: 'f2-5.1', panelId: 'factory2', panelName: 'อาคารหม้อต้ม Factory 2', itemNo: '5.1', zoneGroup: 'Zone 5 (Cross-Alarm)', building: 'Factory 2 FCP', location: 'Alarm Signal from Milling 2', detectorType: 'Alarm Relay + Siren', zoneCode: 'ZONE 5', zoneAlarm: 'Pass', alarmSignal: 'Pass', cleaning: 'OK', remark: 'รับสัญญาณแจ้งเตือนข้ามอาคารจากโรงหีบ 2' },
];

export function getOldFactoryTotals() {
  let total = 0;
  let pass = 0;
  let fail = 0;
  let fieldTotal = 0;
  let smoke = 0;
  let manual = 0;
  let bellStrobe = 0;
  let fcpBattery = 0;

  for (const panel of OLD_FACTORY_PANELS) {
    for (const row of panel.summary) {
      total += row.total;
      pass += row.pass;
      fail += row.fail;
      if (row.category === 'Smoke Detector') {
        smoke += row.total;
        fieldTotal += row.total;
      } else if (row.category === 'Manual Station') {
        manual += row.total;
        fieldTotal += row.total;
      } else if (row.category === 'Alarm Bell / Strobe') {
        bellStrobe += row.total;
        fieldTotal += row.total;
      } else {
        fcpBattery += row.total;
      }
    }
  }

  return {
    total,
    pass,
    fail,
    passPct: total > 0 ? Number(((pass / total) * 100).toFixed(1)) : 100,
    failPct: total > 0 ? Number(((fail / total) * 100).toFixed(1)) : 0,
    fieldTotal,
    smoke,
    manual,
    bellStrobe,
    fcpBattery,
  };
}
