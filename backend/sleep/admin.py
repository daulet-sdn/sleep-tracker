from django.contrib import admin
from .models import SleepRecord


@admin.register(SleepRecord)
class SleepRecordAdmin(admin.ModelAdmin):
    list_display  = ['user', 'sleep_time', 'wake_time', 'quality', 'duration_hours']
    list_filter   = ['quality', 'user']
    search_fields = ['user__username', 'notes']
    ordering      = ['-sleep_time']
