# Full-Stack Portfolio CMS — Md. Rifatul Islam

A production-quality, modern, responsive personal portfolio website with a complete **Admin Dashboard / Content Management System (CMS)** built for **Md. Rifatul Islam** (`Software Engineer | .NET Developer`).

The portfolio content is **100% dynamic** and manageable from the Admin Dashboard without touching source code.

---

## 🚀 Tech Stack

### Backend
- **Framework**: ASP.NET Core 9 Web API (C#)
- **Architecture**: Clean Architecture (`Domain`, `Application`, `Infrastructure`, `API`)
- **Database**: PostgreSQL with Entity Framework Core 9
- **Security**: ASP.NET Core Identity & JWT Bearer Token Authentication
- **Validation**: FluentValidation
- **File Storage**: Cloudinary API with fallback local handler
- **API Docs**: Swagger / OpenAPI with JWT Authorization scheme
- **Testing**: xUnit, FluentAssertions, Moq

### Frontend
- **Framework**: Next.js 15 (App Router, Server & Client Components)
- **Language**: TypeScript
- **Styling**: Tailwind CSS & Lucide Icons
- **Forms & Validation**: React Hook Form + Zod
- **SEO**: Dynamic metadata, OpenGraph tags, `sitemap.xml`, `robots.txt`

---

## 🏛️ Project Architecture

```text
Portfolio/
├── backend/
│   ├── Portfolio.Domain/          # Core Domain Entities (Profile, Skill, Project, Achievement, Experience, Education, Blog, Contact)
│   ├── Portfolio.Application/     # Use Cases, DTOs, Service Interfaces, FluentValidators
│   ├── Portfolio.Infrastructure/  # EF Core DbContext, PostgreSQL Persistence, Identity, JWT Generator, Cloudinary Service
│   ├── Portfolio.API/             # REST Controllers, Swagger UI, Global Exception Middleware, CORS
│   └── Portfolio.Tests/           # Unit Tests (xUnit + Moq)
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── (public)/          # /, /about, /projects, /achievements, /experience, /education, /skills, /blog, /contact
    │   │   └── admin/             # /admin/login, /admin overview, profile, projects, achievements, skills, blog, messages
    │   ├── components/            # Navbars, Footers, UI Components, Icons
    │   ├── services/              # API Client & Services
    │   └── types/                 # TypeScript API Models
```

---

## 🔐 Default Admin Credentials

On backend startup, the database is automatically migrated and seeded with:

- **Admin Email**: `admin@rifatul.dev`
- **Password**: `Admin@123456`
- **Seeded Content**: Realistic developer profile for **Md. Rifatul Islam**, categorized skills, projects, achievements, work experience, education, and technical blog posts.

---

## 🛠️ How to Run Locally

### 1. Backend API (ASP.NET Core 9)
```bash
cd backend
dotnet restore
dotnet run --project Portfolio.API
```
- API Swagger documentation will be live at: `http://localhost:5000/swagger`

### 2. Frontend Web App (Next.js 15)
```bash
cd frontend
npm install
npm run dev
```
- Public Portfolio site: `http://localhost:3000`
- Admin CMS Dashboard: `http://localhost:3000/admin/login`

---

## ⚙️ Environment Variables (`.env.example`)

### Backend (`appsettings.json`)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=portfoliodb;Username=postgres;Password=postgres"
  },
  "Jwt": {
    "SecretKey": "SuperSecretKeyForPortfolioPortfolioCMS_2026_Minimum32CharsLength!",
    "Issuer": "PortfolioAPI",
    "Audience": "PortfolioFrontend",
    "ExpiryInMinutes": 1440
  },
  "Cloudinary": {
    "CloudName": "YOUR_CLOUDINARY_CLOUD_NAME",
    "ApiKey": "YOUR_CLOUDINARY_API_KEY",
    "ApiSecret": "YOUR_CLOUDINARY_API_SECRET"
  }
}
```

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🧪 Running Automated Tests
```bash
dotnet test backend/Portfolio.Tests
```

---

## 📄 License
MIT License. Created for Md. Rifatul Islam.
