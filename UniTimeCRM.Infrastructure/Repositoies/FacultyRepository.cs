using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Infrastructure.Repositoies;

namespace UniTimeCRM.Infrastructure.Repositories
{
    public class FacultyRepository : BaseRepository<Faculty>, IFacultyRepository
    {
        public FacultyRepository(AppDbContext context) : base(context) { }

        public async Task<Faculty?> GetWithDepartmentsAsync(int id)
        {
            return await _context.Faculties
                .Include(f => f.Departments)
                .FirstOrDefaultAsync(f => f.Id == id);
        }
    }
}