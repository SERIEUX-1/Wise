from django.urls import path

from .views import (
    DashboardView,
    LessonPackListView,
    PlacementListCreateView,
    ReviewView,
    VocabularyDueView,
    WeeklyBenchmarkListCreateView,
)

urlpatterns = [
    path("placements/", PlacementListCreateView.as_view()),
    path("lessons/", LessonPackListView.as_view()),
    path("vocab/due/", VocabularyDueView.as_view()),
    path("vocab/review/", ReviewView.as_view()),
    path("benchmarks/", WeeklyBenchmarkListCreateView.as_view()),
    path("dashboard/", DashboardView.as_view()),
]
