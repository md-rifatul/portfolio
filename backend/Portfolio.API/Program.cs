using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using Portfolio.API.Middlewares;
using Portfolio.Application;
using Portfolio.Infrastructure;
using Portfolio.Infrastructure.Identity;
using Portfolio.Infrastructure.Persistence;

// Allow legacy DateTime behavior for Npgsql PostgreSQL
AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

var builder = WebApplication.CreateBuilder(args);
if (builder.Configuration["DataProtection:KeyPath"] is { Length: > 0 } keyPath)
{
    Directory.CreateDirectory(keyPath);
    builder.Services.AddDataProtection().PersistKeysToFileSystem(new DirectoryInfo(keyPath));
}

// Add Application & Infrastructure Services
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(builder.Configuration);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// Swagger/OpenAPI with JWT Bearer Support
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Portfolio CMS API",
        Version = "v1",
        Description = "ASP.NET Core Web API for Full-Stack Developer Portfolio CMS"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter 'Bearer' [space] and then your valid JWT token."
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Configure CORS for Next.js frontend (local and deployed)
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy.SetIsOriginAllowed(origin => true)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

// Auto-migrate & seed database on startup
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<ApplicationDbContext>();
        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();

        // Ensure database created and schema up to date
        try
        {
            if (context.Database.IsNpgsql())
            {
                try
                {
                    await context.Database.ExecuteSqlRawAsync(@"ALTER TABLE ""Projects"" ADD COLUMN IF NOT EXISTS ""ImageUrls"" text NOT NULL DEFAULT '[]';");
                    await context.Database.ExecuteSqlRawAsync(@"ALTER TABLE ""BlogPosts"" ADD COLUMN IF NOT EXISTS ""ImageUrls"" text NOT NULL DEFAULT '[]';");
                }
                catch { }
                context.Database.Migrate();
            }
            else
            {
                context.Database.EnsureCreated();
            }
        }
        catch (Exception migEx)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogWarning(migEx, "Migration notice (tables may already exist). Continuing to seeder.");
        }

        try
        {
            await DbSeeder.SeedAsync(context, userManager, roleManager);
        }
        catch (Exception seedEx)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(seedEx, "An error occurred while seeding the database.");
        }
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred during startup initialization.");
    }
}

// HTTP request pipeline
app.UseMiddleware<GlobalExceptionHandlerMiddleware>();

// Enable Swagger in all environments for API documentation & testing
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Portfolio API v1");
    c.RoutePrefix = "swagger";
});

app.UseStaticFiles();
app.UseCors("CorsPolicy");

app.UseAuthentication();
app.UseAuthorization();

// Health Check & Keep-Alive Endpoints (Supports UptimeRobot HEAD and GET requests)
app.MapMethods("/health", new[] { "GET", "HEAD" }, () => Results.Content("<h1>API is Live</h1>", "text/html"));

app.MapControllers();

app.Run();

// Partial Program class for Integration Tests
public partial class Program { }
