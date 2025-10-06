using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class ScheduleRepository : BaseRepository<Schedule>, IScheduleRepository
    {
        public ScheduleRepository(AppDbContext context) : base(context) { }

        public async Task<IEnumerable<Schedule>> GetSchedulesByCourseAsync(int courseId)
        {
            return await _context.Schedules
                .Include(s => s.Course)
                .Include(s => s.Room)
                .Include(s => s.Group)
                .Where(s => s.CourseId == courseId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Schedule>> GetSchedulesByGroupAsync(int groupId)
        {
            return await _context.Schedules
                .Include(s => s.Course)
                .Include(s => s.Room)
                .Where(s => s.GroupId == groupId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Schedule>> GetSchedulesByInstructorAsync(int instructorId)
        {
            return await _context.Schedules
                .Include(s => s.Course)
                .ThenInclude(c => c.UserCourses)
                .ThenInclude(uc => uc.User)
                .Where(s => s.Course.UserCourses.Any(uc => uc.UserId == instructorId))
                .ToListAsync();
        }
    }
}