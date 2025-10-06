using UniTime.Models;

namespace UniTimeCRM.Core.ServiceInterface
{
    public interface IUserRepository : IRepository<User>
    {
        Task<User?> GetByEmailAsync(string email);
        Task<bool> ExistsByEmailAsync(string email);
    }
}