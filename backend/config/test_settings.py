"""Run tests in an isolated PostgreSQL database."""

from .settings import *  # noqa: F403

DATABASES["default"]["TEST"] = {"NAME": "test_volunteering"}
