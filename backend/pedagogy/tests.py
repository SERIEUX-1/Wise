from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import RepetitionLog, VocabularyItem


class PedagogyApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="learner", password="safe-pass-123")
        self.client.force_authenticate(self.user)
        self.item = VocabularyItem.objects.create(
            language="en",
            lemma="community",
            ipa="/community/",
            translation_rw="abaturage",
            cefr="A2",
        )

    def test_due_vocab_creates_a_repetition_log(self):
        response = self.client.get("/api/pedagogy/vocab/due/?language=en")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["item"]["id"], self.item.id)

    def test_review_accepts_item_and_rating(self):
        response = self.client.post(
            "/api/pedagogy/vocab/review/",
            {"item_id": self.item.id, "last_rating": 4},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        log = RepetitionLog.objects.get(user=self.user, item=self.item)
        self.assertEqual(log.reps, 1)
        self.assertEqual(log.last_rating, 4)
        self.assertGreater(log.due_at, timezone.now())

    def test_review_rejects_unknown_item(self):
        response = self.client.post(
            "/api/pedagogy/vocab/review/",
            {"item_id": 999999, "last_rating": 3},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
