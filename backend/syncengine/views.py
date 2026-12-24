from datetime import timedelta

from django.utils.dateparse import parse_datetime
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from pedagogy.models import Placement, RepetitionLog, VocabularyItem, WeeklyBenchmark
from speech.models import SpeechRecording

from .models import SyncEvent


class PushView(APIView):
    def post(self, request):
        events = request.data.get("events") or []
        applied = []
        for event in events:
            client_id = event.get("client_id")
            entity = event.get("entity")
            payload = event.get("payload") or {}
            ts = parse_datetime(event.get("client_updated_at") or "")
            if not client_id or not entity or not ts:
                continue
            obj, created = SyncEvent.objects.get_or_create(
                user=request.user,
                client_id=client_id,
                defaults={"entity": entity, "payload": payload, "client_updated_at": ts},
            )
            if not created and obj.client_updated_at >= ts:
                applied.append({"client_id": str(client_id), "status": "ignored_older"})
                continue
            obj.entity = entity
            obj.payload = payload
            obj.client_updated_at = ts
            obj.status = "applied"
            obj.save()
            _apply(request.user, entity, payload, ts, obj.client_id)
            applied.append({"client_id": str(client_id), "status": "applied"})
        return Response({"applied": applied})


def _apply(user, entity, payload, ts, client_id=None):
    if entity == "speech":
        SpeechRecording.objects.update_or_create(
            client_id=payload.get("client_id") or client_id,
            defaults={
                "user": user,
                "kind": payload.get("kind", "voice"),
                "prompt": payload.get("prompt", ""),
                "transcript": payload.get("transcript", ""),
                "metrics": payload.get("metrics") or {},
                "created_at": ts,
            },
        )
    elif entity == "placement":
        Placement.objects.create(
            user=user,
            language=payload.get("language", "en"),
            skill=payload.get("skill", "speaking"),
            cefr=payload.get("cefr", "A1"),
            score=payload.get("score", 0),
            details=payload.get("details") or {},
        )
    elif entity == "review":
        item_id = payload.get("item_id")
        if item_id:
            item = VocabularyItem.objects.filter(id=item_id).first()
            if item:
                try:
                    rating = max(1, min(5, int(payload.get("last_rating", 3))))
                except (TypeError, ValueError):
                    rating = 3
                interval_days = {1: 0, 2: 1, 3: 3, 4: 7, 5: 21}.get(rating, 1)
                log, _ = RepetitionLog.objects.update_or_create(
                    user=user,
                    item=item,
                    defaults={
                        "due_at": ts,
                        "last_rating": rating,
                    },
                )
                log.due_at = ts + timedelta(days=interval_days)
                log.reps = log.reps + 1
                log.save()
    elif entity == "benchmark":
        WeeklyBenchmark.objects.update_or_create(
            user=user,
            week_start=payload.get("week_start"),
            defaults={
                "language_competency": payload.get("language_competency", 0),
                "resonance_stability": payload.get("resonance_stability", 0),
                "filler_reduction": payload.get("filler_reduction", 0),
                "argumentation": payload.get("argumentation", 0),
                "radar": payload.get("radar") or {},
            },
        )
    elif entity == "mission":
        from missions.models import MissionProfile

        MissionProfile.objects.update_or_create(
            user=user,
            defaults={
                "mandate": payload.get("mandate", ""),
                "stakeholders": payload.get("stakeholders") or [],
                "impediments": payload.get("impediments") or [],
                "regions": payload.get("regions") or [],
            },
        )


class PullView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from pedagogy.serializers import LessonPackSerializer, VocabularyItemSerializer
        from pedagogy.models import LessonPack, VocabularyItem

        return Response(
            {
                "lessons": LessonPackSerializer(LessonPack.objects.all(), many=True).data,
                "vocabulary": VocabularyItemSerializer(VocabularyItem.objects.all(), many=True).data,
            }
        )
