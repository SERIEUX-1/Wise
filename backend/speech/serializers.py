from rest_framework import serializers

from .models import SpeechRecording


class SpeechRecordingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SpeechRecording
        fields = (
            "id",
            "client_id",
            "kind",
            "prompt",
            "transcript",
            "metrics",
            "audio",
            "created_at",
            "uploaded_at",
        )
        read_only_fields = ("id", "uploaded_at")
