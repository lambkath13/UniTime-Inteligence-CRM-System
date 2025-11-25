using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class CourseRepository : BaseRepository<Course>, ICourseRepository
    {
        public CourseRepository(AppDbContext context) : base(context) { }

        public override async Task<IEnumerable<Course>> GetAllAsync()
        {
            return await _dbSet
                .Include(c => c.Department)
                .Include(c => c.Discipline)
                .Include(c => c.UserCourses)!
                    .ThenInclude(uc => uc.User)
                .Include(c => c.Schedules)!
                    .ThenInclude(s => s.Room)
                .ToListAsync();
        }

        public async Task<Course?> GetCourseWithSchedulesAsync(int id)
        {
            return await _dbSet
                .Include(c => c.Schedules)
                .Include(c => c.UserCourses)
                .Include(c => c.Department)
                .Include(c => c.Discipline)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<IEnumerable<Course>> GetCoursesWithDetailsAsync()
        {
            return await _dbSet
                .Include(c => c.Department)
                .Include(c => c.Discipline)
                .Include(c => c.UserCourses)!
                    .ThenInclude(uc => uc.User)
                .Include(c => c.Schedules)!
                    .ThenInclude(s => s.Room)
                .ToListAsync();
        }

        public async Task<Course?> GetCourseWithInstructorsAsync(int id)
        {
            return await _dbSet
                .Include(c => c.UserCourses)!
                    .ThenInclude(uc => uc.User)
                .FirstOrDefaultAsync(c => c.Id == id);
        }
    }
}
