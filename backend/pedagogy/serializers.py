from rest_framework import serializers

from .models import LessonPack, Placement, RepetitionLog, VocabularyItem, WeeklyBenchmark


class PlacementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Placement
        fields = ("id", "language", "skill", "cefr", "score", "details", "taken_at")
        read_only_fields = ("id", "taken_at")


class WeeklyBenchmarkSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeeklyBenchmark
        fields = (
            "id",
            "week_start",
            "language_competency",
            "resonance_stability",
            "filler_reduction",
            "argumentation",
            "radar",
            "created_at",
        )


class LessonPackSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonPack
        fields = ("id", "language", "skill", "cefr", "slug", "titles", "content", "version", "updated_at")


class VocabularyItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = VocabularyItem
        fields = (
            "id",
            "language",
            "lemma",
            "ipa",
            "translation_rw",
            "translation_en",
            "translation_fr",
            "example",
            "audio_url",
            "cefr",
        )


class RepetitionLogSerializer(serializers.ModelSerializer):
    item = VocabularyItemSerializer(read_only=True)
    item_id = serializers.PrimaryKeyRelatedField(queryset=VocabularyItem.objects.all(), source="item", write_only=True)

    class Meta:
        model = RepetitionLog
        fields = (
            "id",
            "item",
            "item_id",
            "due_at",
            "stability",
            "difficulty",
            "retrievability",
            "last_rating",
            "reps",
            "lapses",
            "updated_at",
        )
