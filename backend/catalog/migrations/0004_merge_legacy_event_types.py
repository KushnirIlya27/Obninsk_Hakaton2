from django.db import migrations, models
from django.db.models import Q


def copy_legacy_types(apps, schema_editor):
    types = {
        "социальное": "social",
        "экологическое": "environmental",
        "культурное": "cultural",
        "культурное (творческое)": "cultural",
        "событийное": "event",
        "спортивное": "sports",
        "зооволонтёрство": "zoo",
        "научное": "scientific",
    }
    types.update({value: value for value in tuple(types.values())})
    for model_name in ("Event", "EventTemplate"):
        model = apps.get_model("catalog", model_name)
        rows = model.objects.using(schema_editor.connection.alias).filter(
            Q(volunteer_type__isnull=True) | Q(volunteer_type="")
        )
        for row in rows.iterator():
            value = types.get(row.type_event.strip().lower())
            if value:
                model.objects.using(schema_editor.connection.alias).filter(
                    pk=row.pk, volunteer_type=row.volunteer_type
                ).update(volunteer_type=value)


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0002_event_volunteer_type_eventtemplate_volunteer_type"),
        ("catalog", "0003_eventtemplate_type_event"),
    ]

    operations = [
        migrations.AlterField(
            model_name=model_name,
            name="type_event",
            field=models.CharField(
                "Архивная тематика", max_length=200, blank=True, default="", editable=False
            ),
        )
        for model_name in ("event", "eventtemplate")
    ] + [migrations.RunPython(copy_legacy_types, migrations.RunPython.noop)]
