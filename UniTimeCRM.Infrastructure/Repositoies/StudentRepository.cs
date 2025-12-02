using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class StudentRepository : BaseRepository<Student>, IStudentRepository
    {
        public StudentRepository(AppDbContext context) : base(context) { }

        public new async Task<IEnumerable<Student>> GetAllAsync()
        {
            return await _context.Students
                .Include(s => s.User)
                .ToListAsync();
        }
        public async Task<Student?> GetStudentWithCoursesAsync(int id)
        {
            return await _context.Students
                .Include(s => s.User)
                .Include(s => s.Group)
                    .ThenInclude(g => g.Department)
                        .ThenInclude(d => d.Faculty)
                .Include(s => s.Enrollments!)
                    .ThenInclude(e => e.Course)
                        .ThenInclude(c => c.Discipline)
                .FirstOrDefaultAsync(s => s.Id == id);
        }

        public async Task<IEnumerable<Student>> GetStudentsByGroupAsync(string groupName)
        {
            return await _context.Students
                .Include(s => s.User)
                .Where(s => s.GroupName == groupName)
                .ToListAsync();
        }
    }
}