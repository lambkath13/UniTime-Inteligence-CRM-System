using UniTime.Models;
using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IDisciplineRepository : IRepository<Discipline>
    {
        Task<Discipline?> GetWithCoursesAsync(int id);
    }
}