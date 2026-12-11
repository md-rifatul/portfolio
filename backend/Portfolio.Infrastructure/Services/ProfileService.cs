using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services
{
    public class ProfileService : IProfileService
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly IMediaCleanupService _mediaCleanup;

        public ProfileService(ApplicationDbContext dbContext, IMediaCleanupService mediaCleanup)
        {
            _dbContext = dbContext;
            _mediaCleanup = mediaCleanup;
        }

        public async Task<ProfileDto> GetProfileAsync()
        {
            var profile = await _dbContext.Profiles.FirstOrDefaultAsync();

            if (profile == null)
            {
                return new ProfileDto();
            }

            return MapToDto(profile);
        }

        public async Task<ProfileDto> UpdateProfileAsync(UpdateProfileRequest request)
        {
            var profile = await _dbContext.Profiles.FirstOrDefaultAsync();

            if (profile == null)
            {
                profile = new Profile();
                _dbContext.Profiles.Add(profile);
            }
            var oldAvatar = new MediaAssetReference(profile.ProfileImageUrl, profile.PublicId);
            var oldResume = new MediaAssetReference(profile.ResumeUrl);

            if (request.Name != null) profile.Name = request.Name;
            if (request.Title != null) profile.Title = request.Title;
            if (request.ShortBio != null) profile.ShortBio = request.ShortBio;
            if (request.LongBio != null) profile.LongBio = request.LongBio;
            if (request.ProfileImageUrl != null) profile.ProfileImageUrl = request.ProfileImageUrl;
            if (request.PublicId != null) profile.PublicId = request.PublicId;
            if (request.Email != null) profile.Email = request.Email;
            if (request.Phone != null) profile.Phone = request.Phone;
            if (request.Location != null) profile.Location = request.Location;
            if (request.ResumeUrl != null) profile.ResumeUrl = request.ResumeUrl;
            if (request.GithubUrl != null) profile.GithubUrl = request.GithubUrl;
            if (request.LinkedinUrl != null) profile.LinkedinUrl = request.LinkedinUrl;
            if (request.FacebookUrl != null) profile.FacebookUrl = request.FacebookUrl;
            if (request.TwitterUrl != null) profile.TwitterUrl = request.TwitterUrl;
            if (request.WebsiteUrl != null) profile.WebsiteUrl = request.WebsiteUrl;
            profile.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            await _mediaCleanup.DeleteUnreferencedAsync(new[] { oldAvatar, oldResume });

            return MapToDto(profile);
        }

        private static ProfileDto MapToDto(Profile profile) => new()
        {
            Id = profile.Id,
            Name = profile.Name,
            Title = profile.Title,
            ShortBio = profile.ShortBio,
            LongBio = profile.LongBio,
            ProfileImageUrl = profile.ProfileImageUrl,
            PublicId = profile.PublicId,
            Email = profile.Email,
            Phone = profile.Phone,
            Location = profile.Location,
            ResumeUrl = profile.ResumeUrl,
            GithubUrl = profile.GithubUrl,
            LinkedinUrl = profile.LinkedinUrl,
            FacebookUrl = profile.FacebookUrl,
            TwitterUrl = profile.TwitterUrl,
            WebsiteUrl = profile.WebsiteUrl,
            UpdatedAt = profile.UpdatedAt ?? profile.CreatedAt
        };
    }
}
