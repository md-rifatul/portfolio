using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;

namespace Portfolio.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BlogController : ControllerBase
    {
        private readonly IBlogService _blogService;

        public BlogController(IBlogService blogService)
        {
            _blogService = blogService;
        }

        [HttpGet]
        public async Task<IActionResult> GetPosts([FromQuery] bool summary = false)
        {
            var posts = await _blogService.GetAllPostsAsync(includeDrafts: false, summary: summary);
            return Ok(posts);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin")]
        public async Task<IActionResult> GetAdminPosts()
        {
            var posts = await _blogService.GetAllPostsAsync(includeDrafts: true);
            return Ok(posts);
        }

        [HttpGet("{slug}")]
        public async Task<IActionResult> GetPostBySlug(string slug)
        {
            var post = await _blogService.GetPostBySlugAsync(slug);
            if (post == null || !post.IsPublished) return NotFound();
            return Ok(post);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreatePost([FromBody] CreateBlogPostRequest request)
        {
            var post = await _blogService.CreatePostAsync(request);
            return CreatedAtAction(nameof(GetPostBySlug), new { slug = post.Slug }, post);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdatePost(Guid id, [FromBody] UpdateBlogPostRequest request)
        {
            var post = await _blogService.UpdatePostAsync(id, request);
            if (post == null) return NotFound();
            return Ok(post);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeletePost(Guid id)
        {
            var result = await _blogService.DeletePostAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var list = await _blogService.GetCategoriesAsync();
            return Ok(list);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("categories")]
        public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryRequest request)
        {
            var category = await _blogService.CreateCategoryAsync(request);
            return Ok(category);
        }
    }
}
