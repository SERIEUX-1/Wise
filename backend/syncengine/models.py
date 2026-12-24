from django.conf import settings
from django.db import models


class SyncEvent(models.Model):
    """Buffered client mutations resolved with last-write-wins timestamps."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sync_events")
    client_id = models.UUIDField()
    entity = models.CharField(max_length=64)
    payload = models.JSONField(default=dict)
    client_updated_at = models.DateTimeField()
    applied_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=16, default="applied")

    class Meta:
        unique_together = ("user", "client_id")
