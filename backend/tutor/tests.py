from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import TutorSession


class TutorApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="leader", password="safe-pass-123")
        self.client.force_authenticate(self.user)

    def test_prompt_creates_session(self):
        response = self.client.post("/api/tutor/prompt/", {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("session_id", response.data)
        self.assertIn("question", response.data)
        self.assertTrue(TutorSession.objects.filter(user=self.user).exists())

    def test_evaluate_returns_dual_scorecards(self):
        prompt = self.client.post("/api/tutor/prompt/", {}, format="json")
        response = self.client.post(
            "/api/tutor/evaluate/",
            {
                "session_id": prompt.data["session_id"],
                "transcript": "We will fund facilitator training and measure monthly community access.",
                "acoustic": {"fillers": 1, "wpm": 145},
                "duration_seconds": 75,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("acoustic", response.data)
        self.assertIn("argumentation", response.data)
        self.assertIn("followups", response.data)
