using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class ReportService : IReportService
    {
        private readonly IReportRepository _repo;

        public ReportService(IReportRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Report>> GetByTypeAsync(string type) =>
            await _repo.GetByTypeAsync(type);

        public async Task AddAsync(Report report)
        {
            await _repo.AddAsync(report);
            await _repo.SaveChangesAsync();
        }
    }
}