import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve('D:/KSP Fire Alarm/ksp-fire-dashboard/public/data');
const devices = JSON.parse(fs.readFileSync(path.join(dataDir, 'devices.json'), 'utf8'));

// Exact 73 entries transcribed from the 10-page ACKED EVENT REPORT (Report Date: 12/12/2026)
const rawEntries = [
  // Page 1
  { id: 1, page: 1, point: 'NFN Buzzer Supervisory', description: 'Buzzer Supervisory', status: 'Trouble - Buzzer Supervisory', dateTime: '2026-11-30T09:14:05', rawDateTime: '11/30/2026 9:14:05 AM', nodeHint: 'N005' },
  { id: 2, page: 1, point: 'NFN S-DETECTOR/1ZD04 200-FA-01 Zone Z301', description: 'None', status: 'Trouble', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 3, page: 1, point: 'NFN S-DETECTOR/STAIR 2 300-FA-01 Zone Z101', description: 'None', status: 'Trouble', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 4, page: 1, point: 'NFN S-DETECTOR/1ZD01 300-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 5, page: 1, point: 'NFN S-DETECTOR/STAIR 1 300-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 6, page: 1, point: 'NFN S-DETECTOR/3ZD01 300-FA-02', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 7, page: 1, point: 'NFN S-DETECTOR/3ZD02 300-FA-02 Zone Z101', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 8, page: 1, point: 'NFN MANUAL/1ZM01 900-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },

  // Page 2
  { id: 9, page: 2, point: 'NFN GASDETACTOR1/ALARM 453-FA-01 Zone Z800', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 10, page: 2, point: 'NFN S-DETECTOR/1ZD01 200-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 11, page: 2, point: 'NFN S-DETECTOR/STAIR 1 200-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 12, page: 2, point: 'NFN S-DETECTOR/4ZD01 200-FA-03', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 13, page: 2, point: 'NFN S-DETECTOR/2ZD03 401-FA-01/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 14, page: 2, point: 'NFN S-DETECTOR/2ZD05 401-FA-01/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 15, page: 2, point: 'NFN MANUAL/1ZM04 401-FA-01/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 16, page: 2, point: 'NFN S-DETECTOR/2ZM01 401-FA-01/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },

  // Page 3
  { id: 17, page: 3, point: 'NFN S-DETECTOR/2ZD01 401-FA-01/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 18, page: 3, point: 'NFN S-DETECTOR/2ZD02 401-FA-01/A', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 19, page: 3, point: 'NFN S-DETECTOR/2ZD06 401-FA-01/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 20, page: 3, point: 'NFN S-DETECTOR/2ZD09 401-FA-01/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 21, page: 3, point: 'NFN S-DETECTOR/3ZD01 401-FA-02/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 22, page: 3, point: 'NFN S-DETECTOR/3ZD04 401-FA-02/A', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 23, page: 3, point: 'NFN S-DETECTOR/STAIR7 401-FA-04/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 24, page: 3, point: 'NFN S-DETECTOR/5ZD03 401-FA-03 Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },

  // Page 4
  { id: 25, page: 4, point: 'NFN S-DETECTOR/STAIR4 401-FA-04/A', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 26, page: 4, point: 'NFN BEAM-D/8ZD01 401-FA-04/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 27, page: 4, point: 'NFN BEAM-D/8ZD02 401-FA-04/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 28, page: 4, point: 'NFN BEAM-D/8ZD03 401-FA-04/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 29, page: 4, point: 'NFN BEAM-D/8ZD04 401-FA-04/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 30, page: 4, point: 'NFN BEAM-D/8ZD05 401-FA-04/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 31, page: 4, point: 'NFN MANUAL/1ZMG1 401-FA-01/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 32, page: 4, point: 'NFN S-DETECTOR/4ZD01 401-FA-02/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },

  // Page 5
  { id: 33, page: 5, point: 'NFN S-DETECTOR/STAIR3 401-FA-04/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 34, page: 5, point: 'NFN S-DETECTOR/STAIR1 401-FA-04/B Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 35, page: 5, point: 'NFN BEAM-D/3ZD06 401-FA-01/A Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 36, page: 5, point: 'NFN STROBE LIGHT/2ZS01 300-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 37, page: 5, point: 'NFN SUPERVISORY SW. 900-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 38, page: 5, point: 'NFN SUPERVISORY SW. 900-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 39, page: 5, point: 'NFN SUPERVISORY SW. 900-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 40, page: 5, point: 'NFN GASDETACTOR1/TROUBLE 453-FA-01', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },

  // Page 6
  { id: 41, page: 6, point: 'NFN STROBE LIGHT/5ZS01 401-FA-03 Zone Z093', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 42, page: 6, point: 'NFN SPEAKER/5ZS01 401-FA-03 Zone Z093', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:13:56', rawDateTime: '11/30/2026 9:13:56 AM' },
  { id: 43, page: 6, point: 'NFN Buzzer Supervisory', description: 'Buzzer Supervisory', status: 'Trouble - Buzzer Supervisory', dateTime: '2026-11-30T09:14:06', rawDateTime: '11/30/2026 9:14:06 AM', nodeHint: 'N001' },
  { id: 44, page: 6, point: 'NFN GZD19 402-FA-01 Zone Z201', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 45, page: 6, point: 'NFN PSUP/PSU1/TROUBLE 402-FA-02 Zone Z100', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 46, page: 6, point: 'NFN PSUP/PSU2/TROUBLE 402-FA-02 Zone Z100', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 47, page: 6, point: 'NFN SHUT OFF VENT 402-FA-02 Zone Z091', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 48, page: 6, point: 'NFN 807-PSUP/TROUBLE 807-FA-01 Zone Z100', description: 'None', status: 'Trouble', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },

  // Page 7
  { id: 49, page: 7, point: 'NFN PSUP/PSU2/TROUBLE 305/FA/02 Zone Z100', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 50, page: 7, point: 'NFN Annun 3 No Answer', description: 'Annun 3 No Answer', status: 'Trouble - Annun 3 No Answer', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM', nodeHint: 'N001' },
  { id: 51, page: 7, point: 'NFN Buzzer Supervisory', description: 'Buzzer Supervisory', status: 'Trouble - Buzzer Supervisory', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM', nodeHint: 'N003' },
  { id: 52, page: 7, point: 'NFN PWR RESET 601-FA-02', description: 'None', status: 'Trouble', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 53, page: 7, point: 'NFN 1ZD3UP/TG HOUSE 601-FA-02 Zone Z102', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 54, page: 7, point: 'NFN FS/CONVEYOR-7 601-FA-02 Zone Z102', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 55, page: 7, point: 'NFN STROBE1/WORKSHOP 803-FA-01 Zone Z092', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 56, page: 7, point: 'NFN STROBE2/WORKSHOP 803-FA-01 Zone Z092', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },

  // Page 8
  { id: 57, page: 8, point: 'NFN 1ZD01/WORKSHOP 803-FA-01 Zone Z201', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 58, page: 8, point: 'NFN 1ZD02/WORKSHOP 803-FA-01 Zone Z201', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 59, page: 8, point: 'NFN 1ZD1/MILLING HOUSE 100-FA-01 Zone Z202', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 60, page: 8, point: 'NFN 1ZM2-2/MILLING 100-FA-01 Zone Z202', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 61, page: 8, point: 'NFN PSU/TROUBLE 803-FA-01 Zone Z222', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 62, page: 8, point: 'NFN PSU/TROUBLE 100-FA-01 Zone Z222', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 63, page: 8, point: 'NFN SPEAKER1/BOILER 500-FA-01 Zone Z092', description: 'None', status: 'Trouble', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 64, page: 8, point: 'NFN 5ZM1/BOILER 500-FA-01 Zone Z301', description: 'None', status: 'Trouble', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },

  // Page 9
  { id: 65, page: 9, point: 'NFN ZM/CONVEYOR3-4 500-FA-01 Zone Z302', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 66, page: 9, point: 'NFN PSU2TROUBLE 500-FA-01 Zone Z222', description: 'None', status: 'Trouble', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 67, page: 9, point: 'NFN FS/CONVEYOR4 505-FA-01 Zone Z401', description: 'None', status: 'Device Disabled', dateTime: '2026-11-30T09:14:41', rawDateTime: '11/30/2026 9:14:41 AM' },
  { id: 68, page: 9, point: 'NFN S-DETECTOR/1ZD02 300-FA-01 Zone Z101', description: 'S-DETECTOR/1ZD02 300-FA-01 Zone Z101', status: 'Trouble - No Response', dateTime: '2026-12-01T19:02:22', rawDateTime: '12/1/2026 7:02:22 PM' },
  { id: 69, page: 9, point: 'NFN S-DETECTOR/4ZD05 401-FA-02/B Zone Z401', description: 'S-DETECTOR/4ZD05 401-FA-02/B Zone Z401', status: 'Device Disabled', dateTime: '2026-12-03T16:06:40', rawDateTime: '12/3/2026 4:06:40 PM' },
  { id: 70, page: 9, point: 'NFN S-DETECTOR/4ZD05 401-FA-02/B Zone Z401', description: 'S-DETECTOR/4ZD05 401-FA-02/B Zone Z401', status: 'Device Disabled', dateTime: '2026-12-03T16:06:40', rawDateTime: '12/3/2026 4:06:40 PM' },
  { id: 71, page: 9, point: 'NFN S-DETECTOR/5ZD01 401-FA-04/B Zone Z401', description: 'S-DETECTOR/5ZD01 401-FA-04/B Zone Z401', status: 'Device Disabled', dateTime: '2026-12-03T16:06:40', rawDateTime: '12/3/2026 4:06:40 PM' },
  { id: 72, page: 9, point: 'NFN S-DETECTOR/2ZD01 200-FA-02 Zone Z301', description: 'S-DETECTOR/2ZD01 200-FA-02 Zone Z301', status: 'Device Disabled', dateTime: '2026-12-08T15:38:52', rawDateTime: '12/8/2026 3:38:52 PM' },

  // Page 10
  { id: 73, page: 10, point: 'NFN GASDETACTOR2/TROUBLE 453-FA-01', description: 'GASDETACTOR2/TROUBLE 453-FA-01', status: 'Trouble - Open Circuit', dateTime: '2026-12-09T18:58:52', rawDateTime: '12/9/2026 6:58:52 PM' },
];

const codeFallback = {
  '100-FA-01': { node: 'N003', screen: 'KSP\\MILLING HOUSE', building: 'MILLING HOUSE' },
  '200-FA-01': { node: 'N005', screen: 'KSP\\EVAPORATION HOUSE\\EVA 1 FL', building: 'EVAPORATION HOUSE' },
  '200-FA-02': { node: 'N005', screen: 'KSP\\EVAPORATION HOUSE\\EVA 2 FL', building: 'EVAPORATION HOUSE' },
  '200-FA-03': { node: 'N005', screen: 'KSP\\EVAPORATION HOUSE\\EVA 4 FL', building: 'EVAPORATION HOUSE' },
  '300-FA-01': { node: 'N005', screen: 'KSP\\BOILING HOUSE\\BOILING 1 FL', building: 'BOILING HOUSE' },
  '300-FA-02': { node: 'N005', screen: 'KSP\\BOILING HOUSE\\BOILING 3 FL', building: 'BOILING HOUSE' },
  '305/FA/02': { node: 'N001', screen: 'KSP\\RAW SUGAR SILO 2', building: 'RAW SUGAR SILO 2' },
  '401-FA-01/A': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 2 FL', building: 'REFINERY' },
  '401-FA-01/B': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 2 FL', building: 'REFINERY' },
  '401-FA-02/A': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 3 FL', building: 'REFINERY' },
  '401-FA-02/B': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 4 FL', building: 'REFINERY' },
  '401-FA-03': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 5 FL', building: 'REFINERY' },
  '401-FA-04/A': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - R FL', building: 'REFINERY' },
  '401-FA-04/B': { node: 'N005', screen: 'KSP\\REFINERY\\REFI - 7 FL', building: 'REFINERY' },
  '402-FA-01': { node: 'N001', screen: 'KSP\\WAREHOUSE BUILDING\\WAREHOUSE AREA', building: 'WAREHOUSE BUILDING' },
  '402-FA-02': { node: 'N001', screen: 'KSP\\WAREHOUSE BUILDING\\WAREHOUSE AREA', building: 'WAREHOUSE BUILDING' },
  '453-FA-01': { node: 'N005', screen: 'KSP\\LPG STATION', building: 'LPG STATION' },
  '500-FA-01': { node: 'N003', screen: 'KSP\\BOILER HOUSE\\BOILER 4-6 FL', building: 'BOILER HOUSE' },
  '505-FA-01': { node: 'N003', screen: 'KSP\\BAGASSE YARD', building: 'BAGASSE YARD' },
  '601-FA-02': { node: 'N003', screen: 'KSP\\TG HOUSE\\TG HOUSE 1', building: 'TG HOUSE' },
  '803-FA-01': { node: 'N003', screen: 'KSP\\WORKSHOP', building: 'WORKSHOP' },
  '807-FA-01': { node: 'N001', screen: 'KSP\\SPARE PART', building: 'SPARE PART' },
  '900-FA-01': { node: 'N005', screen: 'KSP\\FIRE PUMP ROOM', building: 'FIRE PUMP ROOM' },
};

function norm(s) {
  return s.replace(/^NFN\s+/i, '').replace(/\s+/g, ' ').trim().toUpperCase();
}

function inferDeviceCategory(point) {
  const p = point.toUpperCase();
  if (p.includes('BEAM-D')) return 'Beam Detector';
  if (p.includes('S-DETECTOR') || p.includes('1ZD') || p.includes('2ZD') || p.includes('3ZD') || p.includes('4ZD') || p.includes('5ZD') || p.includes('GZD')) return 'Smoke Detector';
  if (p.includes('MANUAL') || p.includes('ZM')) return 'Manual Pull Station';
  if (p.includes('GASDETACTOR') || p.includes('GAS')) return 'Gas Detector';
  if (p.includes('STROBE')) return 'Strobe Light';
  if (p.includes('SPEAKER')) return 'Speaker / Audio';
  if (p.includes('PSU') || p.includes('PWR')) return 'Power Supply (PSU)';
  if (p.includes('SUPERVISORY') || p.includes('SHUT OFF')) return 'Supervisory / Control';
  if (p.includes('FS/CONVEYOR')) return 'Flow / Conveyor Monitor';
  if (p.includes('BUZZER') || p.includes('ANNUN')) return 'Control Panel / Annunciator';
  return 'Fire Alarm Device';
}

function refineScreen(point, baseScreen) {
  const p = point.toUpperCase();
  // Refine Refinery floors based on detector prefix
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

const enriched = rawEntries.map((item) => {
  const cleanPoint = norm(item.point);
  const codeMatch = cleanPoint.match(/(\d{3}[-/]FA[-/]\d{2}(?:\/[AB])?)/);
  const equipmentCode = codeMatch ? codeMatch[1] : null;

  // Try exact or prefix match in devices.json
  let matchedDev = devices.find((d) => norm(d.pointAlias || '') === cleanPoint);
  if (!matchedDev) {
    const noZone = cleanPoint.replace(/\s+ZONE\s+Z\d+$/i, '').trim();
    matchedDev = devices.find((d) => norm(d.pointAlias || '').replace(/\s+ZONE\s+Z\d+$/i, '').trim() === noZone);
  }

  let node = matchedDev?.nodeAddress || item.nodeHint || (equipmentCode ? codeFallback[equipmentCode]?.node : 'N001') || 'N001';
  let screen = matchedDev?.screen || (equipmentCode ? codeFallback[equipmentCode]?.screen : 'KSP\\SYSTEM PANEL') || 'KSP\\SYSTEM PANEL';
  if (screen && screen !== 'KSP\\SYSTEM PANEL') {
    screen = refineScreen(item.point, screen);
  }
  const building = screen.split('\\')[1] || 'SYSTEM PANEL';
  const statusClass = item.status.toLowerCase().includes('disabled') ? 'Disabled' : 'Trouble';

  return {
    id: item.id,
    page: item.page,
    point: item.point,
    cleanPoint: item.point.replace(/^NFN\s+/i, '').trim(),
    description: item.description,
    status: item.status,
    statusClass,
    dateTime: item.dateTime,
    rawDateTime: item.rawDateTime,
    nodeAddress: node,
    pointAddress: matchedDev?.pointAddress || '—',
    pointType: matchedDev?.pointType || inferDeviceCategory(item.point),
    deviceCategory: inferDeviceCategory(item.point),
    equipmentCode: equipmentCode || 'PANEL',
    screen,
    building,
    historicalCount: matchedDev?.totalEvents || 0,
  };
});

const troubleCount = enriched.filter((e) => e.statusClass === 'Trouble').length;
const disabledCount = enriched.filter((e) => e.statusClass === 'Disabled').length;

const output = {
  reportTitle: 'ACKED EVENT REPORT',
  reportDate: '2026-12-12',
  reportDateLabel: '12/12/2026',
  source: 'ONYXWorks Workstation PDF Export (10 Pages)',
  workstationCounters: {
    fire: 0,
    coAlarm: 0,
    security: 0,
    supervisory: 0,
    trouble: troubleCount,
    disabled: disabledCount,
    preAlarm: 0,
    other: 0,
    advise: 62,
    background: 7,
  },
  totalActiveAcked: enriched.length,
  items: enriched,
};

fs.writeFileSync(path.join(dataDir, 'live-report.json'), JSON.stringify(output, null, 2), 'utf8');
console.log(`Built live-report.json: total=${enriched.length}, trouble=${troubleCount}, disabled=${disabledCount}`);
