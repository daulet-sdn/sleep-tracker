import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { SleepService } from '../../core/sleep.service';

@Component({
  selector: 'app-sleep-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="layout">
      <nav class="navbar">
        <a routerLink="/dashboard" class="btn btn-outline btn-sm">← Back</a>
        <div class="nav-title">{{ isEdit ? 'Edit record' : 'Add sleep record' }}</div>
        <div></div>
      </nav>

      <main class="main">
        <div class="form-card card">
          <div *ngIf="error" class="alert alert-error">{{ error }}</div>

          <form (ngSubmit)="onSubmit()" #f="ngForm">
            <div class="form-row">
              <div class="form-group">
                <label for="sleep_time">Sleep time</label>
                <input id="sleep_time" name="sleep_time" type="datetime-local"
                  class="form-control"
                  [(ngModel)]="form.sleep_time" required />
              </div>

              <div class="form-group">
                <label for="wake_time">Wake-up time</label>
                <input id="wake_time" name="wake_time" type="datetime-local"
                  class="form-control"
                  [(ngModel)]="form.wake_time" required />
              </div>
            </div>

            <!-- Duration preview -->
            <div class="duration-preview" *ngIf="previewDuration !== null">
              <span class="dur-icon">⏱</span>
              <span>Sleep duration: <strong>{{ previewDuration }} hours</strong></span>
              <span class="dur-hint" [class.dur-warn]="previewDuration < 6">
                {{ previewDuration < 6 ? '⚠ Less than 6h' : previewDuration >= 8 ? '✓ Great!' : '✓ OK' }}
              </span>
            </div>

            <div class="form-group">
              <label>Sleep quality</label>
              <div class="quality-grid">
                <label *ngFor="let q of qualities" class="quality-option" [class.selected]="form.quality === q.value">
                  <input type="radio" name="quality" [value]="q.value" [(ngModel)]="form.quality" required />
                  <span class="q-emoji">{{ q.emoji }}</span>
                  <span class="q-label">{{ q.label }}</span>
                </label>
              </div>
            </div>

            <div class="form-group">
              <label for="notes">Notes (optional)</label>
              <textarea id="notes" name="notes" class="form-control"
                rows="3" placeholder="How did you feel? Any factors that affected sleep?"
                [(ngModel)]="form.notes"></textarea>
            </div>

            <div class="form-actions">
              <a routerLink="/dashboard" class="btn btn-outline">Cancel</a>
              <button type="submit" class="btn btn-primary" [disabled]="loading || f.invalid">
                <span *ngIf="loading" class="spinner"></span>
                {{ loading ? 'Saving…' : (isEdit ? 'Update record' : 'Save record') }}
              </button>
            </div>
          </form>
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
    }
    .nav-title { font-weight: 600; }

    .main { max-width: 600px; margin: 0 auto; width: 100%; padding: 1.5rem 1rem 3rem; }
    .form-card { padding: 2rem; }

    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

    .duration-preview {
      display: flex; align-items: center; gap: 10px;
      background: var(--primary-light); color: var(--primary-dark);
      padding: .75rem 1rem; border-radius: 8px;
      font-size: 14px; margin-bottom: 1rem;
    }
    .dur-icon { font-size: 1.1rem; }
    .dur-hint { margin-left: auto; font-size: 13px; font-weight: 500; color: var(--success); }
    .dur-hint.dur-warn { color: var(--warning); }

    .quality-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .quality-option {
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      padding: .75rem .5rem; border-radius: 10px; border: 1.5px solid var(--border);
      cursor: pointer; transition: all .15s; text-align: center;
    }
    .quality-option:hover { border-color: var(--primary); background: var(--primary-light); }
    .quality-option.selected { border-color: var(--primary); background: var(--primary-light); }
    .quality-option input { display: none; }
    .q-emoji { font-size: 1.5rem; }
    .q-label { font-size: 12px; font-weight: 500; color: var(--text-muted); text-transform: capitalize; }

    textarea.form-control { resize: vertical; min-height: 80px; }

    .form-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 1.5rem; }

    @media (max-width: 480px) {
      .form-row { grid-template-columns: 1fr; }
      .quality-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `],
})
export class SleepFormComponent implements OnInit {
  form = { sleep_time: '', wake_time: '', quality: '', notes: '' };
  isEdit  = false;
  editId  = 0;
  loading = false;
  error   = '';

  qualities = [
    { value: 'poor',      label: 'Poor',      emoji: '😫' },
    { value: 'fair',      label: 'Fair',      emoji: '😐' },
    { value: 'good',      label: 'Good',      emoji: '😊' },
    { value: 'excellent', label: 'Excellent', emoji: '😄' },
  ];

  get previewDuration(): number | null {
    if (!this.form.sleep_time || !this.form.wake_time) return null;
    const diff = new Date(this.form.wake_time).getTime() - new Date(this.form.sleep_time).getTime();
    if (diff <= 0) return null;
    return Math.round((diff / 3600000) * 10) / 10;
  }

  constructor(
    private sleep: SleepService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.editId = +id;
      this.sleep.getById(this.editId).subscribe(r => {
        this.form = {
          sleep_time: this.toLocalInput(r.sleep_time),
          wake_time:  this.toLocalInput(r.wake_time),
          quality:    r.quality,
          notes:      r.notes,
        };
      });
    }
  }

  onSubmit(): void {
    this.error   = '';
    this.loading = true;

    const payload = {
      sleep_time: new Date(this.form.sleep_time).toISOString(),
      wake_time:  new Date(this.form.wake_time).toISOString(),
      quality:    this.form.quality,
      notes:      this.form.notes,
    };

    const req = this.isEdit
      ? this.sleep.update(this.editId, payload)
      : this.sleep.create(payload);

    req.subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        this.loading = false;
        const errs = err.error;
        this.error = typeof errs === 'object'
          ? Object.values(errs).flat().join(' ')
          : 'Something went wrong.';
      },
    });
  }

  private toLocalInput(iso: string): string {
    const d = new Date(iso);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
