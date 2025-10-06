using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class CourseRepository : BaseRepository<Course>, ICourseRepository
    {
        public CourseRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<Course?> GetCourseWithSchedulesAsync(int id)
        {
            return await _context.Courses
                .Include(c => c.Schedules)
                .Include(c => c.UserCourses)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<IEnumerable<Course>> GetCoursesWithInstructorsAsync()
        {
            return await _context.Courses
                .Include(c => c.UserCourses)
                .ThenInclude(uc => uc.User)
                .ToListAsync();
        }
    }
}