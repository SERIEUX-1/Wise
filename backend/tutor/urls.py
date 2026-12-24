from django.urls import path

from .views import EvaluateView, KnowledgeFeedView, PromptView, SessionListView

urlpatterns = [
    path("prompt/", PromptView.as_view()),
    path("evaluate/", EvaluateView.as_view()),
    path("sessions/", SessionListView.as_view()),
    path("knowledge/", KnowledgeFeedView.as_view()),
]
