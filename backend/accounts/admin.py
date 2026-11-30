from django.contrib import admin
from django.db.models import Q, Sum
from django.utils.html import format_html_join

from catalog.models import Activity
from .progression import level_progress

from .models import VolunteerProfile


HOUR_CATEGORIES = (*VolunteerProfile.VOLUNTEER_TYPE_CHOICES, ("uncategorized", "Без тематики"))


def hours_column(code, label):
    @admin.display(description=label, ordering=f"total_{code}")
    def column(obj):
        return getattr(obj, f"total_{code}", None) or 0

    return column


@admin.register(VolunteerProfile)
class VolunteerProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "group",
        "phone",
        "email",
        "balance",
        "confirmed_hours",
        "level",
        *(hours_column(code, label) for code, label in HOUR_CATEGORIES),
    )

    search_fields = ["user__username", "user__first_name", "user__last_name"]
    readonly_fields = ["user", "balance", "confirmed_hours", "level", "hours_by_type", "hours_by_event"]
    list_select_related = ["user"]

    def get_queryset(self, request):
        queryset = super().get_queryset(request)
        choices = VolunteerProfile.VOLUNTEER_TYPE_CHOICES
        approved = Q(user__activities__status=Activity.Status.APPROVED)
        event_type = "user__activities__event__volunteer_type"
        filters = {
            code: Q(**{event_type: code})
            for code, _ in choices
        }
        filters["uncategorized"] = ~Q(**{f"{event_type}__in": [code for code, _ in choices]})
        return queryset.annotate(**{
            f"total_{code}": Sum("user__activities__confirmed_hours", filter=approved & condition)
            for code, condition in filters.items()
        })

    @admin.display(description="Уровень", ordering="confirmed_hours")
    def level(self, obj):
        return level_progress(obj.confirmed_hours)["level"]

    @admin.display(description="Часы по тематикам")
    def hours_by_type(self, obj):
        return format_html_join(
            "", "<div>{}: {} ч.</div>",
            ((label, getattr(obj, f"total_{code}", None) or 0) for code, label in HOUR_CATEGORIES),
        )

    @admin.display(description="Подтверждённые часы по мероприятиям")
    def hours_by_event(self, obj):
        activities = obj.user.activities.filter(status=Activity.Status.APPROVED).select_related("event")
        return format_html_join(
            "", "<div>{} · {} · {} ч.</div>",
            (
                (activity.event.title, activity.event.get_volunteer_type_display() or "Без тематики", activity.confirmed_hours)
                for activity in activities
            ),
        ) or "—"

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
