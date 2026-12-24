from rest_framework import serializers

from .models import MissionProfile


class MissionProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = MissionProfile
        fields = ("id", "mandate", "stakeholders", "impediments", "regions", "updated_at")
        read_only_fields = ("id", "updated_at")
