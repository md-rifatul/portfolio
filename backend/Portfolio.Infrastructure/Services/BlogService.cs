using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services
{
    public class BlogService : IBlogService
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly IMediaCleanupService _mediaCleanup;

        public BlogService(ApplicationDbContext dbContext, IMediaCleanupService mediaCleanup)
        {
            _dbContext = dbContext;
            _mediaCleanup = mediaCleanup;
        }

        public async Task<List<BlogPostDto>> GetAllPostsAsync(bool includeDrafts = false)
        {
            var query = _dbContext.BlogPosts
                .Include(b => b.Category)
                .Include(b => b.BlogPostTags)
                .ThenInclude(bt => bt.Tag)
                .AsQueryable();

            if (!includeDrafts)
            {
                query = query.Where(b => b.IsPublished);
            }

            var posts = await query
                .OrderByDescending(b => b.PublishedAt ?? b.CreatedAt)
                .ToListAsync();

            return posts.Select(MapToDto).ToList();
        }

        public async Task<BlogPostDto?> GetPostBySlugAsync(string slug)
        {
            var post = await _dbContext.BlogPosts
                .Include(b => b.Category)
                .Include(b => b.BlogPostTags)
                .ThenInclude(bt => bt.Tag)
                .FirstOrDefaultAsync(b => b.Slug.ToLower() == slug.ToLower());

            return post == null ? null : MapToDto(post);
        }

        public async Task<BlogPostDto?> GetPostByIdAsync(Guid id)
        {
            var post = await _dbContext.BlogPosts
                .Include(b => b.Category)
                .Include(b => b.BlogPostTags)
                .ThenInclude(bt => bt.Tag)
                .FirstOrDefaultAsync(b => b.Id == id);

            return post == null ? null : MapToDto(post);
        }

        public async Task<BlogPostDto> CreatePostAsync(CreateBlogPostRequest request)
        {
            var slug = string.IsNullOrWhiteSpace(request.Slug)
                ? GenerateSlug(request.Title)
                : request.Slug.ToLower().Trim();

            var post = new BlogPost
            {
                Title = request.Title,
                Slug = slug,
                Excerpt = request.Excerpt,
                Content = request.Content,
                FeaturedImageUrl = request.FeaturedImageUrl,
                FeaturedImagePublicId = request.FeaturedImagePublicId,
                IsPublished = request.IsPublished,
                PublishedAt = request.IsPublished ? DateTime.UtcNow : null,
                CategoryId = request.CategoryId,
                ImageUrls = request.ImageUrls ?? new List<string>(),
                CreatedAt = DateTime.UtcNow
            };

            await AttachTagsAsync(post, request.Tags);

            _dbContext.BlogPosts.Add(post);
            await _dbContext.SaveChangesAsync();

            return (await GetPostByIdAsync(post.Id))!;
        }

        public async Task<BlogPostDto?> UpdatePostAsync(Guid id, UpdateBlogPostRequest request)
        {
            var post = await _dbContext.BlogPosts
                .Include(b => b.BlogPostTags)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (post == null) return null;

            var oldMedia = new List<MediaAssetReference> { new(post.FeaturedImageUrl, post.FeaturedImagePublicId) };
            oldMedia.AddRange(post.ImageUrls.Select(url => new MediaAssetReference(url)));

            var slug = string.IsNullOrWhiteSpace(request.Slug)
                ? GenerateSlug(request.Title)
                : request.Slug.ToLower().Trim();

            post.Title = request.Title;
            post.Slug = slug;
            post.Excerpt = request.Excerpt;
            post.Content = request.Content;
            post.FeaturedImageUrl = request.FeaturedImageUrl;
            post.FeaturedImagePublicId = request.FeaturedImagePublicId;

            if (request.IsPublished && !post.IsPublished)
            {
                post.PublishedAt = DateTime.UtcNow;
            }
            post.IsPublished = request.IsPublished;
            post.CategoryId = request.CategoryId;
            post.ImageUrls = request.ImageUrls ?? new List<string>();
            post.UpdatedAt = DateTime.UtcNow;

            _dbContext.BlogPostTags.RemoveRange(post.BlogPostTags);
            await AttachTagsAsync(post, request.Tags);

            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(oldMedia);
            await RemoveUnusedTagsAsync();
            await RemoveUnusedCategoriesAsync();

            return await GetPostByIdAsync(post.Id);
        }

        public async Task<bool> DeletePostAsync(Guid id)
        {
            var post = await _dbContext.BlogPosts
                .Include(current => current.BlogPostTags)
                .FirstOrDefaultAsync(current => current.Id == id);
            if (post == null) return false;

            var oldMedia = new List<MediaAssetReference> { new(post.FeaturedImageUrl, post.FeaturedImagePublicId) };
            oldMedia.AddRange(post.ImageUrls.Select(url => new MediaAssetReference(url)));

            _dbContext.BlogPostTags.RemoveRange(post.BlogPostTags);
            _dbContext.BlogPosts.Remove(post);
            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(oldMedia);
            await RemoveUnusedTagsAsync();
            await RemoveUnusedCategoriesAsync();
            return true;
        }

        private async Task RemoveUnusedCategoriesAsync()
        {
            var unused = await _dbContext.Categories
                .Where(category => !category.BlogPosts.Any())
                .ToListAsync();
            if (unused.Count == 0) return;
            _dbContext.Categories.RemoveRange(unused);
            await _dbContext.SaveChangesAsync();
        }

        private async Task RemoveUnusedTagsAsync()
        {
            var unused = await _dbContext.Tags
                .Where(tag => !tag.BlogPostTags.Any())
                .ToListAsync();
            if (unused.Count == 0) return;
            _dbContext.Tags.RemoveRange(unused);
            await _dbContext.SaveChangesAsync();
        }

        public async Task<List<CategoryDto>> GetCategoriesAsync()
        {
            var categories = await _dbContext.Categories
                .Include(c => c.BlogPosts)
                .ToListAsync();

            return categories.Select(c => new CategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Slug = c.Slug,
                PostCount = c.BlogPosts.Count(b => b.IsPublished)
            }).ToList();
        }

        public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryRequest request)
        {
            var slug = string.IsNullOrWhiteSpace(request.Slug)
                ? GenerateSlug(request.Name)
                : request.Slug.ToLower().Trim();

            var category = new Category
            {
                Name = request.Name,
                Slug = slug
            };

            _dbContext.Categories.Add(category);
            await _dbContext.SaveChangesAsync();

            return new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Slug = category.Slug,
                PostCount = 0
            };
        }

        private async Task AttachTagsAsync(BlogPost post, List<string> tagNames)
        {
            foreach (var name in tagNames.Select(t => t.Trim()).Where(t => !string.IsNullOrEmpty(t)))
            {
                var slug = GenerateSlug(name);
                var tag = await _dbContext.Tags.FirstOrDefaultAsync(t => t.Slug == slug);
                if (tag == null)
                {
                    tag = new Tag { Name = name, Slug = slug };
                    _dbContext.Tags.Add(tag);
                    await _dbContext.SaveChangesAsync();
                }

                post.BlogPostTags.Add(new BlogPostTag
                {
                    BlogPost = post,
                    Tag = tag
                });
            }
        }

        private static BlogPostDto MapToDto(BlogPost b) => new()
        {
            Id = b.Id,
            Title = b.Title,
            Slug = b.Slug,
            Excerpt = b.Excerpt,
            Content = b.Content,
            FeaturedImageUrl = b.FeaturedImageUrl,
            FeaturedImagePublicId = b.FeaturedImagePublicId,
            IsPublished = b.IsPublished,
            PublishedAt = b.PublishedAt,
            CreatedAt = b.CreatedAt,
            UpdatedAt = b.UpdatedAt,
            CategoryId = b.CategoryId,
            CategoryName = b.Category?.Name ?? "",
            ImageUrls = b.ImageUrls ?? new List<string>(),
            Tags = b.BlogPostTags.Select(bt => bt.Tag?.Name ?? "").Where(t => !string.IsNullOrEmpty(t)).ToList()
        };

        private static string GenerateSlug(string phrase)
        {
            var str = phrase.ToLower().Trim();
            str = System.Text.RegularExpressions.Regex.Replace(str, @"[^a-z0-9\s-]", "");
            str = System.Text.RegularExpressions.Regex.Replace(str, @"\s+", " ").Trim();
            return System.Text.RegularExpressions.Regex.Replace(str, @"\s", "-");
        }
    }
}
