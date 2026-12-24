from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/mission/", include("missions.urls")),
    path("api/pedagogy/", include("pedagogy.urls")),
    path("api/speech/", include("speech.urls")),
    path("api/tutor/", include("tutor.urls")),
    path("api/sync/", include("syncengine.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
