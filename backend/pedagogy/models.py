from django.conf import settings
from django.db import models


class Cefr(models.TextChoices):
    A1 = "A1"
    A2 = "A2"
    B1 = "B1"
    B2 = "B2"
    C1 = "C1"
    C2 = "C2"


class Skill(models.TextChoices):
    LISTENING = "listening"
    READING = "reading"
    WRITING = "writing"
    SPEAKING = "speaking"


class LanguageCode(models.TextChoices):
    EN = "en"
    FR = "fr"


class Placement(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="placements")
    language = models.CharField(max_length=8, choices=LanguageCode.choices)
    skill = models.CharField(max_length=16, choices=Skill.choices)
    cefr = models.CharField(max_length=2, choices=Cefr.choices)
    score = models.FloatField()
    details = models.JSONField(default=dict)
    taken_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=["user", "language", "skill", "-taken_at"])]


class WeeklyBenchmark(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="benchmarks")
    week_start = models.DateField()
    language_competency = models.FloatField(default=0)
    resonance_stability = models.FloatField(default=0)
    filler_reduction = models.FloatField(default=0)
    argumentation = models.FloatField(default=0)
    radar = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "week_start")


class LessonPack(models.Model):
    language = models.CharField(max_length=8, choices=LanguageCode.choices)
    skill = models.CharField(max_length=16, choices=Skill.choices)
    cefr = models.CharField(max_length=2, choices=Cefr.choices)
    slug = models.SlugField(unique=True)
    titles = models.JSONField(default=dict)
    content = models.JSONField(default=dict)
    version = models.PositiveIntegerField(default=1)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.slug


class VocabularyItem(models.Model):
    language = models.CharField(max_length=8, choices=LanguageCode.choices)
    lemma = models.CharField(max_length=128)
    ipa = models.CharField(max_length=128, blank=True)
    translation_rw = models.CharField(max_length=256)
    translation_en = models.CharField(max_length=256, blank=True)
    translation_fr = models.CharField(max_length=256, blank=True)
    example = models.TextField(blank=True)
    audio_url = models.URLField(blank=True)
    cefr = models.CharField(max_length=2, choices=Cefr.choices, default=Cefr.A1)

    class Meta:
        unique_together = ("language", "lemma")


class RepetitionLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="repetitions")
    item = models.ForeignKey(VocabularyItem, on_delete=models.CASCADE, related_name="logs")
    due_at = models.DateTimeField()
    stability = models.FloatField(default=0)
    difficulty = models.FloatField(default=5)
    retrievability = models.FloatField(default=1)
    last_rating = models.PositiveSmallIntegerField(default=0)
    reps = models.PositiveIntegerField(default=0)
    lapses = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "item")
