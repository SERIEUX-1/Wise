from django.conf import settings
from django.db import models


class TutorSession(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="tutor_sessions")
    question = models.TextField()
    response_transcript = models.TextField(blank=True)
    acoustic = models.JSONField(default=dict)
    argumentation = models.JSONField(default=dict)
    followups = models.JSONField(default=list)
    duration_seconds = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)


class KnowledgeSnippet(models.Model):
    topic = models.CharField(max_length=256)
    source = models.CharField(max_length=512, blank=True)
    body = models.TextField()
    tags = models.JSONField(default=list)
    updated_at = models.DateTimeField(auto_now=True)
