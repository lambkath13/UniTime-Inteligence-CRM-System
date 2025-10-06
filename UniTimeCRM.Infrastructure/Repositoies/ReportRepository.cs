using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class ReportRepository : BaseRepository<Report>, IReportRepository
    {
        public ReportRepository(AppDbContext context) : base(context) { }

        public async Task<IEnumerable<Report>> GetByTypeAsync(string type)
        {
            return await _context.Reports
                .Where(r => r.Type == type)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }
    }
}