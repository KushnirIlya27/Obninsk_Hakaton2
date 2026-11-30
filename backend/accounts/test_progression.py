from datetime import timedelta
from decimal import Decimal

from django.contrib import admin
from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone

from accounts.models import VolunteerProfile
from accounts.progression import level_progress
from catalog.models import Event
from catalog.services import apply_to_event, review_activity, submit_hours


class ProgressionIntegrationTests(TestCase):
    def test_level_boundaries(self):
        for hours, expected in [("0", 1), ("1.9", 1), ("2", 2), ("5", 3), ("9", 4)]:
            with self.subTest(hours=hours):
                self.assertEqual(level_progress(Decimal(hours))["level"], expected)

    def test_approval_updates_admin_profile_and_all_leaderboard_periods(self):
        volunteer = User.objects.create_user("progress-volunteer")
        coordinator = User.objects.create_superuser("progress-coordinator")
        event = Event.objects.create(
            title="Экология", location="ИАТЭ", volunteer_type="environmental",
            starts_at=timezone.now() - timedelta(hours=6),
            ends_at=timezone.now() - timedelta(hours=5),
        )
        activity, _ = apply_to_event(volunteer=volunteer, event_id=event.pk)
        submit_hours(volunteer=volunteer, activity_id=activity.pk, hours="5", report_text="Помощь")
        review_activity(coordinator=coordinator, activity_id=activity.pk, decision="approved", hours="5")
        self.client.force_login(volunteer)
        profile = self.client.get("/api/me/").json()
        self.assertEqual(profile["level_progress"]["level"], 3)
        self.assertIn("achievements", profile)
        for period in ("all", "month", "half"):
            results = self.client.get("/api/leaderboard/", {"period": period}).json()["results"]
            row = next(item for item in results if item["username"] == volunteer.username)
            self.assertEqual(row["level"], 3)
        model_admin = admin.site.get_model_admin(VolunteerProfile)
        card = model_admin.get_queryset(None).get(user=volunteer)
        self.assertEqual(card.total_environmental, Decimal("5"))
        columns = [column for column in model_admin.list_display if callable(column)]
        self.assertEqual(len(columns), 8)
        self.assertEqual([column(card) for column in columns], [0, Decimal("5"), 0, 0, 0, 0, 0, 0])
        self.assertIn("Экология", model_admin.hours_by_event(card))
        self.client.force_login(coordinator)
        self.assertEqual(self.client.get("/admin/accounts/volunteerprofile/").status_code, 200)

    def test_ranking_periods_ties_and_earned_coins(self):
        from catalog.models import Activity

        coordinator = User.objects.create_superuser("rank-coordinator")
        for name, hours, days in [("anna", 5, 2), ("boris", 5, 2), ("old", 10, 200)]:
            volunteer = User.objects.create_user(name)
            event = Event.objects.create(
                title=name, location="Test", starts_at=timezone.now() - timedelta(days=201),
                coins_per_hour=20,
            )
            activity, _ = apply_to_event(volunteer=volunteer, event_id=event.pk)
            submit_hours(volunteer=volunteer, activity_id=activity.pk, hours=hours, report_text="Help")
            review_activity(coordinator=coordinator, activity_id=activity.pk, decision="approved", hours=hours)
            Activity.objects.filter(pk=activity.pk).update(reviewed_at=timezone.now() - timedelta(days=days))
            VolunteerProfile.objects.filter(user=volunteer).update(balance=0)
        rows = self.client.get("/api/leaderboard/?period=all").json()["results"]
        self.assertEqual([row["rank"] for row in rows], [1, 2, 2])
        self.assertEqual([row["coins"] for row in rows], [200, 100, 100])
        recent = self.client.get("/api/leaderboard/?period=month").json()["results"]
        self.assertEqual([row["username"] for row in recent], ["anna", "boris"])
        self.assertEqual([row["rank"] for row in recent], [1, 1])
        self.assertEqual(recent[0]["achievements_count"], rows[1]["achievements_count"])
        self.client.force_login(User.objects.get(username="anna"))
        achievements = self.client.get("/api/me/").json()["achievements"]
        self.assertTrue(next(item for item in achievements if item["id"] == "saver")["unlocked"])
        self.assertEqual(self.client.get("/api/leaderboard/?period=invalid").status_code, 400)
