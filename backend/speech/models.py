from django.conf import settings
from django.db import models


class SpeechRecording(models.Model):
    class Kind(models.TextChoices):
        PLACEMENT = "placement"
        VOICE = "voice"
        SPEAKING = "speaking"
        SINGING = "singing"
        COMPARISON = "comparison"
        IMPROMPTU = "impromptu"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="recordings")
    client_id = models.UUIDField(unique=True, null=True, blank=True)
    kind = models.CharField(max_length=24, choices=Kind.choices)
    prompt = models.TextField(blank=True)
    transcript = models.TextField(blank=True)
    metrics = models.JSONField(default=dict)
    audio = models.FileField(upload_to="speech/%Y/%m/", blank=True)
    created_at = models.DateTimeField()
    uploaded_at = models.DateTimeField(auto_now_add=True)
