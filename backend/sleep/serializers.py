from rest_framework import serializers
from .models import SleepRecord


class SleepRecordSerializer(serializers.ModelSerializer):
    duration_hours = serializers.ReadOnlyField()

    class Meta:
        model = SleepRecord
        fields = [
            'id', 'sleep_time', 'wake_time',
            'quality', 'notes', 'duration_hours',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, data):
        sleep_time = data.get('sleep_time', getattr(self.instance, 'sleep_time', None))
        wake_time  = data.get('wake_time',  getattr(self.instance, 'wake_time',  None))
        if sleep_time and wake_time and wake_time <= sleep_time:
            raise serializers.ValidationError(
                {'wake_time': 'Wake time must be after sleep time.'}
            )
        return data
