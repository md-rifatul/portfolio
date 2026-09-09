using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponse> LoginAsync(LoginRequest request);
        Task<UserDto?> GetCurrentUserAsync(string userId);
    }
}
