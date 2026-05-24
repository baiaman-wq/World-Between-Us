import random

from django.conf import settings
from django.contrib.auth.decorators import user_passes_test
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.views.decorators.http import require_POST

from .models import Grievance, Post, SchoolApplication


STICKER_COLORS = ["#FFF9C4", "#F8BBD0", "#C8E6C9", "#B3E5FC", "#D1C4E9", "#FFE0B2", "#E1BEE7"]


def index(request):
    posts = Post.objects.filter(is_published=True).select_related("author").order_by("-created_at")
    grievances = Grievance.objects.filter(is_moderated=True).order_by("-created_at")
    return render(request, "index.html", {"posts": posts, "grievances": grievances})


@user_passes_test(lambda user: user.is_staff)
def create_post(request):
    return redirect("/admin/core/post/add/")


@require_POST
def api_submit_grievance(request):
    text = request.POST.get("text", "").strip()
    author = request.POST.get("author", "").strip() or "анонимно"

    if not text:
        return JsonResponse({"success": False, "error": "Текст жалобы не может быть пустым."}, status=400)
    if len(text) > 500:
        return JsonResponse({"success": False, "error": "Жалоба должна быть не длиннее 500 символов."}, status=400)
    if len(author) > 100:
        return JsonResponse({"success": False, "error": "Имя автора должно быть не длиннее 100 символов."}, status=400)

    grievance = Grievance.objects.create(
        text=text,
        author=author,
        sticker_color=random.choice(STICKER_COLORS),
        is_moderated=getattr(settings, "PUBLIC_GRIEVANCES_AUTO_APPROVE", False),
    )

    return JsonResponse(
        {
            "success": True,
            "moderated": grievance.is_moderated,
            "message": (
                "Жалоба опубликована на стене."
                if grievance.is_moderated
                else "Жалоба отправлена. Администратор проверит ее перед публикацией."
            ),
            "grievance": {
                "id": grievance.id,
                "text": grievance.text,
                "author": grievance.author,
                "sticker_color": grievance.sticker_color,
                "created_at": grievance.created_at.strftime("%d.%m.%Y %H:%M"),
            },
        }
    )


@require_POST
def api_submit_application(request):
    name = request.POST.get("name", "").strip()
    email = request.POST.get("email", "").strip()
    faculty = request.POST.get("faculty", "").strip()
    portfolio_link = request.POST.get("portfolio_link", "").strip()
    essay = request.POST.get("essay", "").strip()

    if not name or not email or not faculty or not essay:
        return JsonResponse({"success": False, "error": "Пожалуйста, заполните все обязательные поля."}, status=400)

    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({"success": False, "error": "Введите корректный email."}, status=400)

    valid_faculties = [choice[0] for choice in SchoolApplication.FACULTY_CHOICES]
    if faculty not in valid_faculties:
        return JsonResponse({"success": False, "error": "Выбрано неверное направление."}, status=400)

    application = SchoolApplication.objects.create(
        name=name,
        email=email,
        faculty=faculty,
        portfolio_link=portfolio_link if portfolio_link else None,
        essay=essay,
    )

    return JsonResponse(
        {
            "success": True,
            "message": (
                f'Заявка на направление "{application.get_faculty_display()}" отправлена. '
                "Мы свяжемся с тобой по email."
            ),
        }
    )
