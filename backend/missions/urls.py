from django.urls import path

from .views import MissionProfileView

urlpatterns = [path("profile/", MissionProfileView.as_view())]
