using UniTime.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IGroupRepository : IRepository<Group>
    {
        Task<IEnumerable<Group>> GetByYearAsync(int year);
        Task<Group?> GetWithStudentsAsync(int id);
    }
}
