using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class DepartmentRepository : BaseRepository<Department>, IDepartmentRepository
    {
        public DepartmentRepository(AppDbContext context) : base(context) { }

        public async Task<IEnumerable<Department>> GetByFacultyAsync(int facultyId)
        {
            return await _context.Departments
                .Include(d => d.Courses)
                .Where(d => d.FacultyId == facultyId)
                .ToListAsync();
        }
    }
}