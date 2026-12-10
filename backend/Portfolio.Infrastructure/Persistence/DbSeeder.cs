using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Identity;

namespace Portfolio.Infrastructure.Persistence
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(ApplicationDbContext context, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
        {
            if (context.Database.IsNpgsql())
            {
                try
                {
                await context.Database.ExecuteSqlRawAsync(@"ALTER TABLE ""Projects"" ADD COLUMN IF NOT EXISTS ""ImageUrls"" text NOT NULL DEFAULT '[]';");
                await context.Database.ExecuteSqlRawAsync(@"ALTER TABLE ""BlogPosts"" ADD COLUMN IF NOT EXISTS ""ImageUrls"" text NOT NULL DEFAULT '[]';");
                }
                catch { }
            }

            // Seed Admin Role & User
            if (!await roleManager.RoleExistsAsync("Admin"))
            {
                await roleManager.CreateAsync(new IdentityRole("Admin"));
            }

            var adminEmail = "admin@gmail.com";
            var adminUser = await userManager.FindByEmailAsync(adminEmail);
            if (adminUser == null)
            {
                adminUser = new ApplicationUser
                {
                    UserName = adminEmail,
                    Email = adminEmail,
                    EmailConfirmed = true,
                    FullName = "Administrator"
                };
                var createResult = await userManager.CreateAsync(adminUser, "Admin@12345!");
                if (createResult.Succeeded)
                {
                    await userManager.AddToRoleAsync(adminUser, "Admin");
                }
            }

            // Seed Profile (blank if not exists)
            if (!await context.Profiles.AnyAsync())
            {
                context.Profiles.Add(new Profile
                {
                    Name = "",
                    Title = "",
                    ShortBio = "",
                    LongBio = "",
                    ProfileImageUrl = "",
                    PublicId = "",
                    Email = "",
                    Phone = "",
                    Location = "",
                    ResumeUrl = "",
                    GithubUrl = "",
                    LinkedinUrl = "",
                    FacebookUrl = "",
                    TwitterUrl = "",
                    WebsiteUrl = ""
                });
                await context.SaveChangesAsync();
            }
        }
    }
}
