from rest_framework import generics

from .models import MissionProfile
from .serializers import MissionProfileSerializer


class MissionProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = MissionProfileSerializer

    def get_object(self):
        obj, _ = MissionProfile.objects.get_or_create(
            user=self.request.user,
            defaults={"mandate": ""},
        )
        return obj
