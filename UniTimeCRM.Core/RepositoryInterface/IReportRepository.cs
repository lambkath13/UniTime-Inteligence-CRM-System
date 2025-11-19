using UniTime.Models;
using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IReportRepository : IRepository<Report>
    {
        Task<IEnumerable<Report>> GetByTypeAsync(string type);
    }
}