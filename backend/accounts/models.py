from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class UiLanguage(models.TextChoices):
        RW = "rw", "Kinyarwanda"
        EN = "en", "English"
        FR = "fr", "French"

    ui_language = models.CharField(max_length=8, choices=UiLanguage.choices, default=UiLanguage.RW)
    target_languages = models.JSONField(default=list)
    timezone = models.CharField(max_length=64, default="Africa/Kigali")
    onboarded_at = models.DateTimeField(null=True, blank=True)

    def save(self, *args, **kwargs):
        if not self.target_languages:
            self.target_languages = ["en", "fr"]
        super().save(*args, **kwargs)
