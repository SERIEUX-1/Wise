from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from missions.models import MissionProfile
from .models import KnowledgeSnippet, TutorSession
from .socratic import followups, generate_question, score_argument


class PromptView(APIView):
    def post(self, request):
        profile, _ = MissionProfile.objects.get_or_create(user=request.user, defaults={"mandate": ""})
        history = list(
            TutorSession.objects.filter(user=request.user).order_by("-created_at").values_list("question", flat=True)[:5]
        )
        data = generate_question(
            {
                "mandate": profile.mandate,
                "stakeholders": profile.stakeholders,
                "impediments": profile.impediments,
            },
            history,
        )
        session = TutorSession.objects.create(user=request.user, question=data["question"])
        return Response({"session_id": session.id, **data})


class EvaluateView(APIView):
    def post(self, request):
        session_id = request.data.get("session_id")
        transcript = request.data.get("transcript", "")
        acoustic = request.data.get("acoustic") or {}
        duration = int(request.data.get("duration_seconds") or 0)
        try:
            session = TutorSession.objects.get(id=session_id, user=request.user)
        except TutorSession.DoesNotExist:
            return Response({"detail": "Unknown session"}, status=status.HTTP_404_NOT_FOUND)
        session.response_transcript = transcript
        session.acoustic = acoustic
        session.argumentation = score_argument(transcript, session.question)
        session.followups = followups(transcript, session.question)
        session.duration_seconds = duration
        session.save()
        return Response(
            {
                "question": session.question,
                "acoustic": session.acoustic,
                "argumentation": session.argumentation,
                "followups": session.followups,
            }
        )


class SessionListView(generics.ListAPIView):
    def get_queryset(self):
        return TutorSession.objects.filter(user=self.request.user).order_by("-created_at")

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()[:30]
        return Response(
            [
                {
                    "id": s.id,
                    "question": s.question,
                    "argumentation": s.argumentation,
                    "acoustic": s.acoustic,
                    "created_at": s.created_at,
                }
                for s in qs
            ]
        )


class KnowledgeFeedView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        items = KnowledgeSnippet.objects.all().order_by("-updated_at")[:20]
        if not items:
            return Response(
                [
                    {
                        "topic": "Last-mile ECD access",
                        "body": "Pair community health workers with radio micro-lessons so caregivers receive coaching when roads flood.",
                        "tags": ["ecd", "rural"],
                    },
                    {
                        "topic": "Digital monitoring without exclusion",
                        "body": "Keep a paper fallback for councils while digitizing only high-frequency indicators first.",
                        "tags": ["governance", "data"],
                    },
                ]
            )
        return Response([{"topic": i.topic, "body": i.body, "source": i.source, "tags": i.tags} for i in items])
