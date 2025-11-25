using UniTime.Dto;
using UniTime.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IAuthService
    {
        Task<User> RegisterAsync(RegisterDto dto);
        Task<string> LoginAsync(LoginDto dto);
        Task<User?> GetCurrentUserAsync(int userId);
        Task<User?> GetCurrentUserByEmailAsync(string email);
        Task<User> FindOrCreateFromGoogleAsync(GoogleUserInfo googleUser);
    }
}