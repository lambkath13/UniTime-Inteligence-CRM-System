using UniTime.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IUserRepository : IRepository<User>
    {
        Task<User?> GetByEmailAsync(string email);
        Task<User?> GetFullProfileAsync(int id);
        Task<bool> ExistsByEmailAsync(string email);

    }
}