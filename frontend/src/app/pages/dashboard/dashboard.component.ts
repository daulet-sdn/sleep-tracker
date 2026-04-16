import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SleepService } from '../../core/sleep.service';
import { AuthService } from '../../core/auth.service';
import { SleepRecord, SleepStats } from '../../models/sleep-record.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="layout">
      <!-- Navbar -->
      <nav class="navbar">
        <div class="nav-brand">🌙 Sleep Tracker</div>
        <div class="nav-right">
          <span class="nav-user">{{ auth.currentUser()?.username }}</span>
          <button class="btn btn-outline btn-sm" (click)="auth.logout()">Sign out</button>
        </div>
      </nav>

      <main class="main">
        <!-- Stats row -->
        <div class="stats-grid" *ngIf="stats">
          <div class="stat-card card">
            <div class="stat-label">Total records</div>
            <div class="stat-value">{{ stats.total }}</div>
          </div>
          <div class="stat-card card">
            <div class="stat-label">Avg sleep duration</div>
            <div class="stat-value">
              {{ stats.avg_duration_hours != null ? (stats.avg_duration_hours + ' hrs') : '—' }}
            </div>
          </div>
          <div class="stat-card card">
            <div class="stat-label">Good / Excellent nights</div>
            <div class="stat-value">
              {{ (stats.quality_breakdown['good'] || 0) + (stats.quality_breakdown['excellent'] || 0) }}
            </div>
          </div>
        </div>

        <!-- Header row -->
        <div class="section-header">
          <h2>Sleep Records</h2>
          <a routerLink="/sleep/new" class="btn btn-primary btn-sm">+ Add record</a>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="empty-state">Loading…</div>

        <!-- Empty -->
        <div *ngIf="!loading && records.length === 0" class="empty-state card">
          <div class="empty-icon">😴</div>
          <p>No sleep records yet.</p>
          <a routerLink="/sleep/new" class="btn btn-primary" style="margin-top:1rem">Add your first record</a>
        </div>

        <!-- Records list -->
        <div class="records-list" *ngIf="!loading && records.length > 0">
          <div class="record-card card" *ngFor="let r of records">
            <div class="record-top">
              <div class="record-date">{{ r.sleep_time | date:'EEE, MMM d' }}</div>
              <span class="badge badge-{{ r.quality }}">{{ r.quality }}</span>
            </div>
            <div class="record-times">
              <span>🌙 {{ r.sleep_time | date:'HH:mm' }}</span>
              <span class="arrow">→</span>
              <span>☀️ {{ r.wake_time | date:'HH:mm' }}</span>
              <span class="duration">{{ r.duration_hours }}h</span>
            </div>
            <div *ngIf="r.notes" class="record-notes">{{ r.notes }}</div>
            <div class="record-actions">
              <a [routerLink]="['/sleep/edit', r.id]" class="btn btn-outline btn-sm">Edit</a>
              <button class="btn btn-danger btn-sm" (click)="delete(r.id)">Delete</button>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination" *ngIf="totalPages > 1">
          <button class="btn btn-outline btn-sm" [disabled]="page <= 1" (click)="loadPage(page - 1)">← Prev</button>
          <span>Page {{ page }} of {{ totalPages }}</span>
          <button class="btn btn-outline btn-sm" [disabled]="page >= totalPages" (click)="loadPage(page + 1)">Next →</button>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .layout { min-height: 100vh; display: flex; flex-direction: column; }

    .navbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: .875rem 1.5rem;
      background: #fff; border-bottom: 1px solid var(--border);
      position: sticky; top: 0; z-index: 10;
    }
    .nav-brand { font-weight: 700; font-size: 1.1rem; }
    .nav-right { display: flex; align-items: center; gap: 12px; }
    .nav-user { font-size: 14px; color: var(--text-muted); }

    .main { max-width: 720px; margin: 0 auto; width: 100%; padding: 1.5rem 1rem 3rem; }

    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 2rem; }
    .stat-card { padding: 1.25rem; }
    .stat-label { font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: .06em; color: var(--text-muted); margin-bottom: .4rem; }
    .stat-value { font-size: 1.75rem; font-weight: 700; color: var(--primary); }

    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
    h2 { font-size: 1.1rem; font-weight: 600; }

    .empty-state { text-align: center; padding: 3rem 1rem; color: var(--text-muted); }
    .empty-icon { font-size: 2.5rem; margin-bottom: .75rem; }

    .records-list { display: flex; flex-direction: column; gap: 12px; }

    .record-card { padding: 1.25rem; }
    .record-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: .6rem; }
    .record-date { font-weight: 600; font-size: 15px; }
    .record-times { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--text-muted); margin-bottom: .5rem; }
    .arrow { color: var(--border); }
    .duration { margin-left: auto; font-weight: 600; color: var(--primary); }
    .record-notes { font-size: 13px; color: var(--text-muted); margin-bottom: .75rem; padding: .5rem .75rem; background: var(--bg); border-radius: 6px; }
    .record-actions { display: flex; gap: 8px; }

    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 1.5rem; font-size: 14px; color: var(--text-muted); }

    @media (max-width: 480px) {
      .stats-grid { grid-template-columns: 1fr 1fr; }
    }
  `],
})
export class DashboardComponent implements OnInit {
  records: SleepRecord[] = [];
  stats:   SleepStats | null = null;
  loading  = true;
  page     = 1;
  pageSize = 10;
  total    = 0;

  get totalPages(): number { return Math.ceil(this.total / this.pageSize); }

  constructor(public auth: AuthService, private sleep: SleepService) {}

  ngOnInit(): void {
    this.loadPage(1);
    this.sleep.getStats().subscribe(s => this.stats = s);
  }

  loadPage(p: number): void {
    this.loading = true;
    this.page    = p;
    this.sleep.getAll({ page: p }).subscribe({
      next: res => {
        this.records = res.results;
        this.total   = res.count;
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  delete(id: number): void {
    if (!confirm('Delete this sleep record?')) return;
    this.sleep.delete(id).subscribe(() => {
      this.records = this.records.filter(r => r.id !== id);
      this.total--;
      this.sleep.getStats().subscribe(s => this.stats = s);
    });
  }
}
