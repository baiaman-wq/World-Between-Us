from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0003_add_db_indexes"),
    ]

    operations = [
        migrations.AddField(
            model_name="post",
            name="is_published",
            field=models.BooleanField(default=True, verbose_name="Опубликовано"),
        ),
        migrations.AddField(
            model_name="schoolapplication",
            name="admin_note",
            field=models.TextField(blank=True, verbose_name="Заметка администратора"),
        ),
        migrations.AddField(
            model_name="schoolapplication",
            name="is_processed",
            field=models.BooleanField(default=False, verbose_name="Обработана"),
        ),
        migrations.AlterField(
            model_name="grievance",
            name="is_moderated",
            field=models.BooleanField(default=False, verbose_name="Одобрено модерацией"),
        ),
        migrations.RemoveIndex(
            model_name="post",
            name="post_created_desc_idx",
        ),
        migrations.AddIndex(
            model_name="post",
            index=models.Index(fields=["is_published", "-created_at"], name="post_pub_created_idx"),
        ),
        migrations.AddIndex(
            model_name="schoolapplication",
            index=models.Index(fields=["is_processed", "-submitted_at"], name="application_status_idx"),
        ),
    ]
