"""Initialize the container once its PostgreSQL dependency is healthy."""
import os
import subprocess
import sys


def main():
    subprocess.run([sys.executable, "manage.py", "migrate", "--noinput"], check=True)
    subprocess.run([sys.executable, "manage.py", "collectstatic", "--noinput"], check=True)
    if os.environ.get("SEED_DEMO", "0") == "1":
        subprocess.run([sys.executable, "manage.py", "seed_demo"], check=True)
    os.execvp(
        "gunicorn",
        ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000",
         "--workers", "2", "--access-logfile", "-", "--error-logfile", "-"],
    )


if __name__ == "__main__":
    main()
