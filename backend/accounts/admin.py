from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class WiseUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Wise", {"fields": ("ui_language", "target_languages", "timezone", "onboarded_at")}),
    )
