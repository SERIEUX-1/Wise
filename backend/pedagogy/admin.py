from django.contrib import admin

from .models import LessonPack, Placement, RepetitionLog, VocabularyItem, WeeklyBenchmark

admin.site.register(LessonPack)
admin.site.register(Placement)
admin.site.register(VocabularyItem)
admin.site.register(RepetitionLog)
admin.site.register(WeeklyBenchmark)
