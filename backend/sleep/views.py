from rest_framework import viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg, Count
from .models import SleepRecord
from .serializers import SleepRecordSerializer


class SleepRecordViewSet(viewsets.ModelViewSet):
    serializer_class   = SleepRecordSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends    = [filters.OrderingFilter]
    ordering_fields    = ['sleep_time', 'wake_time', 'quality']
    ordering           = ['-sleep_time']

    def get_queryset(self):
        qs = SleepRecord.objects.filter(user=self.request.user)
        # Optional date-range filtering via query params
        start = self.request.query_params.get('start')
        end   = self.request.query_params.get('end')
        if start:
            qs = qs.filter(sleep_time__date__gte=start)
        if end:
            qs = qs.filter(sleep_time__date__lte=end)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        qs = self.get_queryset()
        total = qs.count()
        if total == 0:
            return Response({'total': 0, 'avg_duration_hours': None, 'quality_breakdown': {}})

        records = list(qs.values('quality', 'sleep_time', 'wake_time'))
        durations = []
        quality_count = {}
        for r in records:
            delta = r['wake_time'] - r['sleep_time']
            durations.append(delta.total_seconds() / 3600)
            quality_count[r['quality']] = quality_count.get(r['quality'], 0) + 1

        avg_duration = round(sum(durations) / len(durations), 2) if durations else 0

        return Response({
            'total': total,
            'avg_duration_hours': avg_duration,
            'quality_breakdown': quality_count,
        })
