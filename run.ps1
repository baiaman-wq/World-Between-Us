Write-Host "Starting World Between Us..." -ForegroundColor Cyan
Write-Host ""
Write-Host "Site:  http://127.0.0.1:8080/" -ForegroundColor Green
Write-Host "Admin: http://127.0.0.1:8080/admin/" -ForegroundColor Green
Write-Host ""
Write-Host "If http://127.0.0.1:8000/ shows Page not found, ignore it: that is another project." -ForegroundColor Yellow
Write-Host ""

docker compose down
docker compose up --build
