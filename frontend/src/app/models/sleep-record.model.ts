export interface SleepRecord {
  id:             number;
  sleep_time:     string;
  wake_time:      string;
  quality:        'poor' | 'fair' | 'good' | 'excellent';
  notes:          string;
  duration_hours: number;
  created_at:     string;
  updated_at:     string;
}

export interface SleepRecordPayload {
  sleep_time: string;
  wake_time:  string;
  quality:    string;
  notes?:     string;
}

export interface SleepStats {
  total:              number;
  avg_duration_hours: number | null;
  quality_breakdown:  Record<string, number>;
}

export interface PaginatedResponse<T> {
  count:    number;
  next:     string | null;
  previous: string | null;
  results:  T[];
}
