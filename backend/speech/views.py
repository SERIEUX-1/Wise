from django.utils import timezone
from rest_framework import generics

from .models import SpeechRecording
from .serializers import SpeechRecordingSerializer


class SpeechRecordingListCreateView(generics.ListCreateAPIView):
    serializer_class = SpeechRecordingSerializer

    def get_queryset(self):
        qs = SpeechRecording.objects.filter(user=self.request.user).order_by("-created_at")
        kind = self.request.query_params.get("kind")
        if kind:
            qs = qs.filter(kind=kind)
        return qs

    def perform_create(self, serializer):
        created_at = serializer.validated_data.get("created_at") or timezone.now()
        serializer.save(user=self.request.user, created_at=created_at)
