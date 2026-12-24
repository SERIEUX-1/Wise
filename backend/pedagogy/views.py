from datetime import timedelta

from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import LessonPack, Placement, RepetitionLog, VocabularyItem, WeeklyBenchmark
from .serializers import (
    LessonPackSerializer,
    PlacementSerializer,
    RepetitionLogSerializer,
    VocabularyItemSerializer,
    WeeklyBenchmarkSerializer,
)


class PlacementListCreateView(generics.ListCreateAPIView):
    serializer_class = PlacementSerializer

    def get_queryset(self):
        qs = Placement.objects.filter(user=self.request.user).order_by("-taken_at")
        language = self.request.query_params.get("language")
        if language:
            qs = qs.filter(language=language)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class LessonPackListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = LessonPackSerializer
    queryset = LessonPack.objects.all().order_by("language", "cefr", "skill")

    def get_queryset(self):
        qs = super().get_queryset()
        for key in ("language", "skill", "cefr"):
            value = self.request.query_params.get(key)
            if value:
                qs = qs.filter(**{key: value})
        return qs


class VocabularyDueView(APIView):
    def get(self, request):
        now = timezone.now()
        language = request.query_params.get("language")
        logs = RepetitionLog.objects.filter(user=request.user, due_at__lte=now).select_related("item")
        if language:
            logs = logs.filter(item__language=language)
        if not logs.exists():
            items = VocabularyItem.objects.all()
            if language:
                items = items.filter(language=language)
            for item in items[:12]:
                RepetitionLog.objects.get_or_create(
                    user=request.user,
                    item=item,
                    defaults={"due_at": now},
                )
            logs = RepetitionLog.objects.filter(user=request.user, due_at__lte=now).select_related("item")
            if language:
                logs = logs.filter(item__language=language)
        return Response(RepetitionLogSerializer(logs[:20], many=True).data)


class ReviewView(APIView):
    def post(self, request):
        item_id = request.data.get("item_id")
        try:
            item = VocabularyItem.objects.get(pk=item_id)
        except (VocabularyItem.DoesNotExist, TypeError, ValueError):
            return Response({"item_id": ["A valid vocabulary item is required."]}, status=status.HTTP_400_BAD_REQUEST)
        try:
            rating = int(request.data.get("last_rating", 3))
        except (TypeError, ValueError):
            return Response({"last_rating": ["A whole-number rating is required."]}, status=status.HTTP_400_BAD_REQUEST)
        rating = max(1, min(5, rating))
        log, _ = RepetitionLog.objects.get_or_create(
            user=request.user,
            item=item,
            defaults={"due_at": timezone.now()},
        )
        interval_days = {1: 0, 2: 1, 3: 3, 4: 7, 5: 21}.get(rating, 1)
        log.last_rating = rating
        log.reps += 1
        if rating <= 2:
            log.lapses += 1
        log.stability = min(40, log.stability + rating)
        log.due_at = timezone.now() + timedelta(days=interval_days)
        log.save()
        return Response(RepetitionLogSerializer(log).data)


class WeeklyBenchmarkListCreateView(generics.ListCreateAPIView):
    serializer_class = WeeklyBenchmarkSerializer

    def get_queryset(self):
        return WeeklyBenchmark.objects.filter(user=self.request.user).order_by("-week_start")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DashboardView(APIView):
    def get(self, request):
        placements = Placement.objects.filter(user=request.user).order_by("language", "skill", "-taken_at")
        latest = {}
        for p in placements:
            key = f"{p.language}:{p.skill}"
            if key not in latest:
                latest[key] = PlacementSerializer(p).data
        benches = WeeklyBenchmark.objects.filter(user=request.user).order_by("-week_start")[:12]
        return Response(
            {
                "placements": list(latest.values()),
                "benchmarks": WeeklyBenchmarkSerializer(benches, many=True).data,
            }
        )
