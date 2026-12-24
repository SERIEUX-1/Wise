from django.conf import settings
from django.db import models


class MissionProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mission")
    mandate = models.TextField()
    stakeholders = models.JSONField(default=list)
    impediments = models.JSONField(default=list)
    regions = models.JSONField(default=list)
    updated_at = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Mission for {self.user}"
