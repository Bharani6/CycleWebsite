export type MetricTone = 'primary' | 'success' | 'warning' | 'info';
export type TrendDirection = 'up' | 'down' | 'neutral';

export interface DashboardMetric {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly changeLabel: string;
  readonly trend: TrendDirection;
  readonly icon: string;
  readonly tone: MetricTone;
}

export interface MonthlyActivityPoint {
  readonly month: string;
  readonly value: number;
  readonly percentage: number;
}

export interface ActivityFeedItem {
  readonly id: string;
  readonly actor: string;
  readonly action: string;
  readonly category: string;
  readonly timestamp: string;
  readonly tone: MetricTone;
}

export interface DashboardOverview {
  readonly metrics: readonly DashboardMetric[];
  readonly monthlyActivity: readonly MonthlyActivityPoint[];
  readonly recentActivity: readonly ActivityFeedItem[];
  readonly lastUpdated: string;
}
