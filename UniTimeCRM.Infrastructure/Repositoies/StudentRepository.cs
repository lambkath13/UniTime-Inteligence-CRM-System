using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class StudentRepository : BaseRepository<Student>, IStudentRepository
    {
        public StudentRepository(AppDbContext context) : base(context) { }

        public async Task<Student?> GetStudentWithCoursesAsync(int id)
        {
            return await _context.Students
                .Include(s => s.Courses)
                .Include(s => s.User)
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