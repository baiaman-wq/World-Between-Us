from django.contrib import admin

from .models import Grievance, Post, SchoolApplication


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "is_published", "created_at")
    list_filter = ("is_published", "created_at")
    list_editable = ("is_published",)
    search_fields = ("title", "content", "author__username")
    readonly_fields = ("created_at",)

    def save_model(self, request, obj, form, change):
        if not obj.pk and not obj.author_id:
            obj.author = request.user
        super().save_model(request, obj, form, change)


@admin.register(Grievance)
class GrievanceAdmin(admin.ModelAdmin):
    list_display = ("author", "text_excerpt", "created_at", "is_moderated")
    list_filter = ("is_moderated", "created_at")
    list_editable = ("is_moderated",)
    search_fields = ("author", "text")
    readonly_fields = ("created_at",)
    actions = ("approve_selected", "hide_selected")

    @admin.display(description="Текст жалобы")
    def text_excerpt(self, obj):
        return obj.text[:60] + "..." if len(obj.text) > 60 else obj.text

    @admin.action(description="Одобрить выбранные жалобы")
    def approve_selected(self, request, queryset):
        queryset.update(is_moderated=True)

    @admin.action(description="Скрыть выбранные жалобы")
    def hide_selected(self, request, queryset):
        queryset.update(is_moderated=False)


@admin.register(SchoolApplication)
class SchoolApplicationAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "faculty", "is_processed", "submitted_at")
    list_filter = ("faculty", "is_processed", "submitted_at")
    list_editable = ("is_processed",)
    search_fields = ("name", "email", "essay", "admin_note")
    readonly_fields = ("submitted_at",)
