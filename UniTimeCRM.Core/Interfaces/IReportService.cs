using UniTime.Models;
using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IReportService
    {
        Task<IEnumerable<Report>> GetByTypeAsync(string type);
        Task AddAsync(Report report);
    }
}