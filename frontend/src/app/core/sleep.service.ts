import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SleepRecord, SleepRecordPayload, SleepStats, PaginatedResponse } from '../models/sleep-record.model';

const BASE = '/api/sleep-records/';

@Injectable({ providedIn: 'root' })
export class SleepService {
  constructor(private http: HttpClient) {}

  getAll(params?: { start?: string; end?: string; page?: number }): Observable<PaginatedResponse<SleepRecord>> {
    let httpParams = new HttpParams();
    if (params?.start) httpParams = httpParams.set('start', params.start);
    if (params?.end)   httpParams = httpParams.set('end',   params.end);
    if (params?.page)  httpParams = httpParams.set('page',  params.page.toString());
    return this.http.get<PaginatedResponse<SleepRecord>>(BASE, { params: httpParams });
  }

  getById(id: number): Observable<SleepRecord> {
    return this.http.get<SleepRecord>(`${BASE}${id}/`);
  }

  create(data: SleepRecordPayload): Observable<SleepRecord> {
    return this.http.post<SleepRecord>(BASE, data);
  }

  update(id: number, data: Partial<SleepRecordPayload>): Observable<SleepRecord> {
    return this.http.patch<SleepRecord>(`${BASE}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}${id}/`);
  }

  getStats(): Observable<SleepStats> {
    return this.http.get<SleepStats>(`${BASE}stats/`);
  }
}
