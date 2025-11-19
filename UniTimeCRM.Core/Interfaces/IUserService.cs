using UniTime.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IUserService
    {
        Task<User?> GetUserProfileAsync(int id);
        Task<IEnumerable<User>> GetAllUsersAsync();
        Task UpdateUserAsync(User user);
        Task DeleteUserAsync(int id);
    }
}