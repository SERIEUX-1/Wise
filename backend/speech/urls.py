from django.urls import path

from .views import SpeechRecordingListCreateView

urlpatterns = [path("recordings/", SpeechRecordingListCreateView.as_view())]
