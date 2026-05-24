# World Between Us

One Django project. Backend, frontend, static files, API and admin are served together.

## Run with Docker

```bash
docker compose down
docker compose up --build
```

Open:

```text
http://127.0.0.1:8080/
```

Admin:

```text
http://127.0.0.1:8080/admin/
```

Create admin:

```bash
docker compose exec web python manage.py createsuperuser
```

Do not open `http://127.0.0.1:8000/` for local Docker. This project is mapped to `8080`.
If `8000` shows `Page not found` and `config.urls`, another Django project is running there.

## Push to GitHub

```bash
git init
git add .
git commit -m "Prepare Django site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

## Production Docker

Edit `docker-compose.prod.yml`:

- replace `example.kg`
- replace `www.example.kg`
- replace `replace-this-with-a-long-random-secret`

Then run:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

The app inside the container listens on port `8000`.
