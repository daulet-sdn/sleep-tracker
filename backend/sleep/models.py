from django.db import models
from django.contrib.auth.models import User


class SleepRecord(models.Model):
    QUALITY_CHOICES = [
        ('poor',      'Poor'),
        ('fair',      'Fair'),
        ('good',      'Good'),
        ('excellent', 'Excellent'),
    ]

    user       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sleep_records')
    sleep_time = models.DateTimeField()
    wake_time  = models.DateTimeField()
    quality    = models.CharField(max_length=10, choices=QUALITY_CHOICES)
    notes      = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-sleep_time']

    def __str__(self):
        return f"{self.user.username} — {self.sleep_time.date()} ({self.quality})"

    @property
    def duration_hours(self):
        delta = self.wake_time - self.sleep_time
        return round(delta.total_seconds() / 3600, 2)
