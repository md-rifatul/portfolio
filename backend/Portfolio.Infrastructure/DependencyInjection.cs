using System;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Portfolio.Application.Interfaces;
using Portfolio.Infrastructure.Identity;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Services;

namespace Portfolio.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
        {
            // SQLite is opt-in for a persistent local CMS; deployments keep PostgreSQL.
            var provider = configuration["Database:Provider"] ?? "PostgreSQL";
            var rawConnectionString = configuration.GetConnectionString("DefaultConnection");
            if (provider.Equals("Sqlite", StringComparison.OrdinalIgnoreCase))
            {
                if (string.IsNullOrWhiteSpace(rawConnectionString))
                    throw new InvalidOperationException("A SQLite database file must be configured in ConnectionStrings:DefaultConnection.");
                services.AddDbContext<ApplicationDbContext>(options => options.UseSqlite(rawConnectionString));
            }
            else if (provider.Equals("PostgreSQL", StringComparison.OrdinalIgnoreCase))
            {
                var connectionString = FormatConnectionString(rawConnectionString
                    ?? "Host=localhost;Database=portfoliodb;Username=postgres;Password=postgres");
                services.AddDbContext<ApplicationDbContext>(options => options.UseNpgsql(connectionString));
            }
            else throw new InvalidOperationException("Database:Provider must be PostgreSQL or Sqlite.");

            // Configure Identity
            services.AddIdentity<ApplicationUser, IdentityRole>(options =>
            {
                options.Password.RequireDigit = true;
                options.Password.RequiredLength = 6;
                options.Password.RequireNonAlphanumeric = false;
                options.Password.RequireUppercase = false;
                options.Password.RequireLowercase = false;
            })
            .AddEntityFrameworkStores<ApplicationDbContext>()
            .AddDefaultTokenProviders();

            // Configure JWT Authentication
            var secretKey = configuration["Jwt:SecretKey"] ?? "SuperSecretKeyForPortfolioPortfolioCMS_2026_Minimum32CharsLength!";
            var issuer = configuration["Jwt:Issuer"] ?? "PortfolioAPI";
            var audience = configuration["Jwt:Audience"] ?? "PortfolioFrontend";

            services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = issuer,
                    ValidAudience = audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
                    ClockSkew = TimeSpan.Zero
                };
            });

            // Register Services
            services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
            services.AddSingleton<WebpImageOptimizer>();
            services.AddScoped<ICloudinaryService, CloudinaryService>();
            services.AddScoped<IMediaCleanupService, MediaCleanupService>();
            services.AddScoped<MediaRemovalService>();
            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<IProfileService, ProfileService>();
            services.AddScoped<ISkillService, SkillService>();
            services.AddScoped<IProjectService, ProjectService>();
            services.AddScoped<IAchievementService, AchievementService>();
            services.AddScoped<IExperienceService, ExperienceService>();
            services.AddScoped<IEducationService, EducationService>();
            services.AddScoped<IBlogService, BlogService>();
            services.AddScoped<IContactService, ContactService>();
            services.AddScoped<IDashboardService, DashboardService>();
            services.AddScoped<IHomepageSettingsService, HomepageSettingsService>();

            return services;
        }

        private static string FormatConnectionString(string input)
        {
            if (string.IsNullOrWhiteSpace(input)) return input;

            // Handle Neon postgresql:// or postgres:// URI connection string
            if (input.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase) ||
                input.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase))
            {
                try
                {
                    var uri = new Uri(input);
                    var userInfo = uri.UserInfo.Split(':');
                    var username = userInfo.Length > 0 ? Uri.UnescapeDataString(userInfo[0]) : "";
                    var password = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : "";
                    var host = uri.Host;
                    var port = uri.Port > 0 ? uri.Port : 5432;
                    var database = uri.AbsolutePath.TrimStart('/');

                    return $"Host={host};Port={port};Database={database};Username={username};Password={password};SSL Mode=Require;Trust Server Certificate=true;";
                }
                catch
                {
                    return input;
                }
            }

            return input;
        }
    }
}
