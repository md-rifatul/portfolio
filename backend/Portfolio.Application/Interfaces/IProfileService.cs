using System;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IProfileService
    {
        Task<ProfileDto> GetProfileAsync();
        Task<ProfileDto> UpdateProfileAsync(UpdateProfileRequest request);
    }
}
