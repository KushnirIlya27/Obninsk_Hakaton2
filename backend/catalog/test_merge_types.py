from importlib import import_module
from types import SimpleNamespace

from django.apps import apps
from django.db import connection
from django.test import TestCase
from django.utils import timezone

from .models import Event, EventTemplate


class LegacyEventTypeMergeTests(TestCase):
    def test_legacy_types_are_copied_without_overwriting_current_choices(self):
        event = Event.objects.create(
            title="Legacy", location="Test", starts_at=timezone.now(), type_event="Экологическое"
        )
        template = EventTemplate.objects.create(
            title="Legacy template", location="Test", type_event="Социальное"
        )
        current = Event.objects.create(
            title="Current", location="Test", starts_at=timezone.now(),
            type_event="Экологическое", volunteer_type="sports",
        )
        migration = import_module("catalog.migrations.0004_merge_legacy_event_types")
        for _ in range(2):
            migration.copy_legacy_types(apps, SimpleNamespace(connection=connection))
        event.refresh_from_db()
        template.refresh_from_db()
        current.refresh_from_db()
        self.assertEqual(event.volunteer_type, "environmental")
        self.assertEqual(template.volunteer_type, "social")
        self.assertEqual(current.volunteer_type, "sports")
        self.assertEqual(event.type_event, "Экологическое")
