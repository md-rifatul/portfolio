using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IBlogService
    {
        Task<List<BlogPostDto>> GetAllPostsAsync(bool includeDrafts = false, bool summary = false);
        Task<BlogPostDto?> GetPostBySlugAsync(string slug);
        Task<BlogPostDto?> GetPostByIdAsync(Guid id);
        Task<BlogPostDto> CreatePostAsync(CreateBlogPostRequest request);
        Task<BlogPostDto?> UpdatePostAsync(Guid id, UpdateBlogPostRequest request);
        Task<bool> DeletePostAsync(Guid id);
        Task<List<CategoryDto>> GetCategoriesAsync();
        Task<CategoryDto> CreateCategoryAsync(CreateCategoryRequest request);
    }
}
