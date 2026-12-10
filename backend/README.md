# Portfolio API

The API stores all portfolio content. Startup creates only the initial administrator and an empty profile; projects, skills, experience, education, achievements and articles start empty.

## Persistent local setup

From the repository root, run PowerShell:

```powershell
./backend/start-local.ps1
```

The real API runs at `http://localhost:5000`, using SQLite at `.tmp-preview/local-data/portfolio.db`. Content and login keys survive restarts. This script overrides the PostgreSQL connection and uses local file storage; it does not connect to the remote database in application settings.

Sign in through the frontend admin using the initial account `admin@gmail.com` / `Admin@12345!`. Existing accounts are never reset on startup. Set your profile, upload your own portrait and CV, add content, and publish homepage settings in the dashboard.

Local uploads are served by the API from `Portfolio.API/wwwroot/uploads`. The stored URL is relative to the API origin, so uploaded files work when the API address changes. Keep both the database and uploaded files when moving a local installation.

## Image uploads

New uploaded photos are decoded and saved as WebP for both local storage and Cloudinary. Large images are resized to at most 2560 pixels on the longest side without cropping or stretching; smaller images are not enlarged. The optimizer preserves orientation and transparency and removes unnecessary metadata. The returned `.webp` URL is used directly by the dashboard and public pages. Browser-supported images are also optimized before upload to reduce transfer time; formats the browser cannot decode are processed by the API.

Image uploads accept up to 25 MB. Corrupt or unsupported image data returns a validation error rather than storing the original file under a different extension. Existing images and pasted external URLs are not rewritten; uploading a replacement creates an optimized WebP. Résumé PDFs retain their original document bytes and continue to use API storage.

## Production PostgreSQL

The default provider remains PostgreSQL. Configure `Database__Provider=PostgreSQL`, `ConnectionStrings__DefaultConnection`, and JWT settings for your deployment. PostgreSQL uses the existing EF migrations. `Storage__Provider=Local` explicitly selects local uploads; otherwise configured Cloudinary credentials select Cloudinary for images. PDFs remain in API storage.

Run verification with:

```powershell
dotnet test backend/Portfolio.Tests
```
