from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from missions.models import MissionProfile
from speech.models import SpeechRecording


class SyncApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="syncer", password="safe-pass-123")
        self.client.force_authenticate(self.user)

    def test_push_applies_mission_profile(self):
        response = self.client.post(
            "/api/sync/push/",
            {
                "events": [
                    {
                        "client_id": "5e5b9dc4-e97a-45ef-a9e2-8e2a4fc1a2d1",
                        "entity": "mission",
                        "payload": {
                            "mandate": "Expand digital literacy",
                            "stakeholders": ["council"],
                            "impediments": ["funding"],
                            "regions": ["East"],
                        },
                        "client_updated_at": "2026-01-10T10:00:00Z",
                    }
                ]
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        profile = MissionProfile.objects.get(user=self.user)
        self.assertEqual(profile.mandate, "Expand digital literacy")

    def test_push_applies_speech_using_outer_client_id(self):
        response = self.client.post(
            "/api/sync/push/",
            {
                "events": [
                    {
                        "client_id": "8f7e6d5c-4b3a-2910-8171-615141312111",
                        "entity": "speech",
                        "payload": {"kind": "voice", "metrics": {"avgF0": 220}},
                        "client_updated_at": "2026-01-10T10:00:00Z",
                    }
                ]
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        recording = SpeechRecording.objects.get(user=self.user)
        self.assertEqual(str(recording.client_id), "8f7e6d5c-4b3a-2910-8171-615141312111")
