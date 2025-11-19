using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IFacultyRepository : IRepository<Faculty>
    {
        Task<Faculty?> GetWithDepartmentsAsync(int id);
    }
}