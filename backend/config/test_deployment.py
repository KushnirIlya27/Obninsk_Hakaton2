from tempfile import TemporaryDirectory

from django.core.management import call_command
from django.test import Client, TestCase, override_settings


class DeploymentTests(TestCase):
    def test_bot_configuration_does_not_shadow_django_configuration(self):
        import importlib

        self.assertTrue(hasattr(importlib.import_module("bot.config"), "BotK"))
        self.assertTrue(hasattr(importlib.import_module("config.settings"), "DATABASES"))

    def test_static_admin_assets_and_public_api_with_debug_disabled(self):
        with TemporaryDirectory() as directory:
            with override_settings(DEBUG=False, STATIC_ROOT=directory):
                call_command("collectstatic", verbosity=0, interactive=False)
                client = Client()
                self.assertEqual(client.get("/api/stats/").status_code, 200)
                self.assertEqual(client.get("/admin/login/").status_code, 200)
                for path in (
                    "/static/admin/css/base.css",
                    "/static/css/admin-sidebar.css",
                    "/static/jazzmin/css/main.css",
                ):
                    with self.subTest(path=path):
                        response = client.get(path)
                        self.assertEqual(response.status_code, 200)
                        response.close()
