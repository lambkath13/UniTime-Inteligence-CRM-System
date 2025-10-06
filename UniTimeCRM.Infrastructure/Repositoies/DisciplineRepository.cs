using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Infrastructure.Repositoies;

namespace UniTimeCRM.Infrastructure.Repositories
{
    public class DisciplineRepository : BaseRepository<Discipline>, IDisciplineRepository
    {
        public DisciplineRepository(AppDbContext context) : base(context) { }

        public async Task<Discipline?> GetWithCoursesAsync(int id)
        {
            return await _context.Disciplines
                .Include(d => d.Courses)
                .FirstOrDefaultAsync(d => d.Id == id);
        }
    }
}