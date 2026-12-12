export type StatusClass =
  | 'Fire'
  | 'Supervisory'
  | 'Trouble'
  | 'Disabled'
  | 'Normal'
  | 'Background'
  | 'Advise'
  | 'Other';

export interface AnalyticsMeta {
  totalEvents: number;
  minDate: string;
  maxDate: string;
  uniquePoints: number;
  uniqueScreens: number;
  auditCount: number;
  extractedAt: string;
}

export interface MonthlyTrendItem {
  month: string;
  total: number;
  fire: number;
  supervisory: number;
  trouble: number;
  disabled: number;
  normal: number;
  other: number;
}

export interface DailyTrendItem {
  date: string;
  total: number;
  fire: number;
  supervisory: number;
  trouble: number;
  disabled: number;
}

export interface HourlyPatternItem {
  hour: string;
  count: number;
}

export interface NodeSummaryItem {
  nodeAddress: string;
  nodeAlias: string;
  nodeType: string;
  total: number;
  fire: number;
  supervisory: number;
  trouble: number;
  disabled: number;
  normal: number;
  other: number;
  uniquePoints: number;
  lastTime: string;
}

export interface PointTypeSummaryItem {
  pointType: string;
  count: number;
}

export interface CauseSummaryItem {
  cause: string;
  count: number;
}

export interface ScreenSummaryItem {
  screen: string;
  total: number;
  fire: number;
  supervisory: number;
  trouble: number;
  disabled: number;
  normal: number;
  uniquePoints: number;
  nodes: string[];
  lastTime: string;
}

export interface DeviceRecord {
  id: string;
  nodeAddress: string;
  nodeAlias: string;
  nodeType: string;
  pointAddress: string;
  pointAlias: string;
  pointDescription: string;
  pointType: string;
  screen: string;
  totalEvents: number;
  fireCount: number;
  supervisoryCount: number;
  troubleCount: number;
  disabledCount: number;
  normalCount: number;
  lastStatusClass: StatusClass;
  lastEventInfo: string;
  lastEventDescription: string;
  lastTime: string;
}

export interface AnalyticsData {
  meta: AnalyticsMeta;
  statusCounts: Record<string, number>;
  ackCounts: { acked: number; unacked: number };
  monthlyTrend: MonthlyTrendItem[];
  dailyTrend: DailyTrendItem[];
  hourlyPattern: HourlyPatternItem[];
  nodeSummary: NodeSummaryItem[];
  pointTypeSummary: PointTypeSummaryItem[];
  eventCauseSummary: CauseSummaryItem[];
  topNoisyDevices: DeviceRecord[];
  screenSummary: ScreenSummaryItem[];
}

export interface EventRecord {
  seqNo: number;
  time: string;
  node: string;
  point: string;
  alias: string;
  pointType: string;
  screen: string;
  status: StatusClass;
  eventInfo: string;
  eventDesc: string;
  action: string;
  ack: boolean;
}

export interface AuditRecord {
  seqNo: number;
  time: string;
  node: string;
  point: string;
  alias: string;
  screen: string;
  status: StatusClass;
  eventInfo: string;
  action: string;
  ack: boolean;
}

export interface LiveReportItem {
  id: number;
  page: number;
  point: string;
  cleanPoint: string;
  description: string;
  status: string;
  statusClass: 'Fire' | 'Supervisory' | 'Trouble' | 'Disabled';
  dateTime: string;
  rawDateTime: string;
  nodeAddress: string;
  pointAddress: string;
  pointType: string;
  deviceCategory: string;
  equipmentCode: string;
  screen: string;
  building: string;
  historicalCount: number;
}

export interface LiveReportData {
  reportTitle: string;
  reportDate: string;
  reportDateLabel: string;
  source: string;
  workstationCounters: {
    fire: number;
    coAlarm: number;
    security: number;
    supervisory: number;
    trouble: number;
    disabled: number;
    preAlarm: number;
    other: number;
    advise: number;
    background: number;
  };
  totalActiveAcked: number;
  items: LiveReportItem[];
}

export interface SimAlert {
  id: string;
  time: string;
  statusClass: 'Fire' | 'Supervisory' | 'Trouble' | 'Disabled';
  point: string;
  nodeAddress: string;
  screen: string;
  building: string;
  description: string;
  acknowledged: boolean;
  silenced: boolean;
}

export interface PinPosition {
  x: number; // percentage 0..100
  y: number; // percentage 0..100
}
