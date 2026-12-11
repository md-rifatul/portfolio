using FluentAssertions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using Portfolio.Application.Interfaces;
using Portfolio.Infrastructure.Identity;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Tests.UnitTests
{
    public class DbSeederTests
    {
        [Fact]
        public async Task RepeatedStartupSeedingPreservesChangedPasswordAndRevokedAdministratorAccess()
        {
            var services = new ServiceCollection();
            var databaseName = $"seeder-{Guid.NewGuid()}";
            services.AddLogging();
            services.AddDbContext<ApplicationDbContext>(options => options.UseInMemoryDatabase(databaseName));
            services.AddIdentity<ApplicationUser, IdentityRole>()
                .AddEntityFrameworkStores<ApplicationDbContext>()
                .AddDefaultTokenProviders();
            await using var provider = services.BuildServiceProvider();
            const string email = "admin@gmail.com";
            const string initialPassword = "Admin@12345!";
            const string changedPassword = "Changed-By-Account-Owner-123!";

            await using (var scope = provider.CreateAsyncScope())
            {
                var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
                var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
                await DbSeeder.SeedAsync(context, users, roles);

                var account = await users.FindByEmailAsync(email);
                account.Should().NotBeNull();
                account!.FullName.Should().Be("Administrator");
                var profile = await context.Profiles.SingleAsync();
                profile.Name.Should().BeEmpty();
                profile.Title.Should().BeEmpty();
                profile.ShortBio.Should().BeEmpty();
                profile.ProfileImageUrl.Should().BeEmpty();
                profile.ResumeUrl.Should().BeEmpty();
                (await context.Projects.CountAsync()).Should().Be(0);
                (await context.Skills.CountAsync()).Should().Be(0);
                (await context.Experiences.CountAsync()).Should().Be(0);
                (await context.Educations.CountAsync()).Should().Be(0);
                (await context.Achievements.CountAsync()).Should().Be(0);
                (await context.BlogPosts.CountAsync()).Should().Be(0);
                (await users.CheckPasswordAsync(account!, initialPassword)).Should().BeTrue();
                (await users.IsInRoleAsync(account!, "Admin")).Should().BeTrue();
                (await users.ChangePasswordAsync(account!, initialPassword, changedPassword)).Succeeded.Should().BeTrue();
                (await users.RemoveFromRoleAsync(account!, "Admin")).Succeeded.Should().BeTrue();
            }

            // Separate scopes reproduce subsequent application startups against the same store.
            for (var startup = 0; startup < 2; startup++)
            {
                await using var scope = provider.CreateAsyncScope();
                var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
                var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
                await DbSeeder.SeedAsync(context, users, roles);

                var account = (await users.FindByEmailAsync(email))!;
                (await users.CheckPasswordAsync(account, changedPassword)).Should().BeTrue();
                (await users.CheckPasswordAsync(account, initialPassword)).Should().BeFalse();
                (await users.IsInRoleAsync(account, "Admin")).Should().BeFalse();
                (await context.Users.CountAsync()).Should().Be(1);
                (await context.Profiles.CountAsync()).Should().Be(1);
            }
        }

        [Fact]
        public async Task SqliteRetainsOwnerSetupAcrossIndependentConnections()
        {
            var databasePath = Path.Combine(Path.GetTempPath(), $"portfolio-persistence-{Guid.NewGuid():N}.db");
            var options = new DbContextOptionsBuilder<ApplicationDbContext>().UseSqlite($"Data Source={databasePath};Pooling=False").Options;
            try
            {
                await using (var context = new ApplicationDbContext(options))
                {
                    await context.Database.EnsureCreatedAsync();
                    var service = new Portfolio.Infrastructure.Services.ProfileService(context, Mock.Of<IMediaCleanupService>());
                    (await service.GetProfileAsync()).Name.Should().BeEmpty();
                    await service.UpdateProfileAsync(new Portfolio.Application.DTOs.UpdateProfileRequest
                    {
                        Name = "Owner supplied name", ResumeUrl = "/uploads/resumes/owner-cv.pdf"
                    });
                }
                await using (var independentContext = new ApplicationDbContext(options))
                {
                    var saved = await new Portfolio.Infrastructure.Services.ProfileService(independentContext, Mock.Of<IMediaCleanupService>()).GetProfileAsync();
                    saved.Name.Should().Be("Owner supplied name");
                    saved.ResumeUrl.Should().Be("/uploads/resumes/owner-cv.pdf");
                    saved.ProfileImageUrl.Should().BeEmpty();
                    (await independentContext.Projects.CountAsync()).Should().Be(0);
                }
            }
            finally { File.Delete(databasePath); }
        }
    }
}
