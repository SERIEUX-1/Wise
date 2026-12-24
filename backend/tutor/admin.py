from django.contrib import admin

from .models import KnowledgeSnippet, TutorSession

admin.site.register(TutorSession)
admin.site.register(KnowledgeSnippet)
