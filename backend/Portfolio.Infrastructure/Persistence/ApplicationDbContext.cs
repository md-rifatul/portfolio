using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Identity;
using System.Collections.Generic;

namespace Portfolio.Infrastructure.Persistence
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Profile> Profiles => Set<Profile>();
        public DbSet<SkillCategory> SkillCategories => Set<SkillCategory>();
        public DbSet<Skill> Skills => Set<Skill>();
        public DbSet<Technology> Technologies => Set<Technology>();
        public DbSet<Project> Projects => Set<Project>();
        public DbSet<ProjectTechnology> ProjectTechnologies => Set<ProjectTechnology>();
        public DbSet<Achievement> Achievements => Set<Achievement>();
        public DbSet<Experience> Experiences => Set<Experience>();
        public DbSet<Education> Educations => Set<Education>();
        public DbSet<Category> Categories => Set<Category>();
        public DbSet<Tag> Tags => Set<Tag>();
        public DbSet<BlogPost> BlogPosts => Set<BlogPost>();
        public DbSet<BlogPostTag> BlogPostTags => Set<BlogPostTag>();
        public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
        public DbSet<HomepageSettings> HomepageSettings => Set<HomepageSettings>();

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<HomepageSettings>(settings =>
            {
                settings.Property(s => s.Id).ValueGeneratedNever();
                settings.Property(s => s.ConfigurationJson).IsRequired();
                settings.ToTable("HomepageSettings", table => table.HasCheckConstraint("CK_HomepageSettings_Singleton", "\"Id\" = 1"));
            });

            // Project ImageUrls JSON serialization
            builder.Entity<Project>()
                .Property(p => p.ImageUrls)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<List<string>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<string>()
                );

            // BlogPost ImageUrls JSON serialization
            builder.Entity<BlogPost>()
                .Property(b => b.ImageUrls)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<List<string>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<string>()
                );

            // ProjectTechnology Many-to-Many configuration
            builder.Entity<ProjectTechnology>()
                .HasKey(pt => new { pt.ProjectId, pt.TechnologyId });

            builder.Entity<ProjectTechnology>()
                .HasOne(pt => pt.Project)
                .WithMany(p => p.ProjectTechnologies)
                .HasForeignKey(pt => pt.ProjectId);

            builder.Entity<ProjectTechnology>()
                .HasOne(pt => pt.Technology)
                .WithMany(t => t.ProjectTechnologies)
                .HasForeignKey(pt => pt.TechnologyId);

            // BlogPostTag Many-to-Many configuration
            builder.Entity<BlogPostTag>()
                .HasKey(bt => new { bt.BlogPostId, bt.TagId });

            builder.Entity<BlogPostTag>()
                .HasOne(bt => bt.BlogPost)
                .WithMany(b => b.BlogPostTags)
                .HasForeignKey(bt => bt.BlogPostId);

            builder.Entity<BlogPostTag>()
                .HasOne(bt => bt.Tag)
                .WithMany(t => t.BlogPostTags)
                .HasForeignKey(bt => bt.TagId);

            // Unique Slugs & Indexes
            builder.Entity<Project>()
                .HasIndex(p => p.Slug)
                .IsUnique();

            builder.Entity<BlogPost>()
                .HasIndex(b => b.Slug)
                .IsUnique();

            builder.Entity<Category>()
                .HasIndex(c => c.Slug)
                .IsUnique();

            builder.Entity<Tag>()
                .HasIndex(t => t.Slug)
                .IsUnique();

            // Relationships
            builder.Entity<Skill>()
                .HasOne(s => s.Category)
                .WithMany(c => c.Skills)
                .HasForeignKey(s => s.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<BlogPost>()
                .HasOne(b => b.Category)
                .WithMany(c => c.BlogPosts)
                .HasForeignKey(b => b.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
